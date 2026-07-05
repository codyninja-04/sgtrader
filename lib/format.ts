// Small formatting helpers. Everything is presented the way a Singapore based
// investor expects to read it, with SGD as the default display currency and
// local date formatting.

export function formatMoney(
  value: number | null | undefined,
  currency = 'SGD'
): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return new Intl.NumberFormat('en-SG', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

// A signed money string, so a gain reads as +$1,200.00 and a loss as -$340.00.
export function formatSignedMoney(
  value: number | null | undefined,
  currency = 'SGD'
): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const sign = value > 0 ? '+' : value < 0 ? '-' : '';
  return `${sign}${formatMoney(Math.abs(value), currency)}`;
}

export function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return new Intl.NumberFormat('en-SG', {
    maximumFractionDigits: 4,
  }).format(value);
}

export function formatDate(date: string | null): string {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('en-SG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(date: string | null): string {
  if (!date) return '—';
  return new Date(date).toLocaleString('en-SG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// The tailwind text colour class for a gain, loss or flat figure. Used all over
// the dashboard so P&L is coloured the same way everywhere.
export function pnlColor(value: number | null | undefined): string {
  if (value === null || value === undefined || value === 0) return 'text-muted';
  return value > 0 ? 'text-positive' : 'text-negative';
}

// Rough guess at the currency a ticker trades in, purely for display. SGX
// tickers end in .SI and settle in SGD, crypto pairs and US listings quote in
// USD.
export function currencyForTicker(ticker: string): string {
  return ticker.toUpperCase().endsWith('.SI') ? 'SGD' : 'USD';
}
