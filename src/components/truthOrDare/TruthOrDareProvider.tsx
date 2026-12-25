import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useAutoRefresh } from '@/hooks/useAutoRefresh'
import { useFeatures } from '@/hooks/useFeatures'
import { TruthOrDareContext, waitsForMe, type TruthOrDareState } from '@/hooks/useTruthOrDare'
import { createLiveRead, type LiveRead } from '@/lib/liveRefresh'
import { watchPlayer } from '@/services/live'
import { getMyTruthOrDareGames } from '@/services/truthOrDare'

/** Live updates that keep coming are read at most this often: see src/lib/liveRefresh.ts. */
const LIVE_UPDATE_GAP = 300

/**
 * Holds the player's Verdade ou Desafio games, and keeps them up to date while they're logged in
 * and the game is on: through live updates, which come with every invitation, level, spin and
 * turn, and regular checks, which also catch up after a reconnection, coming back to the app, or
 * coming back online.
 */
export function TruthOrDareProvider({ children }: { children: ReactNode }) {
  const { status, user } = useAuth()
  const userId = status === 'loggedIn' && user ? user.id : null
  const { features } = useFeatures()
  const on = features?.truthOrDare === true

  // Labelled with their owner, so they're never shown to whoever logs in next.
  const [loaded, setLoaded] = useState<{ userId: string; state: TruthOrDareState } | null>(null)
  const [changes, setChanges] = useState(0)
  const [connected, setConnected] = useState(false)
  const latestRequest = useRef(0)
  const shownRequest = useRef(0)
  const liveRead = useRef<LiveRead | null>(null)
  const readingListeners = useRef(new Set<() => void>())

  let state: TruthOrDareState
  if (!userId || !features) state = { status: 'loading' }
  else if (!on) state = { status: 'off' }
  else state = loaded?.userId === userId ? loaded.state : { status: 'loading' }

  const refresh = useCallback((): Promise<void> => {
    if (!userId || !on) return Promise.resolve()
    const request = ++latestRequest.current
    const owner = userId
    const reading = getMyTruthOrDareGames().then(({ data, failure }) => {
      // Shown unless a newer answer already is.
      if (request < shownRequest.current) return
      shownRequest.current = request
      if (failure) {
        setLoaded((current) =>
          // Anything already showing is better than an error.
          current?.userId === owner && current.state.status === 'ready'
            ? current
            : { userId: owner, state: { status: 'failed', message: failure.message } },
        )
        return
      }
      setLoaded({
        userId: owner,
        state: data === null ? { status: 'off' } : { status: 'ready', games: data },
      })
      setChanges((count) => count + 1)
    })
    // It covers the live updates already in: see src/lib/liveRefresh.ts.
    liveRead.current?.started(reading)
    // The photos read alongside, not after: see onReading in useTruthOrDare.ts.
    for (const listener of [...readingListeners.current]) listener()
    return reading
  }, [userId, on])

  // Live updates come in bursts: a spin changes the game and adds a turn.
  useEffect(() => {
    if (!userId || !on) return
    const live = createLiveRead(refresh, { gap: LIVE_UPDATE_GAP })
    liveRead.current = live
    void refresh()
    let joining = true
    const stopWatching = watchPlayer(
      userId,
      {
        onChange: live.live,
        onConnection: (isConnected) => {
          setConnected(isConnected)
          live.connection(isConnected)
          // Catch up on anything missed while disconnected.
          if (isConnected && !joining) live.live()
        },
      },
      'truth_or_dare',
    )
    joining = false

    return () => {
      stopWatching()
      setConnected(false)
      live.stop()
      if (liveRead.current === live) liveRead.current = null
    }
  }, [userId, on, refresh])

  // After the player's own change: one read, with the change's own live update.
  const refreshAfterChange = useCallback(
    (): Promise<void> => liveRead.current?.afterChange() ?? refresh(),
    [refresh],
  )

  useAutoRefresh(refresh, connected, 'browse')

  const onReading = useCallback((listener: () => void) => {
    readingListeners.current.add(listener)
    return () => {
      readingListeners.current.delete(listener)
    }
  }, [])

  // The database marks invitations that ran out each time it lists them.
  const games = state.status === 'ready' ? state.games : []
  const attention = games.filter((game) => waitsForMe(game) !== null).length

  return (
    <TruthOrDareContext
      value={{ state, refresh, refreshAfterChange, changes, onReading, attention, connected }}
    >
      {children}
    </TruthOrDareContext>
  )
}
