import { redirect } from 'next/navigation';
import { getOrCreateProfile } from '@/lib/user-profile';
import { formatMoney } from '@/lib/format';
import OnboardingForm from '@/components/onboarding/OnboardingForm';

// Sits outside the (app) group so it does not trigger the layout's onboarding
// redirect. Guards auth itself, and skips ahead if the user has already done it.
export default async function OnboardingPage() {
  const profile = await getOrCreateProfile();
  if (!profile) redirect('/login');
  if (profile.onboarded) redirect('/dashboard');

  return (
    <main className="min-h-screen bg-background px-6 py-12 text-ink">
      <div className="mx-auto max-w-2xl">
        <p className="text-sm text-primary">Welcome to SGTrader</p>
        <h1 className="mt-1 text-2xl font-semibold">Let us set you up</h1>
        <p className="mt-2 text-muted">
          You are starting with{' '}
          <span className="tabular text-ink">
            {formatMoney(profile.paper_starting_cash)}
          </span>{' '}
          of virtual cash. A few quick questions first.
        </p>
        <div className="mt-8">
          <OnboardingForm />
        </div>
      </div>
    </main>
  );
}
