import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { getFriends, type Friend } from '@/services/friends'
import { watchPlayer } from '@/services/live'
import { useAuth } from './useAuth'
import { useGames } from './useGames'

export type FriendsState =
  | { status: 'loading' }
  | { status: 'failed'; message: string }
  /** The database doesn't keep friends yet (before add_friends.sql). */
  | { status: 'unavailable' }
  | { status: 'ready'; friends: Friend[] }

interface Loaded {
  userId: string
  state: FriendsState
}

// One copy for every screen, labelled with its owner, so coming back to Friends shows the list at
// once while it's read again, and it's never shown to whoever logs in next.
let loaded: Loaded | null = null
let latestRequest = 0
let shownRequest = 0
const listeners = new Set<() => void>()

function publish(next: Loaded) {
  loaded = next
  for (const listener of listeners) listener()
}

async function load(userId: string) {
  const request = ++latestRequest
  const { data, failure } = await getFriends()
  // Shown unless a newer answer already is.
  if (request < shownRequest) return
  shownRequest = request

  let state: FriendsState
  if (!failure)
    state = data === null ? { status: 'unavailable' } : { status: 'ready', friends: data }
  // Anything already showing is better than an error.
  else if (loaded?.userId === userId && loaded.state.status === 'ready') state = loaded.state
  else state = { status: 'failed', message: failure.message }
  publish({ userId, state })
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/**
 * The player's friends: everyone they've played with through an invitation link. They're read
 * again when the database says they've changed, on any device, and whenever the player's
 * invitations and rooms are, so a room that opens or closes shows at once.
 */
export function useFriends(): {
  state: FriendsState
  refresh: () => Promise<void>
  /** Takes a friend off the list at once, before the database is asked again. */
  forget: (friendId: string) => void
} {
  const { status, user } = useAuth()
  const userId = status === 'loggedIn' && user ? user.id : null
  const { state: games } = useGames()
  // Changes with each new reading of the invitations and rooms: after a live update, a
  // reconnection, or the regular check.
  const gamesReadAt = games.status === 'ready' ? games.updatedAt : 0
  const current = useSyncExternalStore(subscribe, () => loaded)

  const refresh = useCallback(() => (userId ? load(userId) : Promise.resolve()), [userId])

  useEffect(() => {
    void refresh()
  }, [refresh, gamesReadAt])

  useEffect(() => {
    if (!userId) return
    return watchPlayer(
      userId,
      { onChange: () => void refresh(), onConnection: () => {} },
      'friends',
    )
  }, [userId, refresh])

  const forget = useCallback(
    (friendId: string) => {
      if (!userId || loaded?.userId !== userId || loaded.state.status !== 'ready') return
      // Answers already on their way may still list them: they're left unshown. The next request
      // is shown.
      shownRequest = latestRequest + 1
      publish({
        userId,
        state: {
          status: 'ready',
          friends: loaded.state.friends.filter((friend) => friend.id !== friendId),
        },
      })
    },
    [userId],
  )

  return {
    state: current && current.userId === userId ? current.state : { status: 'loading' },
    refresh,
    forget,
  }
}
