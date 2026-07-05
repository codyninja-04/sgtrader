import Anthropic from '@anthropic-ai/sdk';

// One shared Claude client. Every AI feature in SGTrader is educational, never
// advisory, and that boundary is enforced in the system prompts rather than
// here.
export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

// The current workhorse model. Fast and cheap enough for a chat style educator
// while still explaining nuance well.
export const CLAUDE_MODEL = 'claude-sonnet-5';
