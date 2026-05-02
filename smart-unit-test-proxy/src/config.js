import 'dotenv/config';
import { deepFreeze } from './data.js';

const toNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const config = deepFreeze({
  server: {
    port: toNumber(process.env.PORT, 3000)
  },
  llm: {
    baseUrl: (process.env.LLM_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, ''),
    apiKey: process.env.LLM_API_KEY || '',
    model: process.env.LLM_MODEL || 'gpt-4.1-mini',
    temperature: toNumber(process.env.LLM_TEMPERATURE, 0.1),
    contextWindow: toNumber(process.env.LLM_CONTEXT_WINDOW, 1048576),
    maxTokens: toNumber(process.env.LLM_MAX_TOKENS, 1800),
    timeoutMs: toNumber(process.env.LLM_TIMEOUT_MS, 30000)
  }
});
