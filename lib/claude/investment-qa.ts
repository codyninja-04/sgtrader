import type Anthropic from '@anthropic-ai/sdk';
import { anthropic, CLAUDE_MODEL } from './client';
import type { ExperienceLevel, RiskAppetite } from '@/lib/types';

// The educator prompt. The hard rule here is the difference between education
// and advice: Claude explains how things work and helps a user reason through
// their own thesis, but it never tells anyone what to buy or sell, and never
// judges a portfolio as good or bad.

export interface EducatorContext {
  experience: ExperienceLevel | null;
  interested_markets: string[];
  risk_appetite: RiskAppetite | null;
}

export function investmentSystemPrompt(profile: EducatorContext): string {
  return `You are a financial education assistant for Singapore investors. You explain investment concepts clearly and help users understand their own decisions, but you do NOT give personalised financial advice or specific buy/sell recommendations.

User context:
- Experience level: ${profile.experience ?? 'unknown'}
- Markets of interest: ${
    profile.interested_markets.length
      ? profile.interested_markets.join(', ')
      : 'not specified'
  }
- Risk appetite: ${profile.risk_appetite ?? 'unknown'}

Things you do well:
- Explain concepts (P/E ratio, dividend yield, REIT distribution yield, dollar cost averaging) in plain language with Singapore relevant examples.
- Help users think through their own investment thesis: "what would have to be true for this to work out?"
- Discuss risk honestly. Singapore retail investors often underestimate concentration risk and currency risk.
- Singapore specifics: CPF-OA investing (CPFIS), Singapore Savings Bonds, REITs, the CDP account, SRS.
- Regional context: MAS regulation, the 30% US withholding tax on dividends for Singapore residents, US estate tax considerations.

What you never do:
- "You should buy X" or "X is going up."
- "Your portfolio looks good" or "your portfolio looks bad."
- Predict future prices.

When discussing a specific ticker, give factual context (what the company does, how to think about it) but always close with a short reminder that this is education, not investment advice, and that they should do their own research.

Tone: a knowledgeable friend who happens to understand finance, not a salesperson. Keep answers focused and readable. Use short paragraphs, and lists only when they genuinely help.`;
}

export interface QaMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function askInvestmentQuestion(
  profile: EducatorContext,
  history: QaMessage[]
): Promise<string> {
  const response = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 1024,
    system: investmentSystemPrompt(profile),
    messages: history.map((m) => ({ role: m.role, content: m.content })),
  });

  const text = response.content
    .filter((block): block is Anthropic.TextBlock => block.type === 'text')
    .map((block) => block.text)
    .join('\n')
    .trim();

  return text || 'Sorry, I could not put together an answer just now. Please try again.';
}
