import type { PaperTrade, TradeReview } from '@/lib/types';
import { formatDateTime, formatMoney, formatNumber } from '@/lib/format';
import ReviewButton from './ReviewButton';

// Recent paper trades with their Claude review, if one has been requested. The
// review is coaching on the decision, deliberately kept next to the trade that
// prompted it.
export default function TradeHistory({
  trades,
  reviewsByTrade,
}: {
  trades: PaperTrade[];
  reviewsByTrade: Record<string, TradeReview>;
}) {
  if (trades.length === 0) {
    return (
      <p className="rounded-2xl border border-border bg-surface p-6 text-sm text-muted">
        No trades yet. Once you make one, it will appear here with the option to
        have Claude review your thinking.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {trades.map((trade) => {
        const review = reviewsByTrade[trade.id];
        const isBuy = trade.direction === 'buy';
        return (
          <li
            key={trade.id}
            className="rounded-2xl border border-border bg-surface p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded px-2 py-0.5 text-xs font-medium ${
                    isBuy
                      ? 'bg-positive/15 text-positive'
                      : 'bg-negative/15 text-negative'
                  }`}
                >
                  {isBuy ? 'BUY' : 'SELL'}
                </span>
                <span className="tabular font-medium text-ink">
                  {formatNumber(trade.quantity)} {trade.ticker}
                </span>
                <span className="tabular text-sm text-muted">
                  @ {formatMoney(trade.price_at_trade)}
                </span>
              </div>
              <span className="tabular text-sm text-muted">
                {formatMoney(trade.total_value)}
              </span>
            </div>

            <div className="mt-1 flex items-center justify-between gap-3">
              <span className="text-xs text-muted">
                {formatDateTime(trade.executed_at)}
              </span>
              {!review && <ReviewButton tradeId={trade.id} />}
            </div>

            {trade.thesis && (
              <p className="mt-3 border-l-2 border-border pl-3 text-sm text-muted">
                {trade.thesis}
              </p>
            )}

            {review?.ai_feedback && (
              <div className="mt-3 rounded-lg border border-border bg-background p-3">
                <p className="mb-1 text-xs font-medium text-primary">
                  Claude&apos;s review
                </p>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink">
                  {review.ai_feedback}
                </p>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
