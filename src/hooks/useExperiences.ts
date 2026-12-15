import { useEffect, useSyncExternalStore } from 'react'
import { getExperiences, type Experience } from '@/services/experiences'
import { useAuth } from './useAuth'
import { useInteractions } from './useInteractions'

export type ExperiencesState =
  | { status: 'loading' }
  | { status: 'failed'; message: string; code: string }
  | { status: 'ready'; experiences: Experience[] }

interface Loaded {
  userId: string
  /** The player's interactions' `changes` it was read for. */
  changes: number
  state: ExperiencesState
}

// One copy for every screen, read once for each change to the player's interactions.
let loaded: Loaded | null = null
let reading: { userId: string; changes: number } | null = null
const listeners = new Set<() => void>()

async function load(userId: string, changes: number) {
  reading = { userId, changes }
  const { data, failure } = await getExperiences()
  // A newer change is being read, with fresher answers.
  if (reading.userId !== userId || reading.changes !== changes) return
  reading = null
  let state: ExperiencesState
  if (!failure) state = { status: 'ready', experiences: data }
  // Anything already showing is better than an error.
  else if (loaded?.userId === userId && loaded.state.status === 'ready') state = loaded.state
  else state = { status: 'failed', message: failure.message, code: failure.code }
  loaded = { userId, changes, state }
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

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
  const current = useSyncExternalStore(subscribe, () => loaded)

  useEffect(() => {
    if (!userId || !enabled) return
    if (current?.userId === userId && current.changes === changes) return
    if (reading?.userId === userId && reading.changes === changes) return
    void load(userId, changes)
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
