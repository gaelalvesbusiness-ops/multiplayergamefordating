import { useCallback, useEffect, useRef, useState } from 'react'
import { getCardGame, type CardGame } from '@/services/cardGame'
import { enterRoom, type FriendPresence } from '@/services/live'
import { useAutoRefresh } from './useAutoRefresh'
import { useOnline } from './useOnline'

type CardGameState =
  | { status: 'loading' }
  | { status: 'failed'; message: string }
  /** The game is null if there hasn't been one in this room yet. */
  | { status: 'ready'; game: CardGame | null }

/**
 * Enters a room, and keeps up with its game and whether the other player is there.
 *
 * The database is the only copy of the game that counts. Live updates just say
 * that it has changed, and then it's read again, so both players always end up
 * with the same one. Leaves the room on unmount.
 */
export function useCardGame(roomId: string, userId: string) {
  const [state, setState] = useState<CardGameState>({ status: 'loading' })
  const [presence, setPresence] = useState<FriendPresence>('connecting')
  const [lastReadFailed, setLastReadFailed] = useState(false)
  const isOnline = useOnline()
  const requests = useRef({ sent: 0, answered: 0 })

  const refresh = useCallback((): Promise<void> => {
    const request = ++requests.current.sent

    return getCardGame(roomId).then(({ data, failure }) => {
      // A newer request has been answered already, so this is out of date.
      if (request < requests.current.answered) return
      requests.current.answered = request

      setLastReadFailed(failure !== null)
      if (!failure) {
        setState({ status: 'ready', game: data })
      } else {
        // Anything already showing is better than an error.
        setState((current) =>
          current.status === 'ready' ? current : { status: 'failed', message: failure.message },
        )
      }
    })
  }, [roomId])

  useEffect(() => {
    void refresh()
    return enterRoom(roomId, userId, {
      onFriend: setPresence,
      onGameChange: () => void refresh(),
    })
  }, [roomId, userId, refresh])

  const isLive = presence === 'here' || presence === 'away'
  useAutoRefresh(refresh, isLive && !lastReadFailed)

  return {
    state,
    presence,
    /** False if what's showing might be out of date. */
    isConnected: isOnline && !lastReadFailed && presence !== 'unavailable',
    /** Reads the game again. */
    refresh,
  }
}
