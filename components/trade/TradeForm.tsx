'use client';

import { useEffect, useMemo, useState } from 'react';
import { POPULAR_TICKERS, SIMULATED_BROKERAGE_FEE } from '@/lib/constants';
import { formatMoney, formatPercent, pnlColor } from '@/lib/format';
import type { PriceQuote } from '@/lib/market/fetch-price';
import { executePaperTrade } from '@/app/(app)/actions';

interface OwnedPosition {
  ticker: string;
  quantity: number;
}

// The paper trading interface: search a ticker, pull a live quote, size the
// trade, and confirm. Price is prefilled from the market but stays editable so
// a user can practise a limit style entry.
export default function TradeForm({
  cash,
  owned,
}: {
  cash: number;
  owned: OwnedPosition[];
}) {
  const [query, setQuery] = useState('');
  const [quote, setQuote] = useState<PriceQuote | null>(null);
  const [loadingQuote, setLoadingQuote] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  const [direction, setDirection] = useState<'buy' | 'sell'>('buy');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [thesis, setThesis] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const suggestions = useMemo(() => {
    const q = query.trim().toUpperCase();
    if (!q) return POPULAR_TICKERS.slice(0, 6);
    return POPULAR_TICKERS.filter(
      (t) => t.ticker.includes(q) || t.name.toUpperCase().includes(q)
    ).slice(0, 6);
  }, [query]);

  const ownedQty =
    owned.find((o) => o.ticker === quote?.ticker.toUpperCase())?.quantity ?? 0;

  const qtyNum = Number(quantity) || 0;
  const priceNum = Number(price) || 0;
  const grossValue = qtyNum * priceNum;
  const cashAfter =
    direction === 'buy'
      ? cash - grossValue - SIMULATED_BROKERAGE_FEE
      : cash + grossValue - SIMULATED_BROKERAGE_FEE;

  const canReview =
    !!quote &&
    qtyNum > 0 &&
    priceNum > 0 &&
    (direction === 'buy' ? cashAfter >= 0 : qtyNum <= ownedQty);

  async function lookup(ticker: string) {
    setLoadingQuote(true);
    setQuoteError(null);
    setQuote(null);
    try {
      const res = await fetch(`/api/quote?ticker=${encodeURIComponent(ticker)}`);
      const data = await res.json();
      if (!res.ok) {
        setQuoteError(data.error || 'Could not fetch that quote');
        return;
      }
      setQuote(data.quote);
      setPrice(String(data.quote.price));
      setQuery(data.quote.ticker);
    } catch {
      setQuoteError('Network error fetching the quote');
    } finally {
      setLoadingQuote(false);
    }
  }

  // Reset the confirm step whenever the trade parameters change.
  useEffect(() => {
    setConfirming(false);
  }, [direction, quantity, price, quote?.ticker]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      {/* Left: search + quote */}
      <div className="space-y-4">
        <div className="rounded-2xl border border-border bg-surface p-5">
          <label className="mb-2 block text-sm text-muted">
            Search a ticker
          </label>
          <div className="flex gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') lookup(query);
              }}
              placeholder="D05.SI, AAPL, BTC-USD"
              className="tabular w-full rounded-lg border border-border bg-background px-3 py-2 text-ink outline-none focus:border-primary"
            />
            <button
              onClick={() => lookup(query)}
              disabled={!query.trim() || loadingQuote}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-background transition hover:opacity-90 disabled:opacity-60"
            >
              {loadingQuote ? '…' : 'Quote'}
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button
                key={s.ticker}
                onClick={() => {
                  setQuery(s.ticker);
                  lookup(s.ticker);
                }}
                className="tabular rounded-md border border-border px-2 py-1 text-xs text-muted transition hover:border-primary hover:text-ink"
                title={s.name}
              >
                {s.ticker}
              </button>
            ))}
          </div>

          {quoteError && (
            <p className="mt-3 text-sm text-negative">{quoteError}</p>
          )}

          {quote && (
            <div className="mt-4 rounded-xl border border-border bg-background p-4">
              <div className="flex items-baseline justify-between">
                <div>
                  <p className="tabular text-lg font-semibold text-ink">
                    {quote.ticker}
                  </p>
                  {quote.companyName && (
                    <p className="text-xs text-muted">{quote.companyName}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="tabular text-xl font-semibold text-ink">
                    {formatMoney(quote.price, quote.currency)}
                  </p>
                  <p className={`tabular text-sm ${pnlColor(quote.change)}`}>
                    {formatMoney(quote.change, quote.currency)} (
                    {formatPercent(quote.changePercent)})
                  </p>
                </div>
              </div>
              <p className="mt-2 text-xs text-muted">
                {quote.exchange || 'Market'} · quotes in {quote.currency}
                {ownedQty > 0 && ` · you hold ${ownedQty}`}
              </p>
            </div>
          )}
        </div>

        <p className="text-xs leading-relaxed text-muted">
          Prices come from Yahoo Finance and are delayed. A flat simulated
          brokerage fee of {formatMoney(SIMULATED_BROKERAGE_FEE)} is applied to
          every trade so your practice P&L reflects real costs. Paper portfolio
          values are treated as SGD.
        </p>
      </div>

      {/* Right: order ticket */}
      <form
        action={executePaperTrade}
        onSubmit={() => setSubmitting(true)}
        className="rounded-2xl border border-border bg-surface p-5"
      >
        <input type="hidden" name="ticker" value={quote?.ticker ?? ''} />
        <input type="hidden" name="company_name" value={quote?.companyName ?? ''} />
        <input type="hidden" name="exchange" value={quote?.exchange ?? ''} />
        <input type="hidden" name="direction" value={direction} />

        <div className="mb-4 grid grid-cols-2 gap-2">
          {(['buy', 'sell'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDirection(d)}
              className={`rounded-lg py-2 text-sm font-medium capitalize transition ${
                direction === d
                  ? d === 'buy'
                    ? 'bg-positive/20 text-positive'
                    : 'bg-negative/20 text-negative'
                  : 'border border-border text-muted hover:text-ink'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm text-muted">Quantity</label>
            <input
              name="quantity"
              type="number"
              step="any"
              min="0"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="tabular w-full rounded-lg border border-border bg-background px-3 py-2 text-ink outline-none focus:border-primary"
            />
            {direction === 'sell' && quote && (
              <button
                type="button"
                onClick={() => setQuantity(String(ownedQty))}
                className="mt-1 text-xs text-primary hover:underline"
              >
                Sell all {ownedQty}
              </button>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm text-muted">
              Price per unit
            </label>
            <input
              name="price"
              type="number"
              step="any"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="tabular w-full rounded-lg border border-border bg-background px-3 py-2 text-ink outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-muted">
              Why this trade? (optional)
            </label>
            <textarea
              name="thesis"
              value={thesis}
              onChange={(e) => setThesis(e.target.value)}
              rows={3}
              placeholder="Your thesis. Claude can review it later."
              className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm text-ink outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="tabular mt-4 space-y-1 border-t border-border pt-4 text-sm">
          <Row label="Gross value" value={formatMoney(grossValue)} />
          <Row label="Brokerage fee" value={formatMoney(SIMULATED_BROKERAGE_FEE)} />
          <Row
            label="Cash after trade"
            value={formatMoney(cashAfter)}
            danger={direction === 'buy' && cashAfter < 0}
          />
        </div>

        {direction === 'sell' && quote && qtyNum > ownedQty && (
          <p className="mt-3 text-sm text-negative">
            You only hold {ownedQty} units to sell.
          </p>
        )}
        {direction === 'buy' && cashAfter < 0 && (
          <p className="mt-3 text-sm text-negative">Not enough cash for this order.</p>
        )}

        {!confirming ? (
          <button
            type="button"
            disabled={!canReview}
            onClick={() => setConfirming(true)}
            className="mt-4 w-full rounded-lg bg-primary py-2.5 font-medium text-background transition hover:opacity-90 disabled:opacity-50"
          >
            Review order
          </button>
        ) : (
          <div className="mt-4 space-y-2">
            <p className="rounded-lg border border-border bg-background p-3 text-sm text-ink">
              {direction === 'buy' ? 'Buy' : 'Sell'}{' '}
              <span className="tabular">{qtyNum}</span> {quote?.ticker} at{' '}
              <span className="tabular">{formatMoney(priceNum)}</span> for{' '}
              <span className="tabular">{formatMoney(grossValue)}</span>.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="flex-1 rounded-lg border border-border py-2.5 text-sm text-muted transition hover:text-ink"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-lg bg-primary py-2.5 font-medium text-background transition hover:opacity-90 disabled:opacity-60"
              >
                {submitting ? 'Placing…' : 'Confirm trade'}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}

function Row({
  label,
  value,
  danger,
}: {
  label: string;
  value: string;
  danger?: boolean;
}) {
  return (
    <div className="flex justify-between">
      <span className="text-muted">{label}</span>
      <span className={danger ? 'text-negative' : 'text-ink'}>{value}</span>
    </div>
  );
}
