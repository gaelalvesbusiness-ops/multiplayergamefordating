import { createContext, use } from 'react'
import type { Invitation } from '@/services/invitations'
import type { Room } from '@/services/rooms'

export type GamesState =
  | { status: 'loading' }
  | { status: 'failed'; message: string }
  | {
      status: 'ready'
      invitations: Invitation[]
      rooms: Room[]
      /** When this was last read, in milliseconds. */
      updatedAt: number
    }

export interface Games {
  state: GamesState
  /** Reads the player's invitations and rooms again. */
  refresh: () => Promise<void>
  /**
   * Whether the player's live connection to the server is open. This is how the app knows
   * they're online; it isn't stored anywhere.
   */
  connected: boolean
  /** A room that has just opened because a friend accepted an invitation. */
  newRoom: Room | null
  dismissNewRoom: () => void
}

export const GamesContext = createContext<Games | null>(null)

/** The player's invitations and rooms. They stay up to date by themselves. */
export function useGames(): Games {
  const games = use(GamesContext)
  if (!games) throw new Error('useGames must be used inside GamesProvider')
  return games
}
