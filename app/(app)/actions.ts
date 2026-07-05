'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { reviewTrade } from '@/lib/claude/trade-review';
import { fetchQuote } from '@/lib/market/fetch-price';
import { SIMULATED_BROKERAGE_FEE } from '@/lib/constants';
import type { PaperHolding, PaperTrade, TradeDirection } from '@/lib/types';

// All mutations for signed in users live here. Each one re-checks the session
// and relies on RLS, so a stray id can never touch another user's rows.

async function requireUser() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  return { supabase, user };
}

// ---------------------------------------------------------------------------
// Onboarding
// ---------------------------------------------------------------------------

export async function completeOnboarding(formData: FormData) {
  const { supabase, user } = await requireUser();

  const markets = formData.getAll('markets').map(String);

  await supabase
    .from('user_profiles')
    .update({
      experience_level: String(formData.get('experience_level') || 'complete_beginner'),
      risk_appetite: String(formData.get('risk_appetite') || 'moderate'),
      interested_markets: markets,
      onboarded: true,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', user.id);

  revalidatePath('/dashboard');
  redirect('/dashboard');
}

// ---------------------------------------------------------------------------
// Paper trading
// ---------------------------------------------------------------------------

export async function executePaperTrade(formData: FormData) {
  const { supabase, user } = await requireUser();

  const ticker = String(formData.get('ticker') || '').trim().toUpperCase();
  const direction = String(formData.get('direction') || 'buy') as TradeDirection;
  const quantity = Number(formData.get('quantity'));
  const price = Number(formData.get('price'));
  const companyName = String(formData.get('company_name') || '').trim() || null;
  const exchange = String(formData.get('exchange') || '').trim() || null;
  const thesis = String(formData.get('thesis') || '').trim() || null;

  if (!ticker || !(quantity > 0) || !(price > 0)) {
    redirect('/trade?error=invalid');
  }
  if (direction !== 'buy' && direction !== 'sell') {
    redirect('/trade?error=invalid');
  }

  const grossValue = quantity * price;
  const fee = SIMULATED_BROKERAGE_FEE;

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('paper_cash_remaining')
    .eq('user_id', user.id)
    .single();
  const cash = Number(profile?.paper_cash_remaining ?? 0);

  const { data: existingRaw } = await supabase
    .from('paper_holdings')
    .select('*')
    .eq('user_id', user.id)
    .eq('ticker', ticker)
    .maybeSingle();
  const existing = existingRaw as PaperHolding | null;

  if (direction === 'buy') {
    const cashNeeded = grossValue + fee;
    if (cashNeeded > cash) {
      redirect('/trade?error=cash');
    }

    if (existing) {
      const newQty = Number(existing.quantity) + quantity;
      const newTotalCost = Number(existing.total_cost) + grossValue + fee;
      await supabase
        .from('paper_holdings')
        .update({
          quantity: newQty,
          total_cost: newTotalCost,
          avg_cost: newTotalCost / newQty,
          company_name: companyName ?? existing.company_name,
          exchange: exchange ?? existing.exchange,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id)
        .eq('user_id', user.id);
    } else {
      const totalCost = grossValue + fee;
      await supabase.from('paper_holdings').insert({
        user_id: user.id,
        ticker,
        company_name: companyName,
        exchange,
        quantity,
        avg_cost: totalCost / quantity,
        total_cost: totalCost,
      });
    }

    await supabase
      .from('user_profiles')
      .update({ paper_cash_remaining: cash - cashNeeded })
      .eq('user_id', user.id);
  } else {
    // Sell: must own enough units. No short selling in this simulation.
    if (!existing || Number(existing.quantity) < quantity) {
      redirect('/trade?error=position');
    }

    const proceeds = grossValue - fee;
    const newQty = Number(existing.quantity) - quantity;
    const costRemoved = Number(existing.avg_cost) * quantity;

    if (newQty <= 0.0000001) {
      await supabase
        .from('paper_holdings')
        .delete()
        .eq('id', existing.id)
        .eq('user_id', user.id);
    } else {
      await supabase
        .from('paper_holdings')
        .update({
          quantity: newQty,
          total_cost: Number(existing.total_cost) - costRemoved,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id)
        .eq('user_id', user.id);
    }

    await supabase
      .from('user_profiles')
      .update({ paper_cash_remaining: cash + proceeds })
      .eq('user_id', user.id);
  }

  await supabase.from('paper_trades').insert({
    user_id: user.id,
    ticker,
    company_name: companyName,
    exchange,
    direction,
    quantity,
    price_at_trade: price,
    total_value: grossValue,
    brokerage_fee: fee,
    thesis,
  });

  revalidatePath('/dashboard');
  revalidatePath('/trade');
  redirect('/dashboard?traded=1');
}

export async function resetPaperPortfolio() {
  const { supabase, user } = await requireUser();

  await supabase.from('paper_holdings').delete().eq('user_id', user.id);
  await supabase.from('paper_trades').delete().eq('user_id', user.id);

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('paper_starting_cash')
    .eq('user_id', user.id)
    .single();

  await supabase
    .from('user_profiles')
    .update({
      paper_cash_remaining: Number(profile?.paper_starting_cash ?? 50000),
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', user.id);

  revalidatePath('/dashboard');
  redirect('/dashboard?reset=1');
}

// ---------------------------------------------------------------------------
// Trade reviews (Claude)
// ---------------------------------------------------------------------------

export async function requestTradeReview(tradeId: string) {
  const { supabase, user } = await requireUser();

  const { data: tradeRaw } = await supabase
    .from('paper_trades')
    .select('*')
    .eq('id', tradeId)
    .eq('user_id', user.id)
    .single();
  if (!tradeRaw) redirect('/dashboard?error=notfound');
  const trade = tradeRaw as PaperTrade;

  let feedback: string;
  try {
    feedback = await reviewTrade(trade);
  } catch (e) {
    console.error('Trade review failed', e);
    redirect('/dashboard?error=review');
  }

  await supabase.from('trade_reviews').insert({
    user_id: user.id,
    trade_id: tradeId,
    review_type: 'post_trade',
    ai_feedback: feedback,
  });

  revalidatePath('/dashboard');
}

// ---------------------------------------------------------------------------
// Watchlist
// ---------------------------------------------------------------------------

export async function addToWatchlist(formData: FormData) {
  const { supabase, user } = await requireUser();
  const ticker = String(formData.get('ticker') || '').trim().toUpperCase();
  if (!ticker) redirect('/watchlist?error=invalid');

  const target = Number(formData.get('target_buy_price'));

  // Look up the ticker once so the watchlist row carries a readable company name
  // and exchange without the user having to type them.
  const quote = await fetchQuote(ticker);

  await supabase.from('watchlist').upsert(
    {
      user_id: user.id,
      ticker,
      company_name: quote?.companyName ?? null,
      exchange: quote?.exchange ?? null,
      target_buy_price: target > 0 ? target : null,
      notes: String(formData.get('notes') || '').trim() || null,
    },
    { onConflict: 'user_id,ticker' }
  );

  revalidatePath('/watchlist');
}

export async function removeFromWatchlist(id: string) {
  const { supabase, user } = await requireUser();
  await supabase.from('watchlist').delete().eq('id', id).eq('user_id', user.id);
  revalidatePath('/watchlist');
}

// ---------------------------------------------------------------------------
// Real holdings
// ---------------------------------------------------------------------------

export async function addRealHolding(formData: FormData) {
  const { supabase, user } = await requireUser();
  const ticker = String(formData.get('ticker') || '').trim().toUpperCase();
  const quantity = Number(formData.get('quantity'));
  if (!ticker || !(quantity > 0)) redirect('/real?error=invalid');

  const avgCost = Number(formData.get('avg_cost'));

  await supabase.from('real_holdings').upsert(
    {
      user_id: user.id,
      ticker,
      company_name: String(formData.get('company_name') || '').trim() || null,
      exchange: String(formData.get('exchange') || '').trim() || null,
      quantity,
      avg_cost: avgCost > 0 ? avgCost : null,
      broker: String(formData.get('broker') || '').trim() || null,
      notes: String(formData.get('notes') || '').trim() || null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,ticker' }
  );

  await supabase
    .from('user_profiles')
    .update({ has_real_portfolio: true })
    .eq('user_id', user.id);

  revalidatePath('/real');
}

export async function deleteRealHolding(id: string) {
  const { supabase, user } = await requireUser();
  await supabase.from('real_holdings').delete().eq('id', id).eq('user_id', user.id);
  revalidatePath('/real');
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export async function updatePreferences(formData: FormData) {
  const { supabase, user } = await requireUser();
  const markets = formData.getAll('markets').map(String);

  await supabase
    .from('user_profiles')
    .update({
      experience_level: String(formData.get('experience_level') || 'complete_beginner'),
      risk_appetite: String(formData.get('risk_appetite') || 'moderate'),
      interested_markets: markets,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', user.id);

  revalidatePath('/settings');
  revalidatePath('/learn');
}
