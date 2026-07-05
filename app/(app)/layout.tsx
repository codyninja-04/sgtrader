import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getOrCreateProfile } from '@/lib/user-profile';
import { formatMoney } from '@/lib/format';
import SignOutButton from '@/components/dashboard/SignOutButton';
import NavLink from '@/components/dashboard/NavLink';

// Shared chrome for every signed in page. Guards auth, makes sure a profile row
// exists, and sends anyone who has not finished onboarding to do that first.
export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getOrCreateProfile();
  if (!profile) redirect('/login');
  if (!profile.onboarded) redirect('/onboarding');

  return (
    <div className="min-h-screen bg-background text-ink">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="text-lg font-semibold">
              SG<span className="text-primary">Trader</span>
            </Link>
            <nav className="hidden items-center gap-6 text-sm md:flex">
              <NavLink href="/dashboard">Portfolio</NavLink>
              <NavLink href="/trade">Trade</NavLink>
              <NavLink href="/watchlist">Watchlist</NavLink>
              <NavLink href="/real">Real holdings</NavLink>
              <NavLink href="/learn">Learn</NavLink>
              <NavLink href="/settings">Settings</NavLink>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <span className="tabular hidden text-sm text-muted sm:inline">
              Cash {formatMoney(profile.paper_cash_remaining)}
            </span>
            <SignOutButton />
          </div>
        </div>
        {/* Compact nav for small screens. */}
        <nav className="flex items-center gap-5 overflow-x-auto border-t border-border px-6 py-2 text-sm md:hidden">
          <NavLink href="/dashboard">Portfolio</NavLink>
          <NavLink href="/trade">Trade</NavLink>
          <NavLink href="/watchlist">Watchlist</NavLink>
          <NavLink href="/real">Real</NavLink>
          <NavLink href="/learn">Learn</NavLink>
          <NavLink href="/settings">Settings</NavLink>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}
