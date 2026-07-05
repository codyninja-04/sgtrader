import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateProfile } from '@/lib/user-profile';
import { askInvestmentQuestion, type QaMessage } from '@/lib/claude/investment-qa';
import { FREE_PLAN } from '@/lib/constants';

// The Claude educator endpoint. Enforces the free tier monthly question limit
// server side, then records that the question was used.
export async function POST(request: Request) {
  const profile = await getOrCreateProfile();
  if (!profile) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  if (profile.qa_used_this_month >= FREE_PLAN.monthlyQa) {
    return NextResponse.json(
      {
        error: `You have used all ${FREE_PLAN.monthlyQa} questions for this month. The allowance renews on the 1st, or upgrade to Pro for unlimited questions.`,
      },
      { status: 402 }
    );
  }

  let history: QaMessage[];
  try {
    const body = await request.json();
    history = Array.isArray(body.messages) ? body.messages : [];
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  if (history.length === 0) {
    return NextResponse.json({ error: 'No question provided' }, { status: 400 });
  }

  let answer: string;
  try {
    answer = await askInvestmentQuestion(
      {
        experience: profile.experience_level,
        interested_markets: profile.interested_markets,
        risk_appetite: profile.risk_appetite,
      },
      history
    );
  } catch (e) {
    console.error('QA failed', e);
    return NextResponse.json(
      { error: 'Claude could not answer just now. Please try again.' },
      { status: 500 }
    );
  }

  const supabase = createClient();
  await supabase
    .from('user_profiles')
    .update({ qa_used_this_month: profile.qa_used_this_month + 1 })
    .eq('user_id', profile.user_id);

  return NextResponse.json({
    answer,
    remaining: Math.max(0, FREE_PLAN.monthlyQa - (profile.qa_used_this_month + 1)),
  });
}
