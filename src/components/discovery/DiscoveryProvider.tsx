import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useAutoRefresh } from '@/hooks/useAutoRefresh'
import { DiscoveryContext, type DiscoveryState, type MatchesState } from '@/hooks/useDiscovery'
import {
  canSeeMatches,
  getDiscoverySettings,
  getMatches,
  markMatchSeen,
  updateDiscoverySettings,
  type DiscoveryChanges,
} from '@/services/discovery'
import { watchPlayer } from '@/services/live'

/** Live updates closer together than this wait, so a burst of them makes one request. */
const LIVE_UPDATE_GAP = 2_000

/** Nothing announced or seen yet. */
const NOTHING_NOTED: { announced: string[]; seen: string[] } = { announced: [], seen: [] }

interface Loaded {
  userId: string
  state: DiscoveryState
  matches: MatchesState
}

/**
 * Holds the player's discovery settings and matches, and keeps them up to date while they're
 * logged in. Every screen can see them, so a new match can be announced anywhere.
 */
export function DiscoveryProvider({ children }: { children: ReactNode }) {
  const { status, user } = useAuth()
  const userId = status === 'loggedIn' && user ? user.id : null

  // Labelled with its owner, so it's never shown to whoever logs in next.
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  // Matches already announced, and already seen, here. The database hears about each seen one,
  // but its answer comes with the next refresh: these keep the screen right until then.
  const [noted, setNoted] = useState<{
    userId: string
    announced: string[]
    seen: string[]
  } | null>(null)
  const [connected, setConnected] = useState(false)
  const latestRequest = useRef(0)
  const shownRequest = useRef(0)

  const state: DiscoveryState = loaded?.userId === userId ? loaded.state : { status: 'loading' }
  const matches: MatchesState = loaded?.userId === userId ? loaded.matches : { status: 'loading' }

  const refresh = useCallback((): Promise<void> => {
    if (!userId) return Promise.resolve()
    const request = ++latestRequest.current
    // Shown unless a newer answer already is. An older one still on its way when a newer request
    // starts is shown when it comes, rather than waiting for the newer one.
    const outdated = () => request < shownRequest.current

    return getDiscoverySettings().then(async (settings) => {
      if (outdated()) return
      shownRequest.current = request

      if (settings.failure) {
        const { failure } = settings
        setLoaded((current) =>
          // Anything already showing is better than an error.
          current?.userId === userId && current.state.status === 'ready'
            ? current
            : { userId, state: { status: 'failed', failure }, matches: { status: 'unavailable' } },
        )
        return
      }

      // The settings show straight away, so screens that only need them don't wait for the
      // matches. Matches already showing stay until the new ones come.
      const canSee = canSeeMatches(settings.data.status)
      setLoaded((current) => {
        const shown = current?.userId === userId ? current.matches : null
        return {
          userId,
          state: { status: 'ready', settings: settings.data },
          matches: !canSee
            ? { status: 'unavailable' }
            : shown && shown.status !== 'unavailable'
              ? shown
              : { status: 'loading' },
        }
      })
      if (!canSee) return

      const found = await getMatches()
      if (outdated()) return
      const next: MatchesState = found.failure
        ? { status: 'failed', message: found.failure.message }
        : { status: 'ready', matches: found.data }

      setLoaded((current) =>
        current?.userId === userId
          ? {
              ...current,
              // Matches already showing are better than an error.
              matches:
                next.status === 'failed' && current.matches.status === 'ready'
                  ? current.matches
                  : next,
            }
          : current,
      )
    })
  }, [userId])

  // Live updates can come in bursts, such as a match partner changing their settings quickly.
  const waiting = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastLiveRefresh = useRef(0)
  const refreshSoon = useCallback(() => {
    if (waiting.current) return
    const wait = Math.max(0, lastLiveRefresh.current + LIVE_UPDATE_GAP - Date.now())
    waiting.current = setTimeout(() => {
      waiting.current = null
      lastLiveRefresh.current = Date.now()
      void refresh()
    }, wait)
  }, [refresh])

  useEffect(() => {
    if (!userId) return

    void refresh()
    // Live updates already working means that request went with them on: nothing to catch up on.
    let joining = true
    const stopWatching = watchPlayer(
      userId,
      {
        onChange: refreshSoon,
        onConnection: (isConnected) => {
          setConnected(isConnected)
          // Catch up on anything missed while disconnected.
          if (isConnected && !joining) refreshSoon()
        },
      },
      'matches',
    )
    joining = false

    return () => {
      stopWatching()
      setConnected(false)
      if (waiting.current) clearTimeout(waiting.current)
      waiting.current = null
    }
  }, [userId, refresh, refreshSoon])

  // Until the database has discovery, there's nothing to keep checking.
  const notReady = state.status === 'failed' && state.failure.code === 'not_ready'
  const refreshIfReady = useCallback(
    () => (notReady ? Promise.resolve() : refresh()),
    [notReady, refresh],
  )
  useAutoRefresh(refreshIfReady, connected, 'browse')

  const save = useCallback(
    async (changes: DiscoveryChanges) => {
      if (!userId) return null
      const { data, failure } = await updateDiscoverySettings(changes)
      if (failure) return failure
      setLoaded((current) =>
        current?.userId === userId
          ? { ...current, state: { status: 'ready', settings: data } }
          : current,
      )
      // The status may have changed, and with it whether there are matches to show.
      void refresh()
      return null
    },
    [userId, refresh],
  )

  const mine = noted?.userId === userId ? noted : NOTHING_NOTED
  const unseen = matches.status === 'ready' ? matches.matches.filter((match) => match.isNew) : []
  const toAnnounce = unseen.filter((match) => !mine.announced.includes(match.id))
  const newMatch = toAnnounce[0] ?? null

  const note = useCallback(
    (announced: string[], seen: string[]) => {
      if (!userId) return
      setNoted((current) => {
        const before = current?.userId === userId ? current : NOTHING_NOTED
        return {
          userId,
          announced: [...before.announced, ...announced],
          seen: [...before.seen, ...seen],
        }
      })
      for (const id of seen) void markMatchSeen(id)
    },
    [userId],
  )

  const markSeen = useCallback((ids: string[]) => note(ids, ids), [note])

  const forgetMatch = useCallback(
    (matchId: string) => {
      setLoaded((current) =>
        current?.userId === userId && current.matches.status === 'ready'
          ? {
              ...current,
              matches: {
                status: 'ready',
                matches: current.matches.matches.filter((match) => match.id !== matchId),
              },
            }
          : current,
      )
    },
    [userId],
  )

  return (
    <DiscoveryContext
      value={{
        state,
        matches,
        refresh,
        save,
        newMatch,
        otherNewMatches: Math.max(0, toAnnounce.length - 1),
        newMatchCount: unseen.filter((match) => !mine.seen.includes(match.id)).length,
        dismissNewMatch: () => {
          if (!newMatch) return
          // The others are still new on the matches screen, but aren't announced one by one.
          note(
            unseen.map((match) => match.id),
            [newMatch.id],
          )
        },
        markSeen,
        forgetMatch,
      }}
    >
      {children}
    </DiscoveryContext>
  )
}
