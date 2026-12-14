import { createContext, use } from 'react'
import type { DiscoveryChanges, DiscoverySettings, Match } from '@/services/discovery'
import type { Failure } from '@/services/failures'

export type DiscoveryState =
  | { status: 'loading' }
  | { status: 'failed'; failure: Failure }
  | { status: 'ready'; settings: DiscoverySettings }

export type MatchesState =
  | { status: 'loading' }
  /** The player can't see matches: their discovery status says why. */
  | { status: 'unavailable' }
  | { status: 'failed'; message: string }
  | { status: 'ready'; matches: Match[] }

export interface Discovery {
  state: DiscoveryState
  matches: MatchesState
  /** Reads the player's discovery settings and matches again. */
  refresh: () => Promise<void>
  /** Saves settings, and shows what the database says they are now. */
  save: (changes: DiscoveryChanges) => Promise<Failure | null>
  /** The newest match the player hasn't been told about. */
  newMatch: Match | null
  /** How many other new matches there are besides it. */
  otherNewMatches: number
  /** How many matches the player hasn't seen yet. */
  newMatchCount: number
  dismissNewMatch: () => void
  /** Notes that the player has seen these matches, on every device. */
  markSeen: (matchIds: string[]) => void
  /** Takes a match off the list straight away, once it has been ended. */
  forgetMatch: (matchId: string) => void
}

export const DiscoveryContext = createContext<Discovery | null>(null)

/** The player's discovery settings and matches. They stay up to date by themselves. */
export function useDiscovery(): Discovery {
  const discovery = use(DiscoveryContext)
  if (!discovery) throw new Error('useDiscovery must be used inside DiscoveryProvider')
  return discovery
}

/** Whether discovery is worth showing in the navigation. */
export function showsDiscovery({ state }: Pick<Discovery, 'state'>): boolean {
  return (
    state.status === 'ready' &&
    state.settings.status !== 'closed' &&
    state.settings.status !== 'profile_incomplete'
  )
}
