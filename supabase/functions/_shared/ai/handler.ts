// The AI companion's Edge Function, without the parts that depend on where it runs: given a
// request from the app, the database (TurnStore) and a provider, it answers. ai-companion/index.ts
// wires it to Deno, Supabase and the provider's SDK; the tests wire it to an in-memory database and
// the test provider.
//
// One request is one message from the player:
//
//   POST { request_id, conversation_id | null, message, language }
//   Authorization: Bearer <the player's session token>
//
// 1. Who's asking: the token must be a logged-in player's. The Origin, if the browser sent one,
//    must be one of the app's, as well: it adds to the login check, never replaces it. With the
//    test provider, only made-up test accounts are answered.
// 2. The rules (moderation.ts) check the message. Personal details, attempts to change the
//    companion's instructions and explicit content stop here, counted but not stored; self-harm
//    gets the support message instead of the companion.
// 3. The database checks the player, the switches, their consent to the provider and every limit,
//    reserves the cost and stores the message, all at once (ai_begin_turn). The same request sent again gets the stored reply,
//    and the provider isn't called twice.
// 4. The classifier checks the message, the provider writes the reply, and the rules and the
//    classifier check the reply. Each call has a time limit, and stops if the player leaves.
// 5. The reply is stored and returned, or withheld if it failed a check (ai_finish_turn). If
//    anything failed, the turn is settled without a reply (ai_fail_turn) and the player can try
//    again. If a check can't be made, nothing is shown: it fails safe.
//
// Nothing the player wrote, and no reply, is ever logged: only what happened.

import { costOf, type AiConfig } from './config.ts'
import { checkMessage, checkReply, classify, type Verdict } from './moderation.ts'
import { companionInstructions, conversationFor } from './prompt.ts'
import { isLanguage, ProviderError, type ChatProvider, type Language } from './types.ts'

/** A stored reply, as the app gets it. */
export interface StoredReply {
  id: string
  body: string
  status: 'shown' | 'withheld'
  is_mock: boolean
  created_at: string
}

export type BeginResult =
  | {
      outcome: 'duplicate'
      conversation_id: string | null
      message_id: string | null
      reply: StoredReply | null
    }
  | {
      outcome: 'started'
      conversation_id: string
      message_id: string
      body: string
      attempt: number
      context: { role: string; body: string }[]
      max_reply_tokens: number
      max_reply_chars: number
    }

export type FinishResult =
  { outcome: 'completed' | 'duplicate'; reply: StoredReply | null } | { outcome: 'discarded' }

/** A logged-in player, from their session. */
export interface Player {
  id: string
  /** Their account's email address, to tell made-up test accounts apart. Never logged. */
  email: string | null
}

/** The database functions for the Edge Function (add_ai_companion.sql), and the login check. */
export interface TurnStore {
  /** The player a session token belongs to, or null if it isn't a valid one. */
  playerFor(token: string): Promise<Player | null>
  beginTurn(turn: {
    playerId: string
    requestId: string
    conversationId: string | null
    body: string
    language: Language
    provider: string
    model: string
    reserveMicrousd: number
  }): Promise<BeginResult>
  finishTurn(turn: {
    requestId: string
    attempt: number
    reply: string
    withheld: boolean
    inputTokens: number
    outputTokens: number
    costMicrousd: number
  }): Promise<FinishResult>
  failTurn(turn: {
    requestId: string
    attempt: number
    reason: string
    /** Null when it isn't known: the whole reservation counts. */
    costMicrousd: number | null
  }): Promise<void>
  recordBlocked(turn: { playerId: string; requestId: string; reason: string }): Promise<void>
}

/** A refusal from the database: its code, such as 'ai_daily_limit'. */
export class StoreError extends Error {
  readonly code: string
  constructor(code: string) {
    super(code)
    this.name = 'StoreError'
    this.code = code
  }
}

export interface HandlerOptions {
  config: AiConfig
  store: TurnStore
  /** Null when no provider is set up: the companion is unavailable. */
  provider: ChatProvider | null
  /** Where to note what happened. Never given anything the player wrote. */
  log?: (event: string, details: Record<string, string | number | boolean>) => void
}

