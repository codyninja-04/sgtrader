'use client';

import { useState } from 'react';
import {
  EXPERIENCE_LEVELS,
  MARKETS,
  RISK_APPETITES,
} from '@/lib/constants';
import type { ExperienceLevel, MarketKey, RiskAppetite } from '@/lib/types';
import { completeOnboarding } from '@/app/(app)/actions';

// A short three step preference capture. It feeds Claude's context and shapes
// the copy elsewhere. Nothing here is locked in; it can all be changed in
// Settings later.
export default function OnboardingForm() {
  const [experience, setExperience] = useState<ExperienceLevel>('complete_beginner');
  const [risk, setRisk] = useState<RiskAppetite>('moderate');
  const [markets, setMarkets] = useState<MarketKey[]>(['sgx']);
  const [submitting, setSubmitting] = useState(false);

  function toggleMarket(key: MarketKey) {
    setMarkets((prev) =>
      prev.includes(key) ? prev.filter((m) => m !== key) : [...prev, key]
    );
  }

  return (
    <form
      action={completeOnboarding}
      onSubmit={() => setSubmitting(true)}
      className="space-y-10"
    >
      {/* Hidden inputs carry the selected state into the server action. */}
      <input type="hidden" name="experience_level" value={experience} />
      <input type="hidden" name="risk_appetite" value={risk} />
      {markets.map((m) => (
        <input key={m} type="hidden" name="markets" value={m} />
      ))}

      <section>
        <h2 className="mb-1 text-lg font-medium">How much investing have you done?</h2>
        <p className="mb-4 text-sm text-muted">
          This just helps Claude pitch its explanations at the right level.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {EXPERIENCE_LEVELS.map((level) => (
            <button
              key={level.key}
              type="button"
              onClick={() => setExperience(level.key)}
              className={`rounded-xl border p-4 text-left transition ${
                experience === level.key
                  ? 'border-primary bg-primary/10'
                  : 'border-border bg-surface hover:border-muted'
              }`}
            >
              <span className="block font-medium text-ink">{level.label}</span>
              <span className="mt-1 block text-sm text-muted">{level.blurb}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-1 text-lg font-medium">Which markets interest you?</h2>
        <p className="mb-4 text-sm text-muted">Pick as many as you like.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {MARKETS.map((market) => {
            const on = markets.includes(market.key);
            return (
              <button
                key={market.key}
                type="button"
                onClick={() => toggleMarket(market.key)}
                className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                  on
                    ? 'border-primary bg-primary/10'
                    : 'border-border bg-surface hover:border-muted'
                }`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded border text-xs ${
                    on ? 'border-primary bg-primary text-background' : 'border-muted'
                  }`}
                >
                  {on ? '✓' : ''}
                </span>
                <span>
                  <span className="block font-medium text-ink">{market.label}</span>
                  <span className="text-sm text-muted">{market.blurb}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-1 text-lg font-medium">What is your risk appetite?</h2>
        <p className="mb-4 text-sm text-muted">
          There is no right answer. Be honest with yourself.
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          {RISK_APPETITES.map((appetite) => (
            <button
              key={appetite.key}
              type="button"
              onClick={() => setRisk(appetite.key)}
              className={`rounded-xl border p-4 text-left transition ${
                risk === appetite.key
                  ? 'border-primary bg-primary/10'
                  : 'border-border bg-surface hover:border-muted'
              }`}
            >
              <span className="block font-medium text-ink">{appetite.label}</span>
              <span className="mt-1 block text-sm text-muted">{appetite.blurb}</span>
            </button>
          ))}
        </div>
      </section>

      <button
        type="submit"
        disabled={submitting || markets.length === 0}
        className="w-full rounded-lg bg-primary py-3 font-medium text-background transition hover:opacity-90 disabled:opacity-60 sm:w-auto sm:px-10"
      >
        {submitting ? 'Setting up…' : 'Enter SGTrader'}
      </button>
    </form>
  );
}
