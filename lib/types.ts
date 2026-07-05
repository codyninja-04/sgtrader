// Shared row shapes, kept in step with supabase/schema.sql. These are hand
// written rather than generated so the app has one readable place to look up
// what a trade or a holding actually contains.

export type ExperienceLevel =
  | 'complete_beginner'
  | 'some_knowledge'
  | 'intermediate'
  | 'experienced';

export type RiskAppetite = 'conservative' | 'moderate' | 'aggressive';

export type MarketKey = 'sgx' | 'us' | 'crypto' | 'reits';

export type TradeDirection = 'buy' | 'sell';

export type ReviewType = 'pre_trade' | 'post_trade' | 'monthly';

export interface UserProfile {
  user_id: string;
  updated_at: string;
  paper_starting_cash: number;
  paper_cash_remaining: number;
  experience_level: ExperienceLevel | null;
  interested_markets: string[];
  risk_appetite: RiskAppetite | null;
  onboarded: boolean;
  qa_used_this_month: number;
  qa_period_start: string;
  has_real_portfolio: boolean;
}

export interface PaperTrade {
  id: string;
  user_id: string;
  executed_at: string;
  ticker: string;
  company_name: string | null;
  exchange: string | null;
  direction: TradeDirection;
  quantity: number;
  price_at_trade: number;
  total_value: number;
  brokerage_fee: number;
  thesis: string | null;
  tags: string[];
}

export interface PaperHolding {
  id: string;
  user_id: string;
  ticker: string;
  company_name: string | null;
  exchange: string | null;
  quantity: number;
  avg_cost: number;
  total_cost: number;
  updated_at: string;
}

export interface RealHolding {
  id: string;
  user_id: string;
  ticker: string;
  company_name: string | null;
  exchange: string | null;
  quantity: number;
  avg_cost: number | null;
  broker: string | null;
  notes: string | null;
  updated_at: string;
}

export interface WatchlistItem {
  id: string;
  user_id: string;
  ticker: string;
  company_name: string | null;
  exchange: string | null;
  target_buy_price: number | null;
  notes: string | null;
  added_at: string;
}

export interface TradeReview {
  id: string;
  user_id: string;
  trade_id: string | null;
  created_at: string;
  review_type: ReviewType | null;
  user_notes: string | null;
  ai_feedback: string | null;
}

// A holding decorated with live market data, produced by the portfolio
// calculator. current_* fields are null when a quote could not be fetched.
export interface HoldingWithPnl extends PaperHolding {
  current_price: number | null;
  current_value: number | null;
  unrealized_pnl: number | null;
  unrealized_pnl_percent: number | null;
}
