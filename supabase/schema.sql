-- SGTrader database schema.
-- Run this in the Supabase SQL editor once when setting up a new project.
-- Every table is scoped to the signed in user through row level security, so a
-- user can only ever read or write their own trades, holdings and reviews.

create extension if not exists "uuid-ossp";

create table user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  updated_at timestamptz default now(),
  -- Paper trading setup
  paper_starting_cash numeric default 50000,   -- SGD virtual starting capital
  paper_cash_remaining numeric default 50000,
  -- Learning preferences
  experience_level text check (experience_level in ('complete_beginner', 'some_knowledge', 'intermediate', 'experienced')),
  interested_markets text[] default '{}',       -- ['sgx', 'us', 'crypto', 'reits']
  risk_appetite text check (risk_appetite in ('conservative', 'moderate', 'aggressive')),
  -- Onboarding gate
  onboarded boolean default false,
  -- Monthly Claude usage (free tier limit)
  qa_used_this_month integer default 0,
  qa_period_start date default date_trunc('month', now())::date,
  -- Real portfolio (optional self-reported)
  has_real_portfolio boolean default false
);

create table paper_trades (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  executed_at timestamptz default now(),
  -- Trade details
  ticker text not null,                         -- 'D05.SI', 'AAPL', 'BTC-USD'
  company_name text,
  exchange text,                                -- 'SGX', 'NASDAQ', 'NYSE', 'CRYPTO'
  direction text not null check (direction in ('buy', 'sell')),
  quantity numeric not null,
  price_at_trade numeric not null,
  total_value numeric not null,
  -- Fee simulation
  brokerage_fee numeric default 0,
  -- Notes
  thesis text,                                  -- why did you make this trade?
  tags text[] default '{}'
);

create table paper_holdings (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ticker text not null,
  company_name text,
  exchange text,
  quantity numeric not null,
  avg_cost numeric not null,
  total_cost numeric not null,
  updated_at timestamptz default now(),
  unique(user_id, ticker)
);

create table real_holdings (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ticker text not null,
  company_name text,
  exchange text,
  quantity numeric not null,
  avg_cost numeric,
  broker text,                                  -- 'moomoo', 'tiger', 'cdp_dbs', 'ibkr', etc.
  notes text,
  updated_at timestamptz default now(),
  unique(user_id, ticker)
);

create table watchlist (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ticker text not null,
  company_name text,
  exchange text,
  target_buy_price numeric,
  notes text,
  added_at timestamptz default now(),
  unique(user_id, ticker)
);

create table trade_reviews (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  trade_id uuid references paper_trades(id) on delete cascade,
  created_at timestamptz default now(),
  review_type text check (review_type in ('pre_trade', 'post_trade', 'monthly')),
  user_notes text,
  ai_feedback text                              -- Claude's review of the trade decision
);

-- Indexes
create index idx_paper_trades_user on paper_trades(user_id, executed_at desc);
create index idx_paper_holdings_user on paper_holdings(user_id);
create index idx_real_holdings_user on real_holdings(user_id);
create index idx_watchlist_user on watchlist(user_id);
create index idx_trade_reviews_user on trade_reviews(user_id, created_at desc);

-- Row level security
alter table user_profiles enable row level security;
alter table paper_trades enable row level security;
alter table paper_holdings enable row level security;
alter table real_holdings enable row level security;
alter table watchlist enable row level security;
alter table trade_reviews enable row level security;

create policy "own_all" on user_profiles for all using (auth.uid() = user_id);
create policy "own_paper_trades" on paper_trades for all using (auth.uid() = user_id);
create policy "own_holdings" on paper_holdings for all using (auth.uid() = user_id);
create policy "own_real" on real_holdings for all using (auth.uid() = user_id);
create policy "own_watchlist" on watchlist for all using (auth.uid() = user_id);
create policy "own_reviews" on trade_reviews for all using (auth.uid() = user_id);
