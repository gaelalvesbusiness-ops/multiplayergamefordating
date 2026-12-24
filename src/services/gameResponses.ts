import { getSupabase } from '@/lib/supabase'
import type { Json } from '@/types/database'
import { translate } from '@/i18n/translate'
import { toFailure, type Failure, type Result } from './failures'

/**
 * Answers sent in a game, round by round: Verdade ou Desafio's turns and the card on screen in
 * Cartas da Sedução (supabase/migrations/20261230120000_add_game_responses.sql). Not a chat: one
 * answer from each player in each round, plain text, never translated. The database decides who
 * may answer what, and when, and what each player sees.
 */

/** An answer, as this player sees it. */
export interface GameResponse {
  id: string
  /** Whether this player wrote it. */
  byMe: boolean
  /** The text, exactly as written. Null while hidden, after a report, or for a choice alone. */
  body: string | null
  /** For a multiple choice: the answer's position, from 1. */
  choice: number | null
  /**
   * The other player's answer to a prompt both answer at once, until this player answers too, or
   * the round ends: there, but not shown.
   */
  hidden: boolean
  /** This player reported it: it's no longer shown to them. */
  reported: boolean
  sentAt: string
  /** When the other player's app received it. Null until then. */
  deliveredAt: string | null
}

/** At most this many characters in an answer, unless the database says otherwise. */
export const RESPONSE_LIMIT = 300

/** The number of characters in a text as the database counts them: one per code point. */
export function countCharacters(text: string): number {
  return [...text].length
}

/** The answers in a reading, ignoring anything this version of the app doesn't understand. */
export function toGameResponses(value: Json | undefined): GameResponse[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return []
    const { id, byMe, body, choice, hidden, reported, sentAt, deliveredAt } = item
    if (typeof id !== 'string' || typeof sentAt !== 'string') return []
    return [
      {
        id,
        byMe: byMe === true,
        body: typeof body === 'string' ? body : null,
        choice: typeof choice === 'number' ? choice : null,
        hidden: hidden === true,
        reported: reported === true,
        sentAt,
        deliveredAt: typeof deliveredAt === 'string' ? deliveredAt : null,
      },
    ]
  })
}

/** A new id for an answer, made once per answer, so sending it again after a lost connection counts once. */
export function newClientId(): string {
  return crypto.randomUUID()
}

export interface SentResponse {
  id: string
  sentAt: string
}

/**
 * Sends the player's answer to the card on screen, turn `turn`. Null if the game moved on
 * meanwhile (the card was removed, or the game ended): there's nothing to answer any more.
 */
export async function sendCardGameResponse(
  sessionId: string,
  turn: number,
  body: string,
  clientId: string,
): Promise<Result<SentResponse | null>> {
  const { data, error, status } = await getSupabase()
    .rpc('send_card_game_response', {
      session_id: sessionId,
      turn,
      body,
      client_id: clientId,
    })
    .maybeSingle()
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data: data ? { id: data.response_id, sentAt: data.sent_at } : null, failure: null }
}

/** Takes back one of the player's own answers: it's hidden from both, at once. Always allowed. */
export async function withdrawGameResponse(responseId: string): Promise<Result<true>> {
  const { error, status } = await getSupabase().rpc('withdraw_game_response', {
    response_id: responseId,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data: true, failure: null }
}

/** Reports an answer the player received. It's hidden from them; its author isn't told. */
export async function reportGameResponse(
  responseId: string,
  reason: string,
  details?: string,
): Promise<Result<true>> {
  const { error, status } = await getSupabase().rpc('report_game_response', {
    response_id: responseId,
    reason,
    ...(details ? { details } : {}),
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data: true, failure: null }
}

export function unknownResponseFailure(): { data: null; failure: Failure } {
  return { data: null, failure: { code: 'unknown', message: translate('failures.unknown') } }
}