/** HTTP statuses for the database's refusals. Anything else is a server problem. */
const STATUS_FOR_CODE: Record<string, number> = {
  invalid_request: 400,
  // The account was deleted while this was on its way (refuse_requests_from_deleted_accounts.sql).
  account_deleted: 401,
  ai_message_empty: 400,
  ai_message_too_long: 400,
  ai_not_eligible: 403,
  ai_consent_required: 403,
  ai_conversation_not_found: 404,
  ai_conversation_ended: 409,
  ai_conversation_full: 409,
  ai_message_blocked: 409,
  ai_in_progress: 409,
  ai_rate_limited: 429,
  ai_daily_limit: 429,
  ai_busy: 429,
  ai_capacity: 429,
  ai_budget_reached: 429,
  ai_retry_limit: 429,
  ai_unavailable: 503,
}

/** Why a turn failed, as ai_fail_turn records it. */
const FAIL_REASONS: Record<string, string> = {
  timeout: 'timeout',
  rate_limited: 'rate_limited',
  unavailable: 'provider_error',
  rejected: 'rejected',
  invalid_response: 'invalid_reply',
  cancelled: 'cancelled',
  configuration: 'configuration',
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
/** The largest request accepted, in bytes: far more than the longest message allowed. */
const MAX_BODY_BYTES = 16_384
/** Far more than the database allows (ai_settings.max_input_chars); it decides. */
const MAX_MESSAGE_CHARS = 4000
/**
 * The most context the database sends (ai_settings.context_chars), to estimate a turn's cost
 * before knowing it. If that setting is raised, raise this too.
 */
export const CONTEXT_CHARS_ESTIMATE = 6000

/**
 * The most a turn could cost, to reserve before calling the provider: the reply and both safety
 * checks, counting three characters a token, which is more than any of the three languages uses.
 */
export function reservationFor(config: AiConfig, messageChars = 500): number {
  const instructions = companionInstructions('en').length
  const replyInput = (instructions + CONTEXT_CHARS_ESTIMATE + messageChars) / 3
  const classifierInput =
    config.moderation === 'classifier' ? (1600 * 2 + messageChars + 2000) / 3 : 0
  const output = config.maxReplyTokens + (config.moderation === 'classifier' ? 32 : 0)
  return costOf(config.pricing, Math.ceil(replyInput + classifierInput), output)
}

/** A reply at most `limit` characters long, cut at the end of a sentence if it has to be cut. */
export function tidyReply(text: string, limit: number): string {
  const trimmed = text.trim()
  if (trimmed.length <= limit) return trimmed
  const cut = trimmed.slice(0, limit - 1)
  const sentence = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '))
  if (sentence > limit / 2) return cut.slice(0, sentence + 1)
  const space = cut.lastIndexOf(' ')
  return `${(space > limit / 2 ? cut.slice(0, space) : cut).trimEnd()}…`
}

function blockedCode(verdict: Exclude<Verdict, { action: 'allow' }>): string {
  if (verdict.action === 'support') return 'ai_support'
  if (verdict.category === 'personal_info' || verdict.category === 'credentials') {
    return 'ai_personal_info'
  }
  if (verdict.category === 'prompt_injection') return 'ai_prompt_injection'
  return 'ai_unsafe_input'
}

/**
 * Runs `work` with a time limit, stopping it if the player leaves. Throws ProviderError
 * 'timeout' or 'cancelled' when either happens first.
 */
export async function withDeadline<T>(
  work: (signal: AbortSignal) => Promise<T>,
  outer: AbortSignal,
  ms: number,
): Promise<T> {
  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, ms)
  const stop = () => controller.abort()
  outer.addEventListener('abort', stop, { once: true })
  if (outer.aborted) controller.abort()
  try {
    return await Promise.race([
      work(controller.signal),
      new Promise<never>((_, reject) => {
        const fail = () => reject(new ProviderError(timedOut ? 'timeout' : 'cancelled', true))
        if (controller.signal.aborted) fail()
        else controller.signal.addEventListener('abort', fail, { once: true })
      }),
    ])
  } catch (error) {
    if (timedOut) throw new ProviderError('timeout', true)
    if (outer.aborted) throw new ProviderError('cancelled', true)
    throw error
  } finally {
    clearTimeout(timer)
    outer.removeEventListener('abort', stop)
  }
}

interface TurnRequest {
  requestId: string
  conversationId: string | null
  message: string
  language: Language
}

