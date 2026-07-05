// App wide constants: the free plan ceilings, the markets a user can follow, a
// small starter set of Singapore relevant tickers for the search box, and the
// brokerage fee model used to make paper trades feel real.

import type { ExperienceLevel, MarketKey, RiskAppetite } from './types';

export const FREE_PLAN = {
  monthlyQa: 10,
  realHoldings: false, // real portfolio tracking is a Pro feature
} as const;

export const PRO_PLAN = {
  priceSgd: 10,
} as const;

// A flat simulated brokerage fee per trade, in SGD. Roughly mirrors the minimum
// commission a Singapore retail broker charges, so paper P&L is not flattered.
export const SIMULATED_BROKERAGE_FEE = 2.5;

export const MARKETS: { key: MarketKey; label: string; blurb: string }[] = [
  { key: 'sgx', label: 'SGX stocks', blurb: 'DBS, OCBC, Singtel and friends' },
  { key: 'reits', label: 'REITs', blurb: 'CapitaLand, Mapletree, Keppel trusts' },
  { key: 'us', label: 'US markets', blurb: 'Apple, Nvidia, the S&P 500 names' },
  { key: 'crypto', label: 'Crypto', blurb: 'Bitcoin, Ethereum and the majors' },
];

export const EXPERIENCE_LEVELS: {
  key: ExperienceLevel;
  label: string;
  blurb: string;
}[] = [
  {
    key: 'complete_beginner',
    label: 'Complete beginner',
    blurb: 'I have savings but have never invested',
  },
  {
    key: 'some_knowledge',
    label: 'Some knowledge',
    blurb: 'I know the basics but have not done much',
  },
  {
    key: 'intermediate',
    label: 'Intermediate',
    blurb: 'I invest regularly and understand the fundamentals',
  },
  {
    key: 'experienced',
    label: 'Experienced',
    blurb: 'I am comfortable analysing companies myself',
  },
];

export const RISK_APPETITES: {
  key: RiskAppetite;
  label: string;
  blurb: string;
}[] = [
  {
    key: 'conservative',
    label: 'Conservative',
    blurb: 'Steady dividends, minimal drawdown',
  },
  {
    key: 'moderate',
    label: 'Moderate',
    blurb: 'A balance of growth and stability',
  },
  {
    key: 'aggressive',
    label: 'Aggressive',
    blurb: 'Chasing growth, comfortable with volatility',
  },
];

// A short, hand picked list to seed the ticker search so a new user is not
// staring at an empty box. The live quote is still fetched from Yahoo Finance.
export const POPULAR_TICKERS: {
  ticker: string;
  name: string;
  exchange: string;
}[] = [
  { ticker: 'D05.SI', name: 'DBS Group Holdings', exchange: 'SGX' },
  { ticker: 'O39.SI', name: 'OCBC Bank', exchange: 'SGX' },
  { ticker: 'U11.SI', name: 'United Overseas Bank', exchange: 'SGX' },
  { ticker: 'Z74.SI', name: 'Singtel', exchange: 'SGX' },
  { ticker: 'C6L.SI', name: 'Singapore Airlines', exchange: 'SGX' },
  { ticker: 'C38U.SI', name: 'CapitaLand Integrated Commercial Trust', exchange: 'SGX' },
  { ticker: 'A17U.SI', name: 'CapitaLand Ascendas REIT', exchange: 'SGX' },
  { ticker: 'M44U.SI', name: 'Mapletree Logistics Trust', exchange: 'SGX' },
  { ticker: 'ES3.SI', name: 'STI ETF (SPDR Straits Times Index)', exchange: 'SGX' },
  { ticker: 'AAPL', name: 'Apple', exchange: 'NASDAQ' },
  { ticker: 'NVDA', name: 'Nvidia', exchange: 'NASDAQ' },
  { ticker: 'MSFT', name: 'Microsoft', exchange: 'NASDAQ' },
  { ticker: 'GOOGL', name: 'Alphabet', exchange: 'NASDAQ' },
  { ticker: 'TSLA', name: 'Tesla', exchange: 'NASDAQ' },
  { ticker: 'VOO', name: 'Vanguard S&P 500 ETF', exchange: 'NYSE' },
  { ticker: 'BTC-USD', name: 'Bitcoin', exchange: 'CRYPTO' },
  { ticker: 'ETH-USD', name: 'Ethereum', exchange: 'CRYPTO' },
];

// The Straits Times Index tracker, used as the paper portfolio benchmark.
export const BENCHMARK = {
  ticker: 'ES3.SI',
  label: 'STI ETF',
} as const;

export const BROKERS: { key: string; label: string }[] = [
  { key: 'moomoo', label: 'moomoo' },
  { key: 'tiger', label: 'Tiger Brokers' },
  { key: 'cdp_dbs', label: 'CDP / DBS Vickers' },
  { key: 'ibkr', label: 'Interactive Brokers' },
  { key: 'syfe', label: 'Syfe' },
  { key: 'endowus', label: 'Endowus' },
  { key: 'other', label: 'Other' },
];
