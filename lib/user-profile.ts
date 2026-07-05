import { createClient } from '@/lib/supabase/server';
import type { UserProfile } from '@/lib/types';

// Fetches the signed in user's profile row, creating a default one on first
// sight. Everything downstream can assume a profile exists. Returns null only
// when there is no authenticated user at all.
export async function getOrCreateProfile(): Promise<UserProfile | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: existing } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  if (existing) return rollOverQaPeriod(existing as UserProfile);

  const { data: created } = await supabase
    .from('user_profiles')
    .insert({ user_id: user.id })
    .select('*')
    .single();

  return (created as UserProfile) ?? null;
}

// The free tier allows a set number of Claude questions per calendar month. If
// the stored period start is in an earlier month than today, reset the counter
// before anyone reads it, so the allowance renews on the 1st.
async function rollOverQaPeriod(profile: UserProfile): Promise<UserProfile> {
  const now = new Date();
  const periodStart = new Date(profile.qa_period_start);
  const sameMonth =
    periodStart.getUTCFullYear() === now.getUTCFullYear() &&
    periodStart.getUTCMonth() === now.getUTCMonth();

  if (sameMonth) return profile;

  const supabase = createClient();
  const firstOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
    .toISOString()
    .slice(0, 10);

  const { data: updated } = await supabase
    .from('user_profiles')
    .update({ qa_used_this_month: 0, qa_period_start: firstOfMonth })
    .eq('user_id', profile.user_id)
    .select('*')
    .single();

  return (updated as UserProfile) ?? { ...profile, qa_used_this_month: 0 };
}
