import { FunctionsFetchError, FunctionsHttpError } from '@supabase/supabase-js'
import { hasMessage, translate } from '@/i18n/translate'
import type { Language } from '@/i18n/languages'
import { getSupabase } from '@/lib/supabase'
import { ACCOUNT_DELETED, doubtAccount, MAYBE_ACCOUNT_GONE, noticeAccountGone } from './accountGone'
import {
  describeStatus,
  isMissingFromDatabase,
  toFailure,
  type Failure,
  type Result,
} from './failures'

/**
 * The AI companion: an AI the player can talk to when there's nobody to meet. It's never a player,
 * and nothing about other players reaches it.
 *
 * Messages go to the Edge Function `ai-companion` (supabase/functions), which checks them, asks
 * the AI provider and checks the reply, on the server: the app never talks to the provider and
 * has no key for it. History is read and deleted through database functions, and each player
 * only ever sees their own.
 */

/** The companion's name, the same in every language. */
export const COMPANION_NAME = 'Rubi'

/**
 * The version of the consent notice in this app's texts (aiConsent.ts, in each language). The
 * database asks for consent to one version (private.ai_settings.consent_version): when the wording
 * changes, change this and the texts, deploy the app, then change the database's, and every
 * player is asked again.
 */
export const AI_CONSENT_VERSION = '2026-12-14-draft'

/** The providers the consent notice can name. 'mock' is the test provider. */
export type CompanionProvider = 'none' | 'mock' | 'anthropic'

/**
 * Where the player's consent stands: given; needed (never given); renew (given for an earlier
 * notice or another provider); withdrawn.
 */
export type ConsentState = 'given' | 'needed' | 'renew' | 'withdrawn'

export interface CompanionStatus {
  /** Whether the companion can talk to this player now. */
  available: boolean
  /** The open conversation, if there is one. */
  conversationId: string | null
  dailyLimit: number
  minuteLimit: number
  usedToday: number
  maxMessageLength: number
  /** Who writes the replies, which the consent notice names. */
  provider: CompanionProvider
  /** The notice version the database asks consent to. */
  consentVersion: string
  consent: ConsentState
}

const UNAVAILABLE: CompanionStatus = {
  available: false,
  conversationId: null,
  dailyLimit: 0,
  minuteLimit: 0,
  usedToday: 0,
  maxMessageLength: 500,
  provider: 'none',
  consentVersion: AI_CONSENT_VERSION,
  consent: 'needed',
}

const PROVIDERS: CompanionProvider[] = ['none', 'mock', 'anthropic']
const CONSENT_STATES: ConsentState[] = ['given', 'needed', 'renew', 'withdrawn']

/**
 * - player: pending (being answered), answered, failed (can be sent again), blocked (stopped by
 *   the safety checks; its text has gone), interrupted (the reply never came: can be sent again)
 * - companion: shown, or withheld by the safety checks (no text)
 */
export type CompanionMessageStatus =
  'pending' | 'answered' | 'failed' | 'blocked' | 'interrupted' | 'shown' | 'withheld'

const MESSAGE_STATUSES: CompanionMessageStatus[] = [
  'pending',
  'answered',
  'failed',
  'blocked',
  'interrupted',
  'shown',
  'withheld',
]

export interface CompanionMessage {
  id: string
  /** The request it came from: sending a message again uses the same one. */
  requestId: string
  role: 'player' | 'companion'
  body: string
  status: CompanionMessageStatus
  /** The app's language when it was sent. */
  language: string
  /** A test reply, from the test provider. Never on the live project. */
  isMock: boolean
  createdAt: string
}

export interface CompanionConversation {
  id: string
  status: 'open' | 'ended'
  messageCount: number
  /** The start of the player's first message. */
  preview: string | null
  createdAt: string
  lastMessageAt: string
}

export async function getCompanionStatus(): Promise<Result<CompanionStatus>> {
  const { data, error, status } = await getSupabase().rpc('get_ai_companion_status').maybeSingle()
  // A database without the companion can't offer it.
  if (error && isMissingFromDatabase(error)) return { data: UNAVAILABLE, failure: null }
  if (error) return { data: null, failure: toFailure(error, status) }
  if (!data) return { data: UNAVAILABLE, failure: null }
  return {
    data: {
      available: data.available,
      conversationId: data.conversation_id ?? null,
      dailyLimit: data.daily_limit,
      minuteLimit: data.minute_limit,
      usedToday: data.used_today,
      maxMessageLength: data.max_message_length,
      // Anything this app doesn't know, it can't name: it's treated as no provider.
      provider: PROVIDERS.find((known) => known === data.provider) ?? 'none',
      consentVersion: data.consent_version,
      consent: CONSENT_STATES.find((known) => known === data.consent) ?? 'needed',
    },
    failure: null,
  }
}

/**
 * Records that the player agrees to send their messages to `provider`, as the notice in this app
 * (AI_CONSENT_VERSION) explains, shown in `language`. Refused with ai_consent_outdated if the
 * database asks for consent to another notice or provider.
 */
export async function giveConsent(
  provider: CompanionProvider,
  language: Language,
): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('give_ai_consent', {
    notice_version: AI_CONSENT_VERSION,
    provider,
    language,
  })
  return error && toFailure(error, status)
}

/** Withdraws the player's consent: nothing more is sent until they agree again. */
export async function withdrawConsent(): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('withdraw_ai_consent')
  return error && toFailure(error, status)
}

