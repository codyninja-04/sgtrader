import { createClient } from '@/lib/supabase/server';
import { getOrCreateProfile } from '@/lib/user-profile';
import type { PaperHolding } from '@/lib/types';
import TradeForm from '@/components/trade/TradeForm';

export const dynamic = 'force-dynamic';

export default async function TradePage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const profile = await getOrCreateProfile();
  const supabase = createClient();
  const { data: holdingsRaw } = await supabase
    .from('paper_holdings')
    .select('ticker, quantity');
  const owned = ((holdingsRaw ?? []) as Pick<PaperHolding, 'ticker' | 'quantity'>[]).map(
    (h) => ({ ticker: h.ticker.toUpperCase(), quantity: Number(h.quantity) })
  );

  const errorMessage: Record<string, string> = {
    invalid: 'That order was not valid. Check the ticker, quantity and price.',
    cash: 'You did not have enough cash for that buy order.',
    position: 'You cannot sell more units than you hold.',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Trade</h1>
        <p className="text-sm text-muted">
          Practise buying and selling at live prices. No real money changes
          hands.
        </p>
      </div>

      {searchParams.error && errorMessage[searchParams.error] && (
        <p className="rounded-lg border border-negative/40 bg-negative/10 px-4 py-3 text-sm text-ink">
          {errorMessage[searchParams.error]}
        </p>
      )}

      <TradeForm cash={Number(profile?.paper_cash_remaining ?? 0)} owned={owned} />
    </div>
  );
}
