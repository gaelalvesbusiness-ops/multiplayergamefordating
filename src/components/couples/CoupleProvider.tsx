import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useAutoRefresh } from '@/hooks/useAutoRefresh'
import { CoupleContext, waitsForMe, type CoupleState } from '@/hooks/useCouple'
import { useFeatures } from '@/hooks/useFeatures'
import { createLiveRead, type LiveRead } from '@/lib/liveRefresh'
import { getMyCouples } from '@/services/couples'
import { watchPlayer } from '@/services/live'

/** Live updates that keep coming are read at most this often: see src/lib/liveRefresh.ts. */
const LIVE_UPDATE_GAP = 300

/**
 * Holds the player's Modo Casal, their partner and invitations, and keeps it up to date while
 * they're logged in and it's on: through live updates, which come with every invitation, answer,
 * confirmation and card, and regular checks, which also catch up after a reconnection, coming
 * back to the app, or coming back online.
 */
export function CoupleProvider({ children }: { children: ReactNode }) {
  const { status, user } = useAuth()
  const userId = status === 'loggedIn' && user ? user.id : null
  const { features } = useFeatures()
  const on = features?.couplesMode === true

  // Labelled with their owner, so they're never shown to whoever logs in next.
  const [loaded, setLoaded] = useState<{ userId: string; state: CoupleState } | null>(null)
  const [changes, setChanges] = useState(0)
  const [connected, setConnected] = useState(false)
  const latestRequest = useRef(0)
  const shownRequest = useRef(0)
  const liveRead = useRef<LiveRead | null>(null)

  let state: CoupleState
  if (!userId || !features) state = { status: 'loading' }
  else if (!on) state = { status: 'off' }
  else state = loaded?.userId === userId ? loaded.state : { status: 'loading' }

  const refresh = useCallback((): Promise<void> => {
    if (!userId || !on) return Promise.resolve()
    const request = ++latestRequest.current
    const owner = userId
    const reading = getMyCouples().then(({ data, failure }) => {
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
        state: data === null ? { status: 'off' } : { status: 'ready', couples: data },
      })
      setChanges((count) => count + 1)
    })
    // It covers the live updates already in: see src/lib/liveRefresh.ts.
    liveRead.current?.started(reading)
    return reading
  }, [userId, on])

  // Live updates come in bursts: accepting a link changes the couple, its members and a friend.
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
      'couple',
    )
    joining = false

    return () => {
      stopWatching()
      setConnected(false)
      live.stop()
      if (liveRead.current === live) liveRead.current = null
    }
  }, [userId, on, refresh])

  useAutoRefresh(refresh, connected, 'browse')

  const couples = state.status === 'ready' ? state.couples : []
  const attention = couples.filter(waitsForMe).length

  return (
    <CoupleContext value={{ state, refresh, changes, attention, connected }}>
      {children}
    </CoupleContext>
  )
}
