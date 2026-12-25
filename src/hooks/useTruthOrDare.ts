import { createContext, use } from 'react'
import type { TruthOrDareGame } from '@/services/truthOrDare'

export type TruthOrDareState =
  | { status: 'loading' }
  /** The game is switched off, the player can't use it, or the database doesn't have it yet. */
  | { status: 'off' }
  | { status: 'failed'; message: string }
  | { status: 'ready'; games: TruthOrDareGame[] }

export interface TruthOrDareHub {
  state: TruthOrDareState
  /** Reads the games again now. */
  refresh: () => Promise<void>
  /**
   * After the player's own change: reads the games again once, together with the change's own
   * live update (see src/lib/liveRefresh.ts). Resolves once they've been read.
   */
  refreshAfterChange: () => Promise<void>
  /**
   * Goes up each time the games have been read again: after a live update, a reconnection or a
   * regular check. An open game reads its turns again when it has changed: see gameVersion.
   */
  changes: number
  /**
   * Calls `listener` each time a reading of the games starts, before its answer is in; returns
   * how to stop. What doesn't depend on the games' answer (a game's photos and its photo
   * agreement) reads again then, at the same time as the games rather than after them, so a photo
   * reaches the other screen one request sooner. As many reads as with `changes`: one for each
   * reading of the games.
   */
  onReading: (listener: () => void) => () => void
  /** How many games are waiting for this player: see waitsForMe. */
  attention: number
  /** Whether live updates are working. */
  connected: boolean
}

export const TruthOrDareContext = createContext<TruthOrDareHub | null>(null)

/** The player's Verdade ou Desafio games. Needs TruthOrDareProvider (in AppLayout). */
export function useTruthOrDare(): TruthOrDareHub {
  const hub = use(TruthOrDareContext)
  if (!hub) throw new Error('useTruthOrDare needs a TruthOrDareProvider')
  return hub
}

/**
 * Changes whenever anything about a game does, its turns included: every change to a game or one
 * of its turns also sets its last activity (the game's updated_at, in add_truth_or_dare.sql and
 * add_couples_mode.sql), and the whole of its row is compared besides. What a game shows beside its
 * row (its turns, the couples challenge) is read again when this changes, not on every reading of
 * the games.
 */
export function gameVersion(game: TruthOrDareGame): string {
  return JSON.stringify(game)
}

/** One of the player's games, once they're loaded. */
export function findTruthOrDare(
  state: TruthOrDareState,
  gameId: string,
): TruthOrDareGame | undefined {
  return state.status === 'ready' ? state.games.find(({ id }) => id === gameId) : undefined
}

/**
 * What a game is waiting for this player to do, if anything: answer an invitation, choose a
 * level, answer a request to change it, spin, choose for the other player, or play their prompt.
 */
export type WaitingFor = 'invitation' | 'level' | 'raise' | 'spin' | 'choose' | 'prompt'

export function waitsForMe(game: TruthOrDareGame): WaitingFor | null {
  if (game.status === 'invited') return game.invitedByMe ? null : 'invitation'
  if (game.status === 'setup') return game.myLevel === null ? 'level' : null
  if (game.status !== 'active') return null
  if (game.proposedLevel !== null && !game.proposedByMe) return 'raise'
  if (game.myTurn && game.turnStatus === null) return 'spin'
  if (!game.myTurn && game.turnStatus === 'choosing') return 'choose'
  if (game.myTurn && game.turnStatus === 'open') return 'prompt'
  return null
}
