import { useCallback, useEffect, useRef, useState } from 'react'
import { enterRoom, type FriendPresence } from '@/services/live'
import { getTicTacToeGame, type TicTacToeGame } from '@/services/ticTacToe'
import { useAutoRefresh } from './useAutoRefresh'
import { useOnline } from './useOnline'

type TicTacToeState =
  | { status: 'loading' }
  | { status: 'failed'; message: string }
  /** The game is null if the room has none. */
  | { status: 'ready'; game: TicTacToeGame | null }

/**
 * Enters a Tic-tac-toe room, and keeps up with its game and whether the other player is there,
 * as useCardGame does for cards: the database's copy is the only one that counts. Live updates
 * say it has changed, and it's read again; regular checks cover anything they miss, and take
 * over while they can't connect. Leaves the room on unmount. A closed room is only read: there's
 * nobody to meet in it, and nothing more will change.
 */
export function useTicTacToeGame(roomId: string, userId: string, isOpen = true) {
  const [state, setState] = useState<TicTacToeState>({ status: 'loading' })
  const [presence, setPresence] = useState<FriendPresence>('connecting')
  const [lastReadFailed, setLastReadFailed] = useState(false)
  const isOnline = useOnline()
  const requests = useRef({ sent: 0, answered: 0 })

  const refresh = useCallback((): Promise<void> => {
    const request = ++requests.current.sent

    return getTicTacToeGame(roomId).then(({ data, failure }) => {
      // A newer request has been answered already, so this is out of date.
      if (request < requests.current.answered) return
      requests.current.answered = request

      setLastReadFailed(failure !== null)
      if (!failure) {
        setState({ status: 'ready', game: data })
      } else {
        setState((current) =>
          current.status === 'ready' ? current : { status: 'failed', message: failure.message },
        )
      }
    })
  }, [roomId])

  useEffect(() => {
    void refresh()
    if (!isOpen) return
    return enterRoom(roomId, userId, {
      onFriend: setPresence,
      onGameChange: () => void refresh(),
    })
  }, [roomId, userId, refresh, isOpen])

  const isLive = presence === 'here' || presence === 'away'
  useAutoRefresh(refresh, !isOpen || (isLive && !lastReadFailed))

  return {
    state,
    presence,
    /** False if what's showing might be out of date. */
    isConnected: isOnline && !lastReadFailed && (!isOpen || presence !== 'unavailable'),
    refresh,
  }
}