export async function getConversations(): Promise<Result<CompanionConversation[]>> {
  const { data, error, status } = await getSupabase().rpc('get_ai_conversations')
  if (error && isMissingFromDatabase(error)) return { data: [], failure: null }
  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data.map((row) => ({
      id: row.id,
      status: row.status === 'open' ? 'open' : 'ended',
      messageCount: row.message_count,
      preview: row.preview ?? null,
      createdAt: row.created_at,
      lastMessageAt: row.last_message_at,
    })),
    failure: null,
  }
}

export const PAGE_SIZE = 30

/** A page of a conversation, oldest first: the newest, or those before the message `before`. */
export async function getMessages(
  conversationId: string,
  before?: string,
): Promise<Result<CompanionMessage[]>> {
  const { data, error, status } = await getSupabase().rpc('get_ai_messages', {
    conversation_id: conversationId,
    page_size: PAGE_SIZE,
    ...(before ? { before } : {}),
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data.map((row) => ({
      id: row.id,
      requestId: row.request_id,
      role: row.role === 'companion' ? 'companion' : 'player',
      body: row.body,
      // Anything newer is shown as failed, which the player can send again.
      status: MESSAGE_STATUSES.find((known) => known === row.status) ?? 'failed',
      language: row.language,
      isMock: row.is_mock,
      createdAt: row.created_at,
    })),
    failure: null,
  }
}

/** Ends the conversation. It stays in the history; the next message starts a new one. */
export async function endConversation(conversationId: string): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('end_ai_conversation', {
    conversation_id: conversationId,
  })
  return error && toFailure(error, status)
}

/** Deletes a conversation and its messages for good. */
export async function deleteConversation(conversationId: string): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('delete_ai_conversation', {
    conversation_id: conversationId,
  })
  return error && toFailure(error, status)
}

/** Deletes every conversation with the companion, for good. */
export async function deleteHistory(): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('delete_ai_history')
  return error && toFailure(error, status)
}

export type ReportReason = 'unsafe' | 'inappropriate' | 'inaccurate' | 'other'
export const REPORT_REASONS: ReportReason[] = ['unsafe', 'inappropriate', 'inaccurate', 'other']

/** Reports one of the companion's replies to the moderators. */
export async function reportReply(
  messageId: string,
  reason: ReportReason,
  details: string,
): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('report_ai_message', {
    message_id: messageId,
    reason,
    ...(details.trim() ? { details: details.trim() } : {}),
  })
  return error && toFailure(error, status)
}

/** What sending a message led to. */
export type CompanionAnswer =
  | {
      status: 'answered'
      conversationId: string
      /** The player's message. */
      messageId: string
      reply: CompanionMessage
    }
  /**
   * Not sent to the companion: the safety checks stopped it (`blocked`), or the player may be at
   * risk (`support`), when the app shows where to find help. `code` says why.
   */
  | { status: 'blocked' | 'support'; code: string; conversationId: string | null }

interface FunctionAnswer {
  status?: string
  code?: string
  error?: string
  conversation_id?: string | null
  message_id?: string
  reply?: { id: string; body: string; status: string; is_mock: boolean; created_at: string } | null
}

/**
 * Sends a message to the companion and waits for the reply. `requestId` is made once per message
 * (newClientId): sending again after a lost answer, or to retry, gets the same reply and is
 * counted once. Without a conversation, this starts a new one.
 */
export async function sendToCompanion(
  {
    requestId,
    conversationId,
    message,
    language,
  }: { requestId: string; conversationId: string | null; message: string; language: Language },
  signal?: AbortSignal,
): Promise<Result<CompanionAnswer>> {
  const answer = await getSupabase().functions.invoke<FunctionAnswer>('ai-companion', {
    body: { request_id: requestId, conversation_id: conversationId, message, language },
    signal,
  })
  const data = answer.data
  const error: unknown = answer.error

  if (error) return { data: null, failure: await describeFunctionError(error) }
  if (!data) return { data: null, failure: failureFor('ai_unavailable') }

  if ((data.status === 'blocked' || data.status === 'support') && data.code) {
    return {
      data: { status: data.status, code: data.code, conversationId: data.conversation_id ?? null },
      failure: null,
    }
  }
  if (data.status === 'answered' && data.conversation_id && data.message_id && data.reply) {
    const reply = data.reply
    return {
      data: {
        status: 'answered',
        conversationId: data.conversation_id,
        messageId: data.message_id,
        reply: {
          id: reply.id,
          requestId,
          role: 'companion',
          body: reply.body,
          status: reply.status === 'shown' ? 'shown' : 'withheld',
          language,
          isMock: reply.is_mock,
          createdAt: reply.created_at,
        },
      },
      failure: null,
    }
  }
  return { data: null, failure: failureFor('ai_unavailable') }
}

function failureFor(code: string, status = 500): Failure {
  if (code === ACCOUNT_DELETED) noticeAccountGone()
  else if (MAYBE_ACCOUNT_GONE.has(code)) doubtAccount()
  const key = `failures.codes.${code}`
  return hasMessage(key)
    ? { code, message: translate(key) }
    : { code: 'unknown', message: describeStatus(status) }
}

/** The Edge Function answers with { error: code }. Anything else means it isn't there or working. */
async function describeFunctionError(error: unknown): Promise<Failure> {
  if (error instanceof FunctionsFetchError) {
    return { code: 'no_connection', message: translate('failures.noConnection') }
  }
  if (error instanceof FunctionsHttpError) {
    const response = error.context as Response
    try {
      const body = (await response.json()) as { error?: unknown }
      if (typeof body.error === 'string') return failureFor(body.error, response.status)
    } catch {
      // Not the function's own answer: it isn't deployed, or the platform refused.
    }
    if (response.status === 401) return failureFor('not_logged_in', 401)
  }
  return failureFor('ai_unavailable')
}
