import { createClient } from '@/lib/supabase/server';
import { fetchMultipleQuotes } from '@/lib/market/fetch-price';
import { formatMoney, formatPercent, pnlColor } from '@/lib/format';
import type { WatchlistItem } from '@/lib/types';
import { addToWatchlist, removeFromWatchlist } from '@/app/(app)/actions';

export const dynamic = 'force-dynamic';

export default async function WatchlistPage() {
  const supabase = createClient();
  const { data } = await supabase
    .from('watchlist')
    .select('*')
    .order('added_at', { ascending: false });
  const items = (data ?? []) as WatchlistItem[];

  const quotes = await fetchMultipleQuotes(items.map((i) => i.ticker));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Watchlist</h1>
        <p className="text-sm text-muted">
          Names you are keeping an eye on, with a target price to buy toward.
        </p>
      </div>

      <form
        action={addToWatchlist}
        className="grid gap-3 rounded-2xl border border-border bg-surface p-5 sm:grid-cols-[1fr_1fr_2fr_auto]"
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
          <label className="mb-1 block text-xs text-muted">Target buy price</label>
          <input
            name="target_buy_price"
            type="number"
            step="any"
            min="0"
            placeholder="Optional"
            className="tabular w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-ink outline-none focus:border-primary"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted">Note</label>
          <input
            name="notes"
            placeholder="Why are you watching it?"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-ink outline-none focus:border-primary"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-medium text-background transition hover:opacity-90 sm:w-auto"
          >
            Add
          </button>
        </div>
      </form>

      {items.length === 0 ? (
        <p className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted">
          Nothing on your watchlist yet.
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const quote = quotes[item.ticker.toUpperCase()];
            const toTarget =
              quote && item.target_buy_price
                ? ((quote.price - item.target_buy_price) / item.target_buy_price) * 100
                : null;
            return (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-4"
              >
                <div className="min-w-[160px]">
                  <p className="tabular font-medium text-ink">{item.ticker}</p>
                  <p className="text-xs text-muted">
                    {item.company_name || quote?.companyName || '—'}
                  </p>
                  {item.notes && (
                    <p className="mt-1 text-xs text-muted">{item.notes}</p>
                  )}
                </div>

                <div className="text-right">
                  <p className="text-xs text-muted">Price</p>
                  <p className="tabular text-ink">
                    {quote ? formatMoney(quote.price, quote.currency) : '—'}
                  </p>
                  {quote && (
                    <p className={`tabular text-xs ${pnlColor(quote.changePercent)}`}>
                      {formatPercent(quote.changePercent)}
                    </p>
                  )}
                </div>

                <div className="text-right">
                  <p className="text-xs text-muted">Target</p>
                  <p className="tabular text-ink">
                    {item.target_buy_price
                      ? formatMoney(item.target_buy_price)
                      : '—'}
                  </p>
                  {toTarget !== null && (
                    <p className={`tabular text-xs ${pnlColor(-toTarget)}`}>
                      {toTarget > 0 ? `${formatPercent(toTarget)} above` : `${formatPercent(Math.abs(toTarget))} below`}
                    </p>
                  )}
                </div>

                <form action={removeFromWatchlist.bind(null, item.id)}>
                  <button
                    type="submit"
                    className="rounded-md border border-border px-2.5 py-1 text-xs text-muted transition hover:text-negative"
                  >
                    Remove
                  </button>
                </form>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
