import { createClient } from '@/lib/supabase/server';
import { fetchMultipleQuotes } from '@/lib/market/fetch-price';
import {
  formatMoney,
  formatNumber,
  formatPercent,
  formatSignedMoney,
  pnlColor,
} from '@/lib/format';
import { BROKERS } from '@/lib/constants';
import type { RealHolding } from '@/lib/types';
import { addRealHolding, deleteRealHolding } from '@/app/(app)/actions';

export const dynamic = 'force-dynamic';

// The real portfolio tracker: self reported holdings the user owns elsewhere,
// valued live so they sit alongside the paper practice account. This is a Pro
// feature in the pricing, but the tracker itself is built here in full.
export default async function RealHoldingsPage() {
  const supabase = createClient();
  const { data } = await supabase
    .from('real_holdings')
    .select('*')
    .order('updated_at', { ascending: false });
  const holdings = (data ?? []) as RealHolding[];

  const quotes = await fetchMultipleQuotes(holdings.map((h) => h.ticker));

  let totalValue = 0;
  let totalCost = 0;
  const rows = holdings.map((h) => {
    const quote = quotes[h.ticker.toUpperCase()];
    const value = quote ? quote.price * Number(h.quantity) : null;
    const cost = h.avg_cost ? Number(h.avg_cost) * Number(h.quantity) : null;
    const pnl = value !== null && cost !== null ? value - cost : null;
    const pnlPct = pnl !== null && cost ? (pnl / cost) * 100 : null;
    if (value !== null) totalValue += value;
    if (cost !== null) totalCost += cost;
    return { h, quote, value, pnl, pnlPct };
  });

  const totalPnl = totalValue - totalCost;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Real holdings</h1>
        <p className="text-sm text-muted">
          Log what you actually own so you can see your whole picture in one
          place. SGTrader never connects to your broker, you enter these
          yourself.
        </p>
      </div>

      {holdings.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-surface p-5">
            <p className="text-sm text-muted">Market value</p>
            <p className="tabular mt-2 text-2xl font-semibold">
              {formatMoney(totalValue)}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-5">
            <p className="text-sm text-muted">Cost basis</p>
            <p className="tabular mt-2 text-2xl font-semibold">
              {totalCost > 0 ? formatMoney(totalCost) : '—'}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-5">
            <p className="text-sm text-muted">Unrealised P&L</p>
            <p className={`tabular mt-2 text-2xl font-semibold ${pnlColor(totalPnl)}`}>
              {totalCost > 0 ? formatSignedMoney(totalPnl) : '—'}
            </p>
          </div>
        </div>
      )}

      <form
        action={addRealHolding}
        className="grid gap-3 rounded-2xl border border-border bg-surface p-5 sm:grid-cols-2 lg:grid-cols-5"
      >
        <div>
          <label className="mb-1 block text-xs text-muted">Ticker</label>
          <input
            name="ticker"
            required
            placeholder="D05.SI"
            className="tabular w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-ink outline-none focus:border-primary"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted">Quantity</label>
          <input
            name="quantity"
            type="number"
            step="any"
            min="0"
            required
            className="tabular w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-ink outline-none focus:border-primary"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted">Avg cost</label>
          <input
            name="avg_cost"
            type="number"
            step="any"
            min="0"
            placeholder="Optional"
            className="tabular w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-ink outline-none focus:border-primary"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted">Broker</label>
          <select
            name="broker"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-ink outline-none focus:border-primary"
          >
            <option value="">—</option>
            {BROKERS.map((b) => (
              <option key={b.key} value={b.key}>
                {b.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-medium text-background transition hover:opacity-90"
          >
            Add holding
          </button>
        </div>
      </form>

      {holdings.length === 0 ? (
        <p className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted">
          No real holdings logged yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
          <table className="tabular w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-4 py-3 font-medium">Ticker</th>
                <th className="px-4 py-3 text-right font-medium">Qty</th>
                <th className="px-4 py-3 text-right font-medium">Avg cost</th>
                <th className="px-4 py-3 text-right font-medium">Price</th>
                <th className="px-4 py-3 text-right font-medium">Value</th>
                <th className="px-4 py-3 text-right font-medium">P&L</th>
                <th className="px-4 py-3 font-medium">Broker</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {rows.map(({ h, quote, value, pnl, pnlPct }) => (
                <tr key={h.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3">
                    <span className="font-medium text-ink">{h.ticker}</span>
                    {(h.company_name || quote?.companyName) && (
                      <span className="block max-w-[160px] truncate text-xs text-muted">
                        {h.company_name || quote?.companyName}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right text-ink">
                    {formatNumber(h.quantity)}
                  </td>
                  <td className="px-4 py-3 text-right text-muted">
                    {h.avg_cost ? formatMoney(h.avg_cost) : '—'}
                  </td>
                  <td className="px-4 py-3 text-right text-ink">
                    {quote ? formatMoney(quote.price, quote.currency) : '—'}
                  </td>
                  <td className="px-4 py-3 text-right text-ink">
                    {value !== null ? formatMoney(value) : '—'}
                  </td>
                  <td className={`px-4 py-3 text-right ${pnlColor(pnl)}`}>
                    {pnl !== null ? (
                      <>
                        {formatSignedMoney(pnl)}
                        {pnlPct !== null && (
                          <span className="block text-xs">
                            {formatPercent(pnlPct)}
                          </span>
                        )}
                      </>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {BROKERS.find((b) => b.key === h.broker)?.label || h.broker || '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <form action={deleteRealHolding.bind(null, h.id)}>
                      <button
                        type="submit"
                        className="text-xs text-muted transition hover:text-negative"
                      >
                        Delete
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
