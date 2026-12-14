// The Edge Function's settings, from its environment (secrets). See supabase/functions/.env.example.
//
// The limits players see (per minute, per day, message lengths, budgets) are in the database
// (private.ai_settings), which is where they're enforced. These are about calling the provider.

import type { Pricing } from './types.ts'

export type ProviderName = 'none' | 'mock' | 'anthropic'
export type ModerationMode = 'classifier' | 'rules_only'

export interface AiConfig {
  provider: ProviderName
  model: string
  pricing: Pricing
  /** The longest reply, in tokens. The database may allow fewer. */
  maxReplyTokens: number
  /** How long one call to the provider may take, in milliseconds. */
  timeoutMs: number
  /** How many times the provider's SDK may try a failed call again: 0 or 1. */
  maxRetries: number
  /**
   * 'classifier' asks the provider whether each message and reply is safe, on top of the rules
   * that always run here. 'rules_only' is for the test provider, and refused with any other.
   */
  moderation: ModerationMode
  /** Origins the browser may call from. Empty means any. */
  allowedOrigins: string[]
  /** What's wrong with the settings, if anything: the function then answers no one. */
  problems: string[]
}

/** Known models' prices per million tokens, from the providers' pages (checked 2026-12-14). */
export const KNOWN_PRICES: Record<string, Pricing> = {
  'claude-haiku-5-5': { input: 0.1, output: 0.5 },
  'claude-sonnet-5-5': { input: 2, output: 10 },
  'claude-opus-5-5': { input: 4, output: 20 },
  mock: { input: 0.1, output: 0.5 },
}

export const DEFAULT_MODEL = 'claude-haiku-5-5'

function number(value: string | undefined, fallback: number, min: number, max: number): number {
  if (value === undefined || value.trim() === '') return fallback
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) return Number.NaN
  return Math.min(Math.max(parsed, min), max)
}

export function readConfig(env: (name: string) => string | undefined): AiConfig {
  const problems: string[] = []
  const providerSetting = (env('AI_PROVIDER') ?? 'none').trim().toLowerCase()
  const provider: ProviderName =
    providerSetting === 'mock' || providerSetting === 'anthropic' ? providerSetting : 'none'
  if (providerSetting !== provider) problems.push('AI_PROVIDER must be none, mock or anthropic')

  const model = provider === 'mock' ? 'mock' : (env('AI_MODEL') ?? DEFAULT_MODEL).trim()
  if (!/^[a-z0-9][a-z0-9.-]{1,99}$/.test(model)) problems.push('AI_MODEL is not a model id')

  const known = KNOWN_PRICES[model]
  const pricing: Pricing = {
    input: number(env('AI_INPUT_PRICE_PER_MTOK'), known?.input ?? Number.NaN, 0, 1000),
    output: number(env('AI_OUTPUT_PRICE_PER_MTOK'), known?.output ?? Number.NaN, 0, 1000),
  }
  if (!Number.isFinite(pricing.input) || !Number.isFinite(pricing.output)) {
    problems.push('AI_INPUT_PRICE_PER_MTOK and AI_OUTPUT_PRICE_PER_MTOK are needed for this model')
  }

  const moderationSetting = (env('AI_MODERATION') ?? 'classifier').trim()
  const moderation: ModerationMode =
    moderationSetting === 'rules_only' ? 'rules_only' : 'classifier'
  if (moderationSetting !== moderation)
    problems.push('AI_MODERATION must be classifier or rules_only')
  // An outside provider's replies are always checked by it too: fail safe.
  if (provider === 'anthropic' && moderation !== 'classifier') {
    problems.push('AI_MODERATION must be classifier with a real provider')
  }

  const config: AiConfig = {
    provider,
    model,
    pricing,
    maxReplyTokens: Math.round(number(env('AI_MAX_REPLY_TOKENS'), 350, 16, 2000)),
    timeoutMs: Math.round(number(env('AI_TIMEOUT_MS'), 20_000, 1_000, 60_000)),
    maxRetries: Math.round(number(env('AI_MAX_RETRIES'), 0, 0, 1)),
    moderation,
    allowedOrigins: (env('AI_ALLOWED_ORIGINS') ?? '')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
    problems,
  }
  for (const [name, value] of Object.entries({
    AI_MAX_REPLY_TOKENS: config.maxReplyTokens,
    AI_TIMEOUT_MS: config.timeoutMs,
    AI_MAX_RETRIES: config.maxRetries,
  })) {
    if (!Number.isFinite(value)) problems.push(`${name} is not a number`)
  }
  return config
}

/** Millionths of a dollar for a number of tokens: a token at $1 per million is one millionth. */
export function costOf(pricing: Pricing, inputTokens: number, outputTokens: number): number {
  return Math.ceil(inputTokens * pricing.input + outputTokens * pricing.output)
}
