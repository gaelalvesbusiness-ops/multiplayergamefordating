import { createContext, use } from 'react'
import type { TalkKind } from '@/lib/messageCatalog'
import type { Interaction, InteractionKind } from '@/services/interactions'

export type InteractionsState =
  | { status: 'loading' }
  /** The player can't see matches, so has no interactions: their discovery status says why. */
  | { status: 'unavailable' }
  | { status: 'failed'; message: string; code: string }
  | { status: 'ready'; interactions: Interaction[] }

/** Something the other player did, worth telling this player about wherever they are. */
export type InteractionEvent =
  'requested' | 'accepted' | 'declined' | 'cancelled' | 'ended' | 'message'

export interface InteractionNoticeItem {
  /** Different for each thing that happened, so the same thing is never told twice. */
  key: string
  event: InteractionEvent
  interaction: Interaction
  username: string
}

export interface Interactions {
  state: InteractionsState
  /** Reads the player's interactions again. */
  refresh: () => Promise<void>
  /**
   * Goes up each time the interactions have been read again, after a live update, a reconnection
   * or a regular check. An open conversation reads its new messages then.
   */
  changes: number
  /** The latest thing worth telling the player, unless they're in a game. */
  notice: InteractionNoticeItem | null
  dismissNotice: () => void
  /** Requests waiting for this player's answer, and interactions with unread messages. */
  attention: number
  /** The conversation the player is looking at, so its messages aren't announced. */
  setViewing: (viewing: { matchId: string; kind: TalkKind } | null) => void
}

export const InteractionsContext = createContext<Interactions | null>(null)

/** The player's interactions. They stay up to date by themselves. */
export function useInteractions(): Interactions {
  const interactions = use(InteractionsContext)
  if (!interactions) throw new Error('useInteractions must be used inside InteractionsProvider')
  return interactions
}

/** A match's interactions of one kind: the open one if there is one, or else the latest. */
export function currentInteraction(
  state: InteractionsState,
  matchId: string,
  kind: InteractionKind,
): Interaction | null {
  if (state.status !== 'ready') return null
  const ofKind = state.interactions
    .filter((found) => found.matchId === matchId && found.kind === kind)
    .sort((one, other) => Date.parse(other.createdAt) - Date.parse(one.createdAt))
  return (
    ofKind.find((found) => found.status === 'pending' || found.status === 'accepted') ??
    ofKind[0] ??
    null
  )
}
