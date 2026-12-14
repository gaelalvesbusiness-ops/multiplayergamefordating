import type { PostgrestError } from '@supabase/supabase-js'
import { translate } from '@/i18n/translate'
import { isMessageId, type PredefinedMessageId, type TalkKind } from '@/lib/messageCatalog'
import { getSupabase } from '@/lib/supabase'
import { isMissingFromDatabase, toFailure, type Failure, type Result } from './failures'

/**
 * What matched players can ask each other for. Each needs the other player's yes, and either can
 * end it. `conversation` and `social` have messages; `game` (the card game) and `tic_tac_toe`
 * open a private room.
 */
export type InteractionKind = TalkKind | RoomKind
export type RoomKind = 'game' | 'tic_tac_toe'

export const INTERACTION_KINDS: InteractionKind[] = [
  'conversation',
  'social',
  'game',
  'tic_tac_toe',
]

/** Whether it's played in a room, rather than talked in. */
export function isRoomKind(kind: InteractionKind): kind is RoomKind {
  return kind === 'game' || kind === 'tic_tac_toe'
}

export type InteractionStatus =
  'pending' | 'accepted' | 'declined' | 'cancelled' | 'expired' | 'ended'

const STATUSES: InteractionStatus[] = [
  'pending',
  'accepted',
  'declined',
  'cancelled',
  'expired',
  'ended',
]

/** A request, and the interaction it became if it was accepted. Only ever the player's own. */
export interface Interaction {
  id: string
  matchId: string
  kind: InteractionKind
  status: InteractionStatus
  /** Whether this player asked for it. */
  isMine: boolean
  createdAt: string
  /** When a request stops waiting for an answer. */
  expiresAt: string
  acceptedAt: string | null
  /** When it was declined, cancelled, expired or ended. */
  closedAt: string | null
  /** Whether this player declined, cancelled or ended it. */
  closedByMe: boolean
  /** A game's room, once it's open. */
  roomId: string | null
  /** Messages from the other player this player hasn't read yet. */
  unreadCount: number
  lastMessageAt: string | null
}

/** A message or gesture. `messageId` is null if this version of the app doesn't know it yet. */
export interface TalkMessage {
  id: string
  interactionId: string
  isMine: boolean
  messageId: PredefinedMessageId | null
  createdAt: string
}

/** What asking or accepting led to. */
export interface Outcome {
  status: InteractionStatus
  /** A game's room, if it has started. */
  roomId: string | null
}

/** Whether an interaction is waiting for an answer or going on. */
export function isOpen(interaction: Pick<Interaction, 'status'>): boolean {
  return interaction.status === 'pending' || interaction.status === 'accepted'
}

export async function getInteractions(): Promise<Result<Interaction[]>> {
  const { data, error, status } = await getSupabase().rpc('get_my_interactions')
  if (error) return { data: null, failure: describe(error, status) }
  return {
    data: data.flatMap((row) => {
      const kind = INTERACTION_KINDS.find((known) => known === row.kind)
      const state = STATUSES.find((known) => known === row.status)
      // A newer database may have kinds this app can't show.
      if (!kind || !state) return []
      return [
        {
          id: row.interaction_id,
          matchId: row.match_id,
          kind,
          status: state,
          isMine: row.is_mine,
          createdAt: row.created_at,
          expiresAt: row.expires_at,
          acceptedAt: row.accepted_at ?? null,
          closedAt: row.closed_at ?? null,
          closedByMe: row.closed_by_me,
          roomId: row.room_id ?? null,
          unreadCount: row.unread_count,
          lastMessageAt: row.last_message_at ?? null,
        },
      ]
    }),
    failure: null,
  }
}

/**
 * Asks the other player in a match. If they had already asked for the same, this accepts it, and
 * the outcome is 'accepted'. Asking again gives the same request.
 */
export async function requestInteraction(
  matchId: string,
  kind: InteractionKind,
): Promise<Result<Outcome & { id: string }>> {
  const { data, error, status } = await getSupabase()
    .rpc('request_interaction', { match_id: matchId, kind })
    .maybeSingle()
  if (error) return { data: null, failure: describe(error, status) }
  if (!data) return unknown()
  return { data: { id: data.interaction_id, ...toOutcome(data) }, failure: null }
}

export async function acceptInteraction(id: string): Promise<Result<Outcome>> {
  const { data, error, status } = await getSupabase()
    .rpc('accept_interaction', { interaction_id: id })
    .maybeSingle()
  if (error) return { data: null, failure: describe(error, status) }
  return data ? { data: toOutcome(data), failure: null } : unknown()
}

export async function declineInteraction(id: string): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('decline_interaction', { interaction_id: id })
  return error && describe(error, status)
}

/** Withdraws this player's own request. */
export async function cancelInteraction(id: string): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('cancel_interaction', { interaction_id: id })
  return error && describe(error, status)
}

/** Ends it for both players. A game's room closes. */
export async function endInteraction(id: string): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('end_interaction', { interaction_id: id })
  return error && describe(error, status)
}

/**
 * Sends a message from the list. `clientId` is made once per message, so sending it again after
 * a lost reply stores it once.
 */
export async function sendMessage(
  interactionId: string,
  messageId: PredefinedMessageId,
  clientId: string,
): Promise<Result<{ id: string; createdAt: string }>> {
  const { data, error, status } = await getSupabase()
    .rpc('send_interaction_message', {
      interaction_id: interactionId,
      message_id: messageId,
      client_id: clientId,
    })
    .maybeSingle()
  if (error) return { data: null, failure: describe(error, status) }
  return data ? { data: { id: data.id, createdAt: data.created_at }, failure: null } : unknown()
}

/** The most messages in a page. The database allows 50. */
export const PAGE_SIZE = 30

/**
 * A match's messages of one kind, oldest first: the newest page, the page before `before`, or the
 * messages after `after`.
 */
export async function getMessages(
  matchId: string,
  kind: TalkKind,
  { before, after }: { before?: string; after?: string } = {},
): Promise<Result<TalkMessage[]>> {
  const { data, error, status } = await getSupabase().rpc('get_interaction_messages', {
    match_id: matchId,
    kind,
    page_size: PAGE_SIZE,
    ...(before ? { before_id: before } : {}),
    ...(after ? { after_id: after } : {}),
  })
  if (error) return { data: null, failure: describe(error, status) }
  return {
    data: data.map((row) => ({
      id: row.id,
      interactionId: row.interaction_id,
      isMine: row.is_mine,
      messageId: isMessageId(row.message_id) ? row.message_id : null,
      createdAt: row.created_at,
    })),
    failure: null,
  }
}

/** Notes that the player has read the match's messages of this kind, on every device. */
export async function markRead(matchId: string, kind: TalkKind): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('mark_interactions_read', {
    match_id: matchId,
    kind,
  })
  return error && describe(error, status)
}

function toOutcome(row: { status: string; room_id: string | null }): Outcome {
  return {
    status: STATUSES.find((known) => known === row.status) ?? 'pending',
    roomId: row.room_id ?? null,
  }
}

function unknown(): { data: null; failure: Failure } {
  return { data: null, failure: { code: 'unknown', message: translate('failures.unknown') } }
}

/** Until the database has interactions, says so rather than "something went wrong". */
function describe(error: PostgrestError, status: number): Failure {
  if (isMissingFromDatabase(error)) {
    return { code: 'not_ready', message: translate('interactions.notReady') }
  }
  return toFailure(error, status)
}
