import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '@/hooks/useAuth'
import { useAutoRefresh } from '@/hooks/useAutoRefresh'
import { GamesContext, type GamesState } from '@/hooks/useGames'
import { paths, roomPath } from '@/routes/paths'
import type { Failure } from '@/services/failures'
import { getInvitations } from '@/services/invitations'
import { watchPlayer } from '@/services/live'
import { getRooms } from '@/services/rooms'

/** Holds the player's invitations and rooms, and keeps them up to date while they're logged in. */
export function GamesProvider({ children }: { children: ReactNode }) {
  const { status, user } = useAuth()
  const userId = status === 'loggedIn' && user ? user.id : null
  const navigate = useNavigate()

  // Labelled with its owner, so it's never shown to whoever logs in next.
  const [loaded, setLoaded] = useState<{ userId: string; state: GamesState } | null>(null)
  const [newRoomId, setNewRoomId] = useState<string | null>(null)
  const [connected, setConnected] = useState(false)
  const knownRooms = useRef<{ userId: string; ids: string[] } | null>(null)
  const latestRequest = useRef(0)
  const shownRequest = useRef(0)

  const state: GamesState =
    loaded && loaded.userId === userId ? loaded.state : { status: 'loading' }

  const refresh = useCallback((): Promise<void> => {
    if (!userId) return Promise.resolve()

    const showFailure = ({ message }: Failure) => {
      setLoaded((current) =>
        // Anything already showing is better than an error.
        current?.userId === userId && current.state.status === 'ready'
          ? current
          : { userId, state: { status: 'failed', message } },
      )
    }

    const request = ++latestRequest.current
    return Promise.all([getInvitations(), getRooms()]).then(([invitations, rooms]) => {
      // Shown unless a newer answer already is. An older one still on its way when a newer
      // request starts is shown when it comes, rather than waiting for the newer one.
      if (request < shownRequest.current) return
      shownRequest.current = request

      if (invitations.failure) return showFailure(invitations.failure)
      if (rooms.failure) return showFailure(rooms.failure)

      const known = knownRooms.current
      const isNew = (id: string) => known?.userId === userId && !known.ids.includes(id)
      // A room from a game interaction is announced with the interaction (InteractionNotice).
      const newRoom = rooms.data.find(
        (room) =>
          room.status === 'active' &&
          room.playerOneId === userId &&
          room.invitationId !== null &&
          isNew(room.id),
      )
      knownRooms.current = { userId, ids: rooms.data.map((room) => room.id) }

      setLoaded({
        userId,
        state: {
          status: 'ready',
          invitations: invitations.data,
          rooms: rooms.data,
          updatedAt: Date.now(),
        },
      })

      // A friend has accepted. Go straight there if the player is waiting for that.
      // Otherwise RoomNotice lets them know, so it doesn't interrupt anything.
      if (newRoom && window.location.pathname === paths.invitations) {
        void navigate(roomPath(newRoom.id))
      } else if (newRoom) {
        setNewRoomId(newRoom.id)
      }
    })
  }, [userId, navigate])

  useEffect(() => {
    if (!userId) return

    void refresh()
    // Live updates already working means that request went with them on: nothing to catch up on.
    let joining = true
    const stopWatching = watchPlayer(userId, {
      onChange: () => void refresh(),
      onConnection: (isConnected) => {
        setConnected(isConnected)
        // Catch up on anything missed while disconnected.
        if (isConnected && !joining) void refresh()
      },
    })
    joining = false

    return () => {
      stopWatching()
      setConnected(false)
    }
  }, [userId, refresh])

  useAutoRefresh(refresh, connected)

  const newRoom =
    state.status === 'ready'
      ? state.rooms.find((room) => room.id === newRoomId && room.status === 'active')
      : undefined

  return (
    <GamesContext
      value={{
        state,
        refresh,
        connected,
        newRoom: newRoom ?? null,
        dismissNewRoom: () => setNewRoomId(null),
      }}
    >
      {children}
    </GamesContext>
  )
}
