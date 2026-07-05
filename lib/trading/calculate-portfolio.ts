// Turns a set of paper holdings into a live valued portfolio, pulling current
// prices and working out unrealised profit and loss per position and overall.
// All figures are treated as SGD for the paper portfolio, matching the virtual
// starting cash, so mixed market portfolios stay comparable at a glance.

import { fetchMultipleQuotes } from '@/lib/market/fetch-price';
import type { HoldingWithPnl, PaperHolding } from '@/lib/types';

export interface PortfolioSummary {
  total_value: number; // market value of holdings only
  total_cost: number;
  total_pnl: number;
  total_pnl_percent: number;
  holdings_with_pnl: HoldingWithPnl[];
}

export async function calculatePortfolioValue(
  holdings: PaperHolding[]
): Promise<PortfolioSummary> {
  if (holdings.length === 0) {
    return {
      total_value: 0,
      total_cost: 0,
      total_pnl: 0,
      total_pnl_percent: 0,
      holdings_with_pnl: [],
    };
  }

  const quotes = await fetchMultipleQuotes(holdings.map((h) => h.ticker));

  let total_value = 0;
  let total_cost = 0;

  const holdings_with_pnl: HoldingWithPnl[] = holdings.map((holding) => {
    const quote = quotes[holding.ticker.toUpperCase()];
    total_cost += holding.total_cost;

    if (!quote) {
      // No live price: fall back to cost basis so the position still shows up,
      // just without a P&L figure.
      total_value += holding.total_cost;
      return {
        ...holding,
        current_price: null,
        current_value: null,
        unrealized_pnl: null,
        unrealized_pnl_percent: null,
      };
    }

    const current_value = quote.price * holding.quantity;
    const unrealized_pnl = current_value - holding.total_cost;
    const unrealized_pnl_percent =
      holding.total_cost > 0 ? (unrealized_pnl / holding.total_cost) * 100 : 0;

    total_value += current_value;

    return {
      ...holding,
      current_price: quote.price,
      current_value,
      unrealized_pnl,
      unrealized_pnl_percent,
    };
  });

  const total_pnl = total_value - total_cost;

  return {
    total_value,
    total_cost,
    total_pnl,
    total_pnl_percent: total_cost > 0 ? (total_pnl / total_cost) * 100 : 0,
    holdings_with_pnl,
  };
}
