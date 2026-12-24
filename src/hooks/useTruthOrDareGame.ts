import { useCallback, useEffect, useRef, useState } from 'react'
import { findTruthOrDare, gameVersion, useTruthOrDare } from '@/hooks/useTruthOrDare'
import {
  getTruthOrDareTurns,
  type TruthOrDareGame,
  type TruthOrDareTurn,
} from '@/services/truthOrDare'

export type TurnsState =
  | { status: 'loading' }
  | { status: 'failed'; message: string; code: string }
  | { status: 'ready'; turns: TruthOrDareTurn[] }

/**
 * One game the player is in, and every turn spun in it. The turns are read again whenever the game
 * has changed when the games are read (after a live update: a spin, a choice or a turn ending on
 * either device), and after a failed reading, at the next reading of the games.
 */
export function useTruthOrDareGame(gameId: string): {
  game: TruthOrDareGame | undefined
  /** Whether the player's games are still being read for the first time. */
  loadingGame: boolean
  turns: TurnsState
  reload: () => Promise<void>
} {
  const hub = useTruthOrDare()
  const { changes } = hub
  const game = findTruthOrDare(hub.state, gameId)
  const [loaded, setLoaded] = useState<{ gameId: string; state: TurnsState } | null>(null)
  const latestRequest = useRef(0)

  const reload = useCallback(async () => {
    const request = ++latestRequest.current
    const { data, failure } = await getTruthOrDareTurns(gameId)
    if (request !== latestRequest.current) return
    setLoaded((current) => {
      if (!failure) return { gameId, state: { status: 'ready', turns: data } }
      // Anything already showing is better than an error.
      if (current?.gameId === gameId && current.state.status === 'ready') return current
      return { gameId, state: { status: 'failed', message: failure.message, code: failure.code } }
    })
  }, [gameId])

  // Only once there's something to read: from the first spin. Each change to a turn also changes
  // its game (gameVersion), so a reading of the games that finds it unchanged needs no turns.
  const started = game !== undefined && game.startedAt !== null
  const version = game ? gameVersion(game) : null
  const state = loaded?.gameId === gameId ? loaded.state : null
  const retry = state?.status === 'failed' ? changes : 0
  useEffect(() => {
    if (!started) return
    void reload()
  }, [started, reload, version, retry])

  const turns: TurnsState = !started
    ? { status: 'ready', turns: [] }
    : (state ?? { status: 'loading' })

  return { game, loadingGame: hub.state.status === 'loading', turns, reload }
}
