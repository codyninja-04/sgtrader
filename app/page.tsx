import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

// Public landing page. If someone is already signed in, skip straight to the
// dashboard rather than showing them the pitch again.
export default async function LandingPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect('/dashboard');

  return (
    <main className="min-h-screen bg-background text-ink">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
        <span className="text-lg font-semibold tracking-tight">
          SG<span className="text-primary">Trader</span>
        </span>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/login" className="text-muted transition hover:text-ink">
            Log in
          </Link>
          <Link
            href="/signup"
            className="rounded-lg bg-primary px-4 py-2 font-medium text-background transition hover:opacity-90"
          >
            Get started
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-6 pb-16 pt-12 sm:pt-20">
        <p className="mb-4 inline-block rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted">
          Paper trading and portfolio tracking, built for Singapore
        </p>
        <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          Learn to invest with{' '}
          <span className="text-primary">virtual money</span>, before you risk
          the real thing.
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-muted">
          Practise on SGX stocks, REITs, US tech and crypto with a virtual
          $50,000. Track your actual holdings alongside. Ask Claude to explain
          the concepts and review your decisions. No account with a broker, no
          real money at stake.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/signup"
            className="rounded-lg bg-primary px-6 py-3 font-medium text-background transition hover:opacity-90"
          >
            Start paper trading
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-border px-6 py-3 font-medium text-ink transition hover:bg-surface"
          >
            I already have an account
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-4 px-6 pb-20 sm:grid-cols-3">
        {[
          {
            title: 'Paper trade for real practice',
            body: 'Buy and sell at live market prices with simulated brokerage fees, so your virtual P&L reflects the real cost of trading.',
          },
          {
            title: 'See your whole picture',
            body: 'Log the holdings you already own across moomoo, Tiger, CDP or IBKR and watch them next to your practice portfolio.',
          },
          {
            title: 'Understand, do not gamble',
            body: 'Claude explains dividend yield, REIT distributions and concentration risk in plain language, and reviews your trade thinking.',
          },
        ].map((card) => (
          <div
            key={card.title}
            className="rounded-2xl border border-border bg-surface p-6"
          >
            <h3 className="mb-2 font-medium text-ink">{card.title}</h3>
            <p className="text-sm leading-relaxed text-muted">{card.body}</p>
          </div>
        ))}
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-5xl px-6 py-8 text-xs leading-relaxed text-muted">
          SGTrader is an educational paper trading simulation and portfolio
          tracker. It is not a licensed financial advisory service. Paper trading
          results do not guarantee real investment performance. All content is
          for educational purposes only. Past performance is not indicative of
          future results. Consult a licensed financial advisor before making real
          investment decisions.
        </div>
      </footer>
    </main>
  );
}
