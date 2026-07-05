import { createClient } from '@/lib/supabase/server';
import { getOrCreateProfile } from '@/lib/user-profile';
import { calculatePortfolioValue } from '@/lib/trading/calculate-portfolio';
import {
  formatMoney,
  formatPercent,
  formatSignedMoney,
  pnlColor,
} from '@/lib/format';
import { BENCHMARK } from '@/lib/constants';
import type { PaperHolding, PaperTrade, TradeReview } from '@/lib/types';
import StatCard from '@/components/dashboard/StatCard';
import HoldingsTable from '@/components/dashboard/HoldingsTable';
import TradeHistory from '@/components/dashboard/TradeHistory';
import {
  AllocationDonut,
  PnlBarChart,
  type AllocationSlice,
  type PnlBar,
} from '@/components/dashboard/PortfolioCharts';
import { resetPaperPortfolio } from '@/app/(app)/actions';

// Live valued market data means this page should never be statically cached.
export const dynamic = 'force-dynamic';

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { traded?: string; reset?: string };
}) {
  const profile = await getOrCreateProfile();
  const supabase = createClient();

  const [{ data: holdingsRaw }, { data: tradesRaw }, { data: reviewsRaw }] =
    await Promise.all([
      supabase.from('paper_holdings').select('*').order('total_cost', { ascending: false }),
      supabase.from('paper_trades').select('*').order('executed_at', { ascending: false }).limit(15),
      supabase.from('trade_reviews').select('*'),
    ]);

  const holdings = (holdingsRaw ?? []) as PaperHolding[];
  const trades = (tradesRaw ?? []) as PaperTrade[];
  const reviews = (reviewsRaw ?? []) as TradeReview[];

  const summary = await calculatePortfolioValue(holdings);

  const cash = Number(profile?.paper_cash_remaining ?? 0);
  const startingCash = Number(profile?.paper_starting_cash ?? 50000);
  const accountValue = summary.total_value + cash;
  const overallPnl = accountValue - startingCash;
  const overallPnlPercent = startingCash > 0 ? (overallPnl / startingCash) * 100 : 0;

  // Allocation donut: each valued position plus the cash sleeve.
  const allocation: AllocationSlice[] = [
    ...summary.holdings_with_pnl
      .map((h) => ({
        name: h.ticker,
        value: h.current_value ?? h.total_cost,
      }))
      .filter((s) => s.value > 0),
    ...(cash > 0 ? [{ name: 'Cash', value: cash }] : []),
  ];

  // P&L bars: only positions we could price.
  const pnlBars: PnlBar[] = summary.holdings_with_pnl
    .filter((h) => h.unrealized_pnl !== null)
    .map((h) => ({
      name: h.ticker,
      pnl: h.unrealized_pnl as number,
      pnlPercent: h.unrealized_pnl_percent as number,
    }));

  const reviewsByTrade: Record<string, TradeReview> = {};
  for (const r of reviews) {
    if (r.trade_id) reviewsByTrade[r.trade_id] = r;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Portfolio</h1>
          <p className="text-sm text-muted">
            Paper trading account, valued live. Figures shown in SGD.
          </p>
        </div>
        <form action={resetPaperPortfolio}>
          <button
            type="submit"
            className="rounded-lg border border-border px-3 py-2 text-sm text-muted transition hover:text-negative"
          >
            Reset portfolio
          </button>
        </form>
      </div>

      {(searchParams.traded || searchParams.reset) && (
        <p className="rounded-lg border border-primary/40 bg-primary/10 px-4 py-3 text-sm text-ink">
          {searchParams.traded
            ? 'Trade executed. Your positions and cash are updated below.'
            : 'Portfolio reset to your starting cash.'}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Account value"
          value={formatMoney(accountValue)}
          sub={`${formatSignedMoney(overallPnl)} (${formatPercent(
            overallPnlPercent
          )}) since start`}
          subClassName={pnlColor(overallPnl)}
        />
        <StatCard
          label="Holdings value"
          value={formatMoney(summary.total_value)}
          sub={`${formatSignedMoney(summary.total_pnl)} unrealised`}
          subClassName={pnlColor(summary.total_pnl)}
        />
        <StatCard label="Cash remaining" value={formatMoney(cash)} sub="Available to trade" />
        <StatCard
          label="Positions"
          value={String(holdings.length)}
          sub={`${trades.length} recent trades`}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="mb-1 font-medium">Allocation</h2>
          <p className="mb-3 text-xs text-muted">By market value, cash included</p>
          <AllocationDonut data={allocation} />
        </section>
        <section className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="mb-1 font-medium">Unrealised P&L by position</h2>
          <p className="mb-3 text-xs text-muted">
            Benchmark to watch: {BENCHMARK.label} ({BENCHMARK.ticker})
          </p>
          <PnlBarChart data={pnlBars} />
        </section>
      </div>

      <section>
        <h2 className="mb-3 font-medium">Holdings</h2>
        <HoldingsTable holdings={summary.holdings_with_pnl} />
      </section>

      <section>
        <h2 className="mb-3 font-medium">Recent trades</h2>
        <TradeHistory trades={trades} reviewsByTrade={reviewsByTrade} />
      </section>
    </div>
  );
}
