'use client';

import { useTransition } from 'react';
import { requestTradeReview } from '@/app/(app)/actions';

// Kicks off a Claude review of one paper trade. The action writes the feedback
// to the database and revalidates, so the review appears inline once it lands.
export default function ReviewButton({ tradeId }: { tradeId: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      onClick={() => startTransition(() => requestTradeReview(tradeId))}
      disabled={pending}
      className="rounded-md border border-border px-2.5 py-1 text-xs text-muted transition hover:text-ink disabled:opacity-60"
    >
      {pending ? 'Reviewing…' : 'Ask Claude to review'}
    </button>
  );
}
