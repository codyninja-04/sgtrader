// Market data comes from Yahoo Finance's public chart endpoint. It needs no API
// key, which suits a free educational tool, and Next caches each quote for a few
// minutes so we are not hammering it. For heavier production use, swap this for
// the Twelve Data free tier behind the same interface.

export interface PriceQuote {
  ticker: string;
  price: number;
  previousClose: number;
  change: number;
  changePercent: number;
  currency: string;
  exchange: string;
  companyName: string | null;
  lastUpdated: string;
}

export async function fetchQuote(ticker: string): Promise<PriceQuote | null> {
  const clean = ticker.trim().toUpperCase();
  if (!clean) return null;

  try {
    const response = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
        clean
      )}?interval=1d&range=1d`,
      {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        next: { revalidate: 300 }, // cache for 5 minutes
      }
    );

    if (!response.ok) return null;

    const data = await response.json();
    const meta = data?.chart?.result?.[0]?.meta;
    if (!meta || typeof meta.regularMarketPrice !== 'number') return null;

    const price = meta.regularMarketPrice as number;
    const previousClose =
      (meta.chartPreviousClose as number) ??
      (meta.previousClose as number) ??
      price;
    const change = price - previousClose;

    return {
      ticker: clean,
      price,
      previousClose,
      change,
      changePercent: previousClose ? (change / previousClose) * 100 : 0,
      currency: meta.currency ?? 'USD',
      exchange: meta.exchangeName ?? meta.fullExchangeName ?? '',
      companyName: meta.longName ?? meta.shortName ?? null,
      lastUpdated: meta.regularMarketTime
        ? new Date(meta.regularMarketTime * 1000).toISOString()
        : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

// Fetch several tickers at once. Failures are dropped rather than throwing, so
// one dead ticker never takes down the whole portfolio view.
export async function fetchMultipleQuotes(
  tickers: string[]
): Promise<Record<string, PriceQuote>> {
  const unique = Array.from(new Set(tickers.map((t) => t.trim().toUpperCase()))).filter(
    Boolean
  );
  const results = await Promise.allSettled(unique.map((t) => fetchQuote(t)));

  const quotes: Record<string, PriceQuote> = {};
  results.forEach((result, i) => {
    if (result.status === 'fulfilled' && result.value) {
      quotes[unique[i]] = result.value;
    }
  });
  return quotes;
}
