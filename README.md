# SGTrader

A paper trading and portfolio tracker built for Singapore and regional
investors. Practise on SGX stocks, REITs, US markets and crypto with virtual
money, keep an eye on the holdings you already own, and ask Claude to explain the
concepts and review your decisions. The emphasis is on learning and building
discipline, not day trading.

SGTrader is educational software, not a licensed financial advisory service. It
never connects to a broker and no real money changes hands.

## Tech stack

- Next.js 14 (App Router) with TypeScript in strict mode
- Supabase for Postgres, auth and row level security
- Yahoo Finance public chart endpoint for live quotes (no key needed)
- Claude for the investment educator and trade reviews
- Recharts for the allocation and P&L charts
- Tailwind CSS

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a Supabase project and run `supabase/schema.sql` in the SQL editor. It
   creates every table and the row level security policies that scope data to
   each user.

3. Copy `.env.local.example` to `.env.local` and fill in:

   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
     `SUPABASE_SERVICE_ROLE_KEY` from your Supabase project settings
   - `ANTHROPIC_API_KEY` for the Claude features
   - `NEXT_PUBLIC_APP_URL` for local development, usually `http://localhost:3000`

4. Run the dev server:

   ```bash
   npm run dev
   ```

## How it works

- **Onboarding** captures experience level, markets of interest and risk
  appetite. These shape Claude's tone and the app copy, and can be changed in
  Settings.
- **Trade** looks up a live quote, then records a simulated buy or sell. A flat
  brokerage fee is applied so practice P&L reflects real trading costs. Holdings
  and cash update immediately.
- **Portfolio** values every position live, shows account value against your
  starting cash, and charts allocation and unrealised P&L per position.
- **Real holdings** lets you log what you actually own across brokers so you see
  your whole picture in one place.
- **Learn** is a Claude powered educator. It explains concepts and helps you
  reason through your own thesis, but never gives buy or sell recommendations.

## Scripts

- `npm run dev` start the dev server
- `npm run build` production build
- `npm run typecheck` TypeScript with no emit
- `npm run lint` Next lint

## A note on market data

Quotes come from Yahoo Finance's public endpoint, which is free but unofficial
and delayed. For heavier use, swap `lib/market/fetch-price.ts` for the Twelve
Data free tier behind the same interface.
