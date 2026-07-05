import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { fetchQuote } from '@/lib/market/fetch-price';

// Live quote lookup for the trade form and watchlist. Auth gated so the
// endpoint is not an open proxy, but it returns only public market data.
export async function GET(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const ticker = new URL(request.url).searchParams.get('ticker');
  if (!ticker) return NextResponse.json({ error: 'Missing ticker' }, { status: 400 });

  const quote = await fetchQuote(ticker);
  if (!quote) {
    return NextResponse.json(
      { error: 'Could not find a price for that ticker' },
      { status: 404 }
    );
  }

  return NextResponse.json({ quote });
}
