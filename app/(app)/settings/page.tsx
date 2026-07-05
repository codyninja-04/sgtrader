import { getOrCreateProfile } from '@/lib/user-profile';
import { formatMoney } from '@/lib/format';
import { FREE_PLAN, PRO_PLAN } from '@/lib/constants';
import type { ExperienceLevel, MarketKey, RiskAppetite } from '@/lib/types';
import PreferencesForm from '@/components/settings/PreferencesForm';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const profile = await getOrCreateProfile();

  return (
    <div className="max-w-2xl space-y-10">
      <div>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-sm text-muted">
          Your preferences shape how Claude explains things and what the app
          highlights.
        </p>
      </div>

      <section className="rounded-2xl border border-border bg-surface p-6">
        <h2 className="mb-4 font-medium">Your account</h2>
        <dl className="tabular grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-muted">Starting cash</dt>
            <dd className="text-ink">{formatMoney(profile?.paper_starting_cash)}</dd>
          </div>
          <div>
            <dt className="text-muted">Cash remaining</dt>
            <dd className="text-ink">{formatMoney(profile?.paper_cash_remaining)}</dd>
          </div>
          <div>
            <dt className="text-muted">Questions used this month</dt>
            <dd className="text-ink">
              {profile?.qa_used_this_month ?? 0} / {FREE_PLAN.monthlyQa}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Plan</dt>
            <dd className="text-ink">Free</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-6">
        <h2 className="mb-4 font-medium">Preferences</h2>
        <PreferencesForm
          experience={(profile?.experience_level ?? 'complete_beginner') as ExperienceLevel}
          risk={(profile?.risk_appetite ?? 'moderate') as RiskAppetite}
          markets={(profile?.interested_markets ?? []) as MarketKey[]}
        />
      </section>

      <section className="rounded-2xl border border-border bg-surface p-6">
        <h2 className="mb-2 font-medium">Upgrade to Pro</h2>
        <p className="mb-4 text-sm text-muted">
          {formatMoney(PRO_PLAN.priceSgd)} a month unlocks unlimited Claude
          questions, AI trade reviews, real portfolio tracking and performance
          analytics.
        </p>
        <button
          disabled
          className="cursor-not-allowed rounded-lg border border-border px-5 py-2.5 text-sm text-muted"
        >
          Coming soon
        </button>
      </section>

      <p className="text-xs leading-relaxed text-muted">
        SGTrader is an educational paper trading simulation and portfolio
        tracker. It is not a licensed financial advisory service. Past
        performance is not indicative of future results.
      </p>
    </div>
  );
}
