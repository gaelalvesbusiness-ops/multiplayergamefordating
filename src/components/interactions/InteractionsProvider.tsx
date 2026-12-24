import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { useAuth } from '@/hooks/useAuth'
import { useAutoRefresh } from '@/hooks/useAutoRefresh'
import { useDiscovery } from '@/hooks/useDiscovery'
import {
  InteractionsContext,
  type InteractionEvent,
  type InteractionNoticeItem,
  type InteractionsState,
} from '@/hooks/useInteractions'
import type { TalkKind } from '@/lib/messageCatalog'
import { canSeeMatches } from '@/services/discovery'
import { getInteractions, type Interaction } from '@/services/interactions'
import { watchPlayer } from '@/services/live'

/** Live updates closer together than this wait, so a burst of them makes one request. */
const LIVE_UPDATE_GAP = 400

/** Screens where a game is being played, which notices shouldn't interrupt. */
const IN_A_GAME = /^\/(rooms\/|play\/tic-tac-toe)/

/**
 * Holds the player's interactions, and keeps them up to date while they're logged in and can see
 * their matches. It works out what to tell the player by comparing each answer with the one
 * before, so a refresh or a reconnection never repeats a notice.
 */
export function InteractionsProvider({ children }: { children: ReactNode }) {
  const { status, user } = useAuth()
  const userId = status === 'loggedIn' && user ? user.id : null
  const discovery = useDiscovery()
  const { refresh: refreshDiscovery } = discovery
  const { pathname } = useLocation()

  // Only players who can see their matches have interactions to read.
  const available =
    discovery.state.status === 'ready' && canSeeMatches(discovery.state.settings.status)
  const discoveryLoading = discovery.state.status === 'loading'

  // Labelled with its owner, so it's never shown to whoever logs in next.
  const [loaded, setLoaded] = useState<{ userId: string; state: InteractionsState } | null>(null)
  const [changes, setChanges] = useState(0)
  const [notice, setNotice] = useState<{ userId: string; news: News } | null>(null)
  const [connected, setConnected] = useState(false)
  const latestRequest = useRef(0)
  const shownRequest = useRef(0)
  const previous = useRef<{ userId: string; byId: Map<string, Interaction> } | null>(null)
  const viewing = useRef<{ matchId: string; kind: TalkKind } | null>(null)
  const told = useRef(new Set<string>())

  // No longer being able to see matches, such as when an age check runs out, is a change too:
  // whatever follows the interactions, such as an experience that's open, reads again.
  const [wasAvailable, setWasAvailable] = useState(available)
  if (wasAvailable !== available) {
    setWasAvailable(available)
    if (!available) setChanges((count) => count + 1)
  }

  let state: InteractionsState
  if (!userId || discoveryLoading) state = { status: 'loading' }
  else if (!available) state = { status: 'unavailable' }
  else state = loaded?.userId === userId ? loaded.state : { status: 'loading' }

  const refresh = useCallback((): Promise<void> => {
    if (!userId || !available) return Promise.resolve()
    const request = ++latestRequest.current

    return getInteractions().then(({ data, failure }) => {
      // Shown unless a newer answer already is. An older one still on its way when a newer
      // request starts is shown when it comes, rather than waiting for the newer one.
      if (request < shownRequest.current) return
      shownRequest.current = request
      // The player can no longer see matches: what's showing is out of date. Discovery's status
      // is read again, which says why, and whatever follows the interactions reads again too.
      if (failure?.code === 'discovery_unavailable') {
        setLoaded({
          userId,
          state: { status: 'failed', message: failure.message, code: failure.code },
        })
        setChanges((count) => count + 1)
        void refreshDiscovery()
        return
      }
      if (failure) {
        setLoaded((current) =>
          // Anything already showing is better than an error.
          current?.userId === userId && current.state.status === 'ready'
            ? current
            : {
                userId,
                state: { status: 'failed', message: failure.message, code: failure.code },
              },
        )
        return
      }

      const before = previous.current?.userId === userId ? previous.current.byId : null
      previous.current = { userId, byId: new Map(data.map((found) => [found.id, found])) }
      setLoaded({ userId, state: { status: 'ready', interactions: data } })
      setChanges((count) => count + 1)

      // The first answer is how things stand, not news.
      if (!before) {
        setNotice(null)
        return
      }
      const news = findNews(before, data, viewing.current)
      if (!news || told.current.has(news.key)) return
      told.current.add(news.key)
      setNotice({ userId, news })
    })
  }, [userId, available, refreshDiscovery])

  // Live updates can come in bursts, such as several messages in a row.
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
    if (!userId || !available) return

    void refresh()
    // Live updates already working means that request went with them on: nothing to catch up on.
    let joining = true
    const stopWatching = watchPlayer(
      userId,
      {
        onChange: refreshSoon,
        onConnection: (isConnected) => {
          setConnected(isConnected)
          // Catch up on anything missed while disconnected, messages included.
          if (isConnected && !joining) refreshSoon()
        },
      },
      'interactions',
    )
    joining = false

    return () => {
      stopWatching()
      setConnected(false)
      if (waiting.current) clearTimeout(waiting.current)
      waiting.current = null
    }
  }, [userId, available, refresh, refreshSoon])

  // Whoever logs in next starts afresh.
  useEffect(() => {
    if (userId) return
    previous.current = null
    told.current.clear()
  }, [userId])

  const refreshIfAvailable = useCallback(
    () => (available ? refresh() : Promise.resolve()),
    [available, refresh],
  )
  useAutoRefresh(refreshIfAvailable, connected)

  const dismissNotice = useCallback(() => setNotice(null), [])

  const setViewing = useCallback((next: { matchId: string; kind: TalkKind } | null) => {
    viewing.current = next
  }, [])

  const mine = state.status === 'ready' ? state.interactions : []
  const attention = mine.filter(
    (found) =>
      (found.status === 'pending' && !found.isMine) ||
      (found.unreadCount > 0 && found.status !== 'pending'),
  ).length

  // Not during a game: the player finds out once they've left it. Names come from the matches,
  // which are only ever this player's.
  const inAGame = IN_A_GAME.test(pathname)
  const news = notice?.userId === userId && !inAGame ? notice.news : null
  const username =
    news && discovery.matches.status === 'ready'
      ? discovery.matches.matches.find((found) => found.id === news.interaction.matchId)?.player
          .username
      : undefined
  const shownNotice = news && username ? { ...news, username } : null

  return (
    <InteractionsContext
      value={{
        state,
        refresh,
        changes,
        notice: shownNotice,
        dismissNotice,
        attention,
        setViewing,
      }}
    >
      {children}
    </InteractionsContext>
  )
}

