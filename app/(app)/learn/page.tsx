import { getOrCreateProfile } from '@/lib/user-profile';
import { FREE_PLAN } from '@/lib/constants';
import ChatPanel from '@/components/learn/ChatPanel';

export const dynamic = 'force-dynamic';

export default async function LearnPage() {
  const profile = await getOrCreateProfile();
  const remaining = Math.max(
    0,
    FREE_PLAN.monthlyQa - (profile?.qa_used_this_month ?? 0)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Learn</h1>
        <p className="text-sm text-muted">
          A financial educator, not an advisor. Claude explains how things work
          and helps you reason through your own decisions.
        </p>
      </div>

      <ChatPanel initialRemaining={remaining} />

      <p className="text-xs leading-relaxed text-muted">
        Claude will not tell you what to buy or sell, predict prices, or judge
        your portfolio. Everything here is for education. Consult a licensed
        financial advisor before making real investment decisions.
      </p>
    </div>
  );
}