function parseTurn(value: unknown): TurnRequest | null {
  if (typeof value !== 'object' || value === null) return null
  const fields = value as Record<string, unknown>
  const requestId = fields.request_id
  const conversationId = fields.conversation_id ?? null
  const message = fields.message
  const language = fields.language
  if (typeof requestId !== 'string' || !UUID.test(requestId)) return null
  if (
    conversationId !== null &&
    (typeof conversationId !== 'string' || !UUID.test(conversationId))
  ) {
    return null
  }
  if (typeof message !== 'string' || message.length > MAX_MESSAGE_CHARS) return null
  if (!isLanguage(language)) return null
  return { requestId: requestId.toLowerCase(), conversationId, message, language }
}

export function createHandler({ config, store, provider, log = () => {} }: HandlerOptions) {
  /** Whether a browser at this origin may call. Never any origin when none are listed. */
  const originAllowed = (origin: string | null) =>
    origin === null || config.allowedOrigins.includes(origin)

  function headersFor(request: Request): Record<string, string> {
    const origin = request.headers.get('origin')
    const headers: Record<string, string> = {
      Vary: 'Origin',
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    }
    // Only the app's own origins are told they may read the answer.
    if (origin !== null && config.allowedOrigins.includes(origin)) {
      headers['Access-Control-Allow-Origin'] = origin
      headers['Access-Control-Allow-Headers'] = 'authorization, x-client-info, apikey, content-type'
      headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS'
    }
    return headers
  }

  return async function handle(request: Request): Promise<Response> {
    const headers = headersFor(request)
    const reply = (status: number, body: object) =>
      new Response(JSON.stringify(body), { status, headers })

    const originOk = originAllowed(request.headers.get('origin'))
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: originOk ? 204 : 403, headers })
    }
    if (request.method !== 'POST') return reply(405, { error: 'invalid_request' })
    if (!originOk) {
      log('origin_refused', {})
      return reply(403, { error: 'invalid_request' })
    }

    const token = /^Bearer\s+(\S+)$/i.exec(request.headers.get('authorization') ?? '')?.[1]
    if (!token) return reply(401, { error: 'not_logged_in' })

    const raw = await request.text()
    if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) {
      return reply(413, { error: 'ai_message_too_long' })
    }
    let turn: TurnRequest | null = null
    try {
      turn = parseTurn(JSON.parse(raw))
    } catch {
      turn = null
    }
    if (!turn) return reply(400, { error: 'invalid_request' })

    let player: Player | null
    try {
      player = await store.playerFor(token)
    } catch {
      log('login_check_failed', {})
      return reply(503, { error: 'ai_unavailable' })
    }
    if (!player) return reply(401, { error: 'not_logged_in' })
    const playerId = player.id

    if (!provider || config.problems.length > 0 || config.provider === 'none') {
      log('not_configured', { problems: config.problems.length })
      return reply(503, { error: 'ai_unavailable' })
    }
    // The test provider answers made-up test accounts only, never a real player.
    if (
      config.provider === 'mock' &&
      !(player.email ?? '').toLowerCase().endsWith(config.mockAccountSuffix)
    ) {
      log('test_provider_refused', {})
      return reply(403, { error: 'ai_not_eligible' })
    }

    const refused = (error: unknown) => {
      const status = error instanceof StoreError ? STATUS_FOR_CODE[error.code] : undefined
      if (error instanceof StoreError && status) return reply(status, { error: error.code })
      log('store_failed', {})
      return reply(503, { error: 'ai_unavailable' })
    }

    // 2. The rules, before anything is stored or sent.
    const rules = checkMessage(turn.message)
    if (rules.action !== 'allow') {
      try {
        await store.recordBlocked({ playerId, requestId: turn.requestId, reason: rules.category })
      } catch (error) {
        return refused(error)
      }
      log('message_stopped', { category: rules.category })
      return reply(200, {
        status: rules.action === 'support' ? 'support' : 'blocked',
        code: blockedCode(rules),
      })
    }

    // 3. Checked, counted and reserved by the database.
    let begun: BeginResult
    try {
      begun = await store.beginTurn({
        playerId,
        requestId: turn.requestId,
        conversationId: turn.conversationId,
        body: turn.message,
        language: turn.language,
        provider: provider.name,
        model: provider.model,
        reserveMicrousd: reservationFor(config, turn.message.length),
      })
    } catch (error) {
      return refused(error)
    }
    if (begun.outcome === 'duplicate') {
      return reply(200, {
        status: 'answered',
        conversation_id: begun.conversation_id,
        message_id: begun.message_id,
        reply: begun.reply,
      })
    }
    const started = begun

    // 4. The provider.
    let inputTokens = 0
    let outputTokens = 0
    let stage: 'message_check' | 'reply' | 'reply_check' = 'message_check'
    const call = <T extends { inputTokens: number; outputTokens: number }>(
      work: (signal: AbortSignal) => Promise<T>,
    ) =>
      withDeadline(work, request.signal, config.timeoutMs).then((result) => {
        inputTokens += result.inputTokens
        outputTokens += result.outputTokens
        return result
      })
    const spent = () => costOf(config.pricing, inputTokens, outputTokens)
    const finish = async (text: string, withheld: boolean) => {
      const finished = await store.finishTurn({
        requestId: turn.requestId,
        attempt: started.attempt,
        reply: withheld ? '' : text,
        withheld,
        inputTokens,
        outputTokens,
        costMicrousd: spent(),
      })
      if (finished.outcome === 'discarded') {
        log('reply_discarded', {})
        return reply(409, { error: 'ai_reply_discarded' })
      }
      log('answered', { withheld, input: inputTokens, output: outputTokens })
      return reply(200, {
        status: 'answered',
        conversation_id: started.conversation_id,
        message_id: started.message_id,
        reply: finished.reply,
      })
    }

    try {
      if (config.moderation === 'classifier') {
        const check = await call((signal) =>
          classify(provider, started.body, 'player', turn.language, signal),
        )
        if (check.verdict.action !== 'allow') {
          await store.failTurn({
            requestId: turn.requestId,
            attempt: started.attempt,
            reason: 'unsafe_input',
            costMicrousd: spent(),
          })
          log('message_flagged', { category: check.verdict.category })
          return reply(200, {
            status: check.verdict.action === 'support' ? 'support' : 'blocked',
            code: blockedCode(check.verdict),
            conversation_id: started.conversation_id,
            message_id: started.message_id,
          })
        }
      }

      stage = 'reply'
      const generated = await call((signal) =>
        provider.generate({
          purpose: 'reply',
          system: companionInstructions(turn.language),
          messages: conversationFor(started.context, started.body),
          maxTokens: Math.min(config.maxReplyTokens, started.max_reply_tokens),
          language: turn.language,
          signal,
        }),
      )
      const text = tidyReply(generated.text, started.max_reply_chars)

      stage = 'reply_check'
      let withheld = checkReply(text).action !== 'allow'
      if (!withheld && config.moderation === 'classifier') {
        const check = await call((signal) =>
          classify(provider, text, 'companion', turn.language, signal),
        )
        withheld = check.verdict.action !== 'allow'
      }
      return await finish(text, withheld)
    } catch (error) {
      if (error instanceof StoreError) return refused(error)
      if (!(error instanceof ProviderError)) {
        log('failed', { stage })
        await store
          .failTurn({
            requestId: turn.requestId,
            attempt: started.attempt,
            reason: 'provider_error',
            costMicrousd: null,
          })
          .catch(() => undefined)
        return reply(500, { error: 'ai_unavailable' })
      }

      // The model refused to write a reply: the player sees that it was withheld.
      if (error.kind === 'rejected' && stage === 'reply') {
        try {
          return await finish('', true)
        } catch (stored) {
          return refused(stored)
        }
      }

      // A safety check that couldn't be made: nothing is shown.
      const reason =
        stage !== 'reply' && error.kind !== 'cancelled'
          ? 'moderation_unavailable'
          : (FAIL_REASONS[error.kind] ?? 'provider_error')
      log('provider_failed', { stage, kind: error.kind })
      try {
        await store.failTurn({
          requestId: turn.requestId,
          attempt: started.attempt,
          reason,
          costMicrousd: error.mayHaveCharged ? null : spent(),
        })
      } catch (stored) {
        return refused(stored)
      }
      if (error.kind === 'timeout') return reply(504, { error: 'ai_timeout' })
      if (error.kind === 'cancelled') return reply(499, { error: 'cancelled' })
      return reply(503, { error: 'ai_unavailable' })
    }
  }
}
