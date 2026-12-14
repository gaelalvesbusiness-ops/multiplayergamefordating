// The AI companion's Edge Function. Everything it does is in ../_shared/ai/handler.ts; this file
// only connects it to Supabase, to the provider's SDK and to Deno.
//
// It runs on Supabase's servers, never in the app: the provider's key and the secret key stay
// here. Its settings are secrets (supabase/functions/.env.example lists them); with none set it
// answers that the companion is unavailable, and calls nothing.
//
// Checked with `deno check`, not with the app's TypeScript: see docs/milestone-2/step-5.

import Anthropic from 'npm:@anthropic-ai/sdk@1.20.0'
import { createClient } from 'npm:@supabase/supabase-js@2.120.0'

import { readConfig } from '../_shared/ai/config.ts'
import { createHandler, StoreError, type TurnStore } from '../_shared/ai/handler.ts'
import { createAnthropicProvider, failureFromStatus } from '../_shared/ai/providers/anthropic.ts'
import { createMockProvider } from '../_shared/ai/providers/mock.ts'
import type { ChatProvider, ProviderFailure } from '../_shared/ai/types.ts'

const env = (name: string) => Deno.env.get(name)
const config = readConfig(env)

/** The project's secret key: the new kind if there is one, or the older service-role key. */
function secretKey(): string | undefined {
  const keys = env('SUPABASE_SECRET_KEYS')
  if (keys) {
    try {
      const parsed = JSON.parse(keys) as Record<string, unknown>
      if (typeof parsed.default === 'string') return parsed.default
    } catch {
      // Falls back to the older key below.
    }
  }
  return env('SUPABASE_SERVICE_ROLE_KEY')
}

const url = env('SUPABASE_URL')
const key = secretKey()
if (!url || !key) config.problems.push('SUPABASE_URL and a secret key are needed')

const database = createClient(url ?? 'http://localhost', key ?? 'missing', {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
})

/** A refusal raised by the database function is its code; anything else is a failure. */
function fromDatabase(error: { message?: string } | null): never {
  const code = error?.message ?? ''
  if (/^[a-z_]{3,40}$/.test(code)) throw new StoreError(code)
  throw new Error('database_failed')
}

const store: TurnStore = {
  async playerFor(token) {
    const { data, error } = await database.auth.getUser(token)
    if (error) {
      // A token that isn't a valid session is answered as not logged in; the auth server being
      // unreachable is a failure.
      if (typeof error.status === 'number' && error.status >= 400 && error.status < 500) {
        return null
      }
      throw new Error('login_check_failed')
    }
    return data.user ? { id: data.user.id, email: data.user.email ?? null } : null
  },
  async beginTurn(turn) {
    const { data, error } = await database.rpc('ai_begin_turn', {
      player_id: turn.playerId,
      request_id: turn.requestId,
      conversation_id: turn.conversationId,
      body: turn.body,
      language: turn.language,
      provider: turn.provider,
      model: turn.model,
      reserve_microusd: turn.reserveMicrousd,
    })
    if (error) fromDatabase(error)
    return data
  },
  async finishTurn(turn) {
    const { data, error } = await database.rpc('ai_finish_turn', {
      request_id: turn.requestId,
      attempt: turn.attempt,
      reply: turn.reply,
      withheld: turn.withheld,
      input_tokens: turn.inputTokens,
      output_tokens: turn.outputTokens,
      cost_microusd: turn.costMicrousd,
    })
    if (error) fromDatabase(error)
    return data
  },
  async failTurn(turn) {
    const { error } = await database.rpc('ai_fail_turn', {
      request_id: turn.requestId,
      attempt: turn.attempt,
      reason: turn.reason,
      cost_microusd: turn.costMicrousd,
    })
    if (error) fromDatabase(error)
  },
  async recordBlocked(turn) {
    const { error } = await database.rpc('ai_record_blocked', {
      player_id: turn.playerId,
      request_id: turn.requestId,
      reason: turn.reason,
    })
    if (error) fromDatabase(error)
  },
}

/** Sorts the SDK's errors. The subclasses come first: a timeout is also a connection error. */
function classifyError(error: unknown): ProviderFailure {
  if (error instanceof Anthropic.APIUserAbortError) return 'cancelled'
  if (error instanceof Anthropic.APIConnectionTimeoutError) return 'timeout'
  if (error instanceof Anthropic.APIConnectionError) return 'unavailable'
  if (error instanceof Anthropic.RateLimitError) return 'rate_limited'
  if (
    error instanceof Anthropic.AuthenticationError ||
    error instanceof Anthropic.PermissionDeniedError ||
    error instanceof Anthropic.NotFoundError ||
    error instanceof Anthropic.BadRequestError
  ) {
    return 'configuration'
  }
  if (error instanceof Anthropic.APIError) return failureFromStatus(error.status)
  return 'unavailable'
}

function providerFor(): ChatProvider | null {
  if (config.provider === 'mock') return createMockProvider()
  if (config.provider !== 'anthropic') return null
  const apiKey = env('ANTHROPIC_API_KEY')
  if (!apiKey) {
    config.problems.push('ANTHROPIC_API_KEY is needed')
    return null
  }
  const client = new Anthropic({
    apiKey,
    timeout: config.timeoutMs,
    // Never: see config.ts.
    maxRetries: 0,
  })
  return createAnthropicProvider({
    client: {
      messages: {
        create: (params, options) => client.messages.create(params, options),
      },
    },
    model: config.model,
    timeoutMs: config.timeoutMs,
    classifyError,
  })
}

const handle = createHandler({
  config,
  store,
  provider: providerFor(),
  log: (event, details) => console.log(JSON.stringify({ event, ...details })),
})

if (config.problems.length > 0) {
  // The names of the settings that need fixing, never their values.
  console.error(JSON.stringify({ event: 'not_configured', problems: config.problems }))
}

Deno.serve(handle)
