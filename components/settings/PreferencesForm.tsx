'use client';

import { useState } from 'react';
import { EXPERIENCE_LEVELS, MARKETS, RISK_APPETITES } from '@/lib/constants';
import type { ExperienceLevel, MarketKey, RiskAppetite } from '@/lib/types';
import { updatePreferences } from '@/app/(app)/actions';

// Editable version of the onboarding preferences, prefilled from the saved
// profile. Feeds the same Claude context.
export default function PreferencesForm({
  experience,
  risk,
  markets: initialMarkets,
}: {
  experience: ExperienceLevel;
  risk: RiskAppetite;
  markets: MarketKey[];
}) {
  const [exp, setExp] = useState<ExperienceLevel>(experience);
  const [rsk, setRsk] = useState<RiskAppetite>(risk);
  const [markets, setMarkets] = useState<MarketKey[]>(initialMarkets);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function toggleMarket(key: MarketKey) {
    setSaved(false);
    setMarkets((prev) =>
      prev.includes(key) ? prev.filter((m) => m !== key) : [...prev, key]
    );
  }

  return (
    <form
      action={async (fd) => {
        setSaving(true);
        await updatePreferences(fd);
        setSaving(false);
        setSaved(true);
      }}
      className="space-y-8"
    >
      <input type="hidden" name="experience_level" value={exp} />
      <input type="hidden" name="risk_appetite" value={rsk} />
      {markets.map((m) => (
        <input key={m} type="hidden" name="markets" value={m} />
      ))}

      <div>
        <h3 className="mb-3 text-sm font-medium text-muted">Experience level</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {EXPERIENCE_LEVELS.map((l) => (
            <button
              key={l.key}
              type="button"
              onClick={() => {
                setExp(l.key);
                setSaved(false);
              }}
              className={`rounded-xl border p-3 text-left text-sm transition ${
                exp === l.key
                  ? 'border-primary bg-primary/10'
                  : 'border-border bg-background hover:border-muted'
              }`}
            >
              <span className="font-medium text-ink">{l.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-medium text-muted">Markets of interest</h3>
        <div className="flex flex-wrap gap-2">
          {MARKETS.map((m) => {
            const on = markets.includes(m.key);
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => toggleMarket(m.key)}
                className={`rounded-lg border px-3 py-2 text-sm transition ${
                  on
                    ? 'border-primary bg-primary/10 text-ink'
                    : 'border-border bg-background text-muted hover:border-muted'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-medium text-muted">Risk appetite</h3>
        <div className="grid gap-2 sm:grid-cols-3">
          {RISK_APPETITES.map((a) => (
            <button
              key={a.key}
              type="button"
              onClick={() => {
                setRsk(a.key);
                setSaved(false);
              }}
              className={`rounded-xl border p-3 text-left text-sm transition ${
                rsk === a.key
                  ? 'border-primary bg-primary/10'
                  : 'border-border bg-background hover:border-muted'
              }`}
            >
              <span className="font-medium text-ink">{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-background transition hover:opacity-90 disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Save preferences'}
        </button>
        {saved && <span className="text-sm text-positive">Saved</span>}
      </div>
    </form>
  );
}
