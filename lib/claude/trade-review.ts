import { anthropic, CLAUDE_MODEL } from './client';
import type { PaperTrade } from '@/lib/types';
import { formatMoney } from '@/lib/format';

// After a paper trade, a user can ask Claude to review the decision. This is a
// coaching exercise about process, not a verdict on whether the trade will make
// money. Claude reflects the thesis back, points out what was and was not
// considered, and nudges toward better habits.

const TRADE_REVIEW_SYSTEM = `You are a trading coach for a Singapore based educational paper trading app. A user has just made a simulated trade and written down their reasoning. Your job is to review their DECISION PROCESS, not to predict the outcome.

Focus on:
- Did they state a clear thesis, or was this an impulse?
- Did they consider position sizing and concentration relative to a portfolio?
- Did they think about the downside and what would prove them wrong?
- Any Singapore specific angle worth flagging (currency exposure, withholding tax on US dividends, liquidity of small SGX names).

Do NOT say whether the trade will go up or down. Do NOT say it was a good or bad trade in terms of profit. Keep it to a few short, encouraging but honest paragraphs. End with one concrete question for them to reflect on before their next trade. Remember this is education, not financial advice.`;

export async function reviewTrade(trade: PaperTrade): Promise<string> {
  const summary = [
    `${trade.direction.toUpperCase()} ${trade.quantity} ${trade.ticker}${
      trade.company_name ? ` (${trade.company_name})` : ''
    }`,
    `Price: ${formatMoney(trade.price_at_trade)} per unit`,
    `Total value: ${formatMoney(trade.total_value)}`,
    `Their stated thesis: ${trade.thesis?.trim() || '(they did not write one)'}`,
  ].join('\n');

  const response = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 700,
    system: TRADE_REVIEW_SYSTEM,
    messages: [
      {
        role: 'user',
        content: `Please review this paper trade:\n\n${summary}`,
      },
    ],
  });

  const text = response.content
    .filter((block) => block.type === 'text')
    .map((block) => (block.type === 'text' ? block.text : ''))
    .join('\n')
    .trim();

  return text || 'Could not generate a review just now. Please try again.';
}
