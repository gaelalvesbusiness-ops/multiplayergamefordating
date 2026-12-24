import { useEffect, useSyncExternalStore } from 'react'
import { getExperiences, type Experience } from '@/services/experiences'
import { createExperiencesStore, type ExperiencesState as StoreState } from './experiencesStore'
import { reloadArea } from './useArea'
import { useAuth } from './useAuth'
import { useInteractions } from './useInteractions'

export { isNoLongerAllowed } from './experiencesStore'

export type ExperiencesState = StoreState<Experience>

// One copy for every screen, read once for each change to the player's interactions.
const store = createExperiencesStore(getExperiences, reloadArea)

/**
 * The player's experiences: open ones, and those that ended in the last day. They're read again
 * each time the player's interactions are, so a live update, a reconnection or the regular check
 * brings changes in. `refresh` reads both again, such as after the player acts.
 */
export function useExperiences(enabled: boolean): {
  state: ExperiencesState
  refresh: () => Promise<void>
} {
  const { status, user } = useAuth()
  const userId = status === 'loggedIn' && user ? user.id : null
  const { changes, refresh } = useInteractions()
  const current = useSyncExternalStore(store.subscribe, store.current)

  useEffect(() => {
    if (!userId || !enabled) return
    if (current?.userId === userId && current.changes === changes) return
    if (store.isReading(userId, changes)) return
    void store.load(userId, changes)
  }, [userId, enabled, changes, current])

  return {
    state: current?.userId === userId && enabled ? current.state : { status: 'loading' },
    refresh,
  }
}

/** A match's experience: the open one if there is one, or else the latest. */
export function experienceWith(state: ExperiencesState, matchId: string): Experience | null {
  if (state.status !== 'ready') return null
  const ofMatch = state.experiences.filter((found) => found.matchId === matchId)
  return (
    ofMatch.find((found) => found.status === 'pending' || found.status === 'accepted') ??
    ofMatch[0] ??
    null
  )
}
