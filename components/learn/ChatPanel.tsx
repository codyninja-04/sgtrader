'use client';

import { useRef, useState } from 'react';
import type { QaMessage } from '@/lib/claude/investment-qa';

const STARTERS = [
  'What is the difference between a REIT and a normal stock?',
  'How does the 30% US dividend withholding tax affect me as a Singaporean?',
  'Explain dollar cost averaging with a Singapore example.',
  'What is concentration risk and how do I spot it in my portfolio?',
];

// The Claude educator chat. The monthly free question count is enforced server
// side; here we just show what is left and disable input once it hits zero.
export default function ChatPanel({ initialRemaining }: { initialRemaining: number }) {
  const [messages, setMessages] = useState<QaMessage[]>([]);
  const [input, setInput] = useState('');
  const [remaining, setRemaining] = useState(initialRemaining);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  async function send(question: string) {
    const trimmed = question.trim();
    if (!trimmed || loading || remaining <= 0) return;

    const next: QaMessage[] = [...messages, { role: 'user', content: trimmed }];
    setMessages(next);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Something went wrong.');
        setMessages(messages); // roll back the unanswered question
        return;
      }
      setMessages([...next, { role: 'assistant', content: data.answer }]);
      if (typeof data.remaining === 'number') setRemaining(data.remaining);
      requestAnimationFrame(() => {
        listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
      });
    } catch {
      setError('Network error. Please try again.');
      setMessages(messages);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-[70vh] flex-col rounded-2xl border border-border bg-surface">
      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <p className="text-sm font-medium text-ink">Ask Claude about investing</p>
        <span className="text-xs text-muted">{remaining} questions left this month</span>
      </div>

      <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto p-5">
        {messages.length === 0 && (
          <div className="space-y-3">
            <p className="text-sm text-muted">
              Ask anything about concepts, markets or your own thinking. Claude
              explains, it does not tell you what to buy. Try one of these:
            </p>
            <div className="flex flex-col gap-2">
              {STARTERS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  disabled={remaining <= 0}
                  className="rounded-lg border border-border bg-background px-3 py-2 text-left text-sm text-ink transition hover:border-primary disabled:opacity-50"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-primary text-background'
                  : 'border border-border bg-background text-ink'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl border border-border bg-background px-4 py-2.5 text-sm text-muted">
              Thinking…
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-border p-4">
        {error && <p className="mb-2 text-sm text-negative">{error}</p>}
        {remaining <= 0 ? (
          <p className="text-center text-sm text-muted">
            You have used all your questions for this month. The allowance renews
            on the 1st.
          </p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question…"
              disabled={loading}
              className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-ink outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-lg bg-primary px-5 py-2 text-sm font-medium text-background transition hover:opacity-90 disabled:opacity-60"
            >
              Send
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
