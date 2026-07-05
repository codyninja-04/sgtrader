import Link from 'next/link';
import type { HoldingWithPnl } from '@/lib/types';
import {
  formatMoney,
  formatNumber,
  formatPercent,
  formatSignedMoney,
  pnlColor,
} from '@/lib/format';

// The core positions table. Server rendered from the live valued holdings, so
// P&L is already worked out by the time it reaches here.
export default function HoldingsTable({
  holdings,
}: {
  holdings: HoldingWithPnl[];
}) {
  if (holdings.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-10 text-center">
        <p className="text-ink">No positions yet.</p>
        <p className="mt-1 text-sm text-muted">
          Your first paper trade will show up here.
        </p>
        <Link
          href="/trade"
          className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-background transition hover:opacity-90"
        >
          Make a trade
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
      <table className="tabular w-full min-w-[640px] text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
            <th className="px-4 py-3 font-medium">Ticker</th>
            <th className="px-4 py-3 text-right font-medium">Qty</th>
            <th className="px-4 py-3 text-right font-medium">Avg cost</th>
            <th className="px-4 py-3 text-right font-medium">Price</th>
            <th className="px-4 py-3 text-right font-medium">Value</th>
            <th className="px-4 py-3 text-right font-medium">P&L</th>
            <th className="px-4 py-3 text-right font-medium">P&L %</th>
          </tr>
        </thead>
        <tbody>
          {holdings.map((h) => (
            <tr key={h.id} className="border-b border-border/60 last:border-0">
              <td className="px-4 py-3">
                <span className="font-medium text-ink">{h.ticker}</span>
                {h.company_name && (
                  <span className="block max-w-[180px] truncate text-xs text-muted">
                    {h.company_name}
                  </span>
                )}
              </td>
              <td className="px-4 py-3 text-right text-ink">
                {formatNumber(h.quantity)}
              </td>
              <td className="px-4 py-3 text-right text-muted">
                {formatMoney(h.avg_cost)}
              </td>
              <td className="px-4 py-3 text-right text-ink">
                {h.current_price === null ? '—' : formatMoney(h.current_price)}
              </td>
              <td className="px-4 py-3 text-right text-ink">
                {h.current_value === null ? formatMoney(h.total_cost) : formatMoney(h.current_value)}
              </td>
              <td className={`px-4 py-3 text-right ${pnlColor(h.unrealized_pnl)}`}>
                {h.unrealized_pnl === null ? '—' : formatSignedMoney(h.unrealized_pnl)}
              </td>
              <td className={`px-4 py-3 text-right ${pnlColor(h.unrealized_pnl_percent)}`}>
                {h.unrealized_pnl_percent === null
                  ? '—'
                  : formatPercent(h.unrealized_pnl_percent)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