type News = Omit<InteractionNoticeItem, 'username'>

/** The newest thing the other player did since `before`, if any. */
function findNews(
  before: Map<string, Interaction>,
  now: Interaction[],
  viewing: { matchId: string; kind: TalkKind } | null,
): News | null {
  let latest: { event: InteractionEvent; interaction: Interaction; at: number } | null = null
  const note = (event: InteractionEvent, interaction: Interaction, at: string | null) => {
    const time = Date.parse(at ?? interaction.createdAt)
    if (!latest || time >= latest.at) latest = { event, interaction, at: time }
  }

  for (const found of now) {
    const was = before.get(found.id)
    if (!was) {
      if (found.status === 'pending' && !found.isMine) note('requested', found, found.createdAt)
      continue
    }
    if (was.status === 'pending' && found.status === 'accepted' && found.isMine) {
      note('accepted', found, found.acceptedAt)
    } else if (was.status === 'pending' && found.status === 'declined' && found.isMine) {
      note('declined', found, found.closedAt)
    } else if (was.status === 'pending' && found.status === 'cancelled' && !found.isMine) {
      if (!found.closedByMe) note('cancelled', found, found.closedAt)
    } else if (was.status === 'accepted' && found.status === 'ended' && !found.closedByMe) {
      note('ended', found, found.closedAt)
    }
    const looking =
      viewing &&
      viewing.matchId === found.matchId &&
      viewing.kind === found.kind &&
      !document.hidden
    if (found.unreadCount > was.unreadCount && !looking) {
      note('message', found, found.lastMessageAt)
    }
  }

  if (!latest) return null
  const { event, interaction, at } = latest as {
    event: InteractionEvent
    interaction: Interaction
    at: number
  }
  return { key: `${interaction.id}:${event}:${at}`, event, interaction }
}
