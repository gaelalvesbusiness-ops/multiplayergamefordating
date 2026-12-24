import { createContext, use } from 'react'
import type { Couple } from '@/services/couples'

export type CoupleState =
  | { status: 'loading' }
  /** Modo Casal is switched off, the player can't use it, or the database doesn't have it yet. */
  | { status: 'off' }
  | { status: 'failed'; message: string }
  | { status: 'ready'; couples: Couple[] }

export interface CoupleHub {
  state: CoupleState
  refresh: () => Promise<void>
  /**
   * Goes up each time the couples have been read again: after a live update, a reconnection or a
   * regular check. The dashboard and a session read what they show again then.
   */
  changes: number
  /** How many things wait for this player: an invitation to answer, or a confirmation to give. */
  attention: number
  /** Whether live updates are working. */
  connected: boolean
}

export const CoupleContext = createContext<CoupleHub | null>(null)

/** The player's Modo Casal: partner and invitations. Needs CoupleProvider (in AppLayout). */
export function useCouple(): CoupleHub {
  const hub = use(CoupleContext)
  if (!hub) throw new Error('useCouple needs a CoupleProvider')
  return hub
}

/** The player's partner, if they have one: one at a time. */
export function partnerOf(state: CoupleState): Couple | undefined {
  return state.status === 'ready'
    ? state.couples.find((couple) => couple.status === 'linked')
    : undefined
}

/** The player's couples, or none while they can't be read. */
export function couplesOf(state: CoupleState): Couple[] {
  return state.status === 'ready' ? state.couples : []
}

/** Whether a couple waits for this player: an invitation to answer, or Modo Casal to confirm. */
export function waitsForMe(couple: Couple): boolean {
  if (couple.status === 'invited') return !couple.invitedByMe
  return couple.status === 'linked' && !couple.myJoined
}
