// The copy of the player's experiences that every screen shows, kept apart from React and the
// database so tests can answer its reads in any order.

/** What the database says when the player can no longer be in the area, or the area is off. */
const NO_LONGER_ALLOWED = new Set([
  'discovery_unavailable',
  'area_unavailable',
  'feature_unavailable',
])

export function isNoLongerAllowed(code: string): boolean {
  return NO_LONGER_ALLOWED.has(code)
}

export type ExperiencesState<Experience> =
  | { status: 'loading' }
  | { status: 'failed'; message: string; code: string }
  | { status: 'ready'; experiences: Experience[] }

/** A read's answer: the experiences, or why they couldn't be read. */
export type ExperiencesAnswer<Experience> =
  { data: Experience[]; failure: null } | { data: null; failure: { code: string; message: string } }

export interface Loaded<Experience> {
  userId: string
  /** The player's interactions' `changes` it was read for. */
  changes: number
  state: ExperiencesState<Experience>
}

/**
 * One copy for every screen, read once for each change to the player's interactions. `read`
 * reads the player's experiences; `reloadArea` reads their area status again.
 */
export function createExperiencesStore<Experience>(
  read: () => Promise<ExperiencesAnswer<Experience>>,
  reloadArea: (userId: string) => Promise<void>,
) {
  let loaded: Loaded<Experience> | null = null
  let reading: { userId: string; changes: number } | null = null
  const listeners = new Set<() => void>()

  async function load(userId: string, changes: number) {
    reading = { userId, changes }
    const { data, failure } = await read()
    // A newer read has started, or has already finished, with fresher answers. Reads can finish
    // in any order, so this one may arrive after the newer one has been shown.
    if (!reading || reading.userId !== userId || reading.changes !== changes) return
    reading = null
    let state: ExperiencesState<Experience>
    if (!failure) state = { status: 'ready', experiences: data }
    // The player can't be in the area any more, such as when their age check has run out: what's
    // showing is out of date. The area's status is read again, and the screens say it's unavailable.
    else if (isNoLongerAllowed(failure.code)) {
      state = { status: 'failed', message: failure.message, code: failure.code }
      void reloadArea(userId)
    }
    // Anything else already showing is better than an error.
    else if (loaded?.userId === userId && loaded.state.status === 'ready') state = loaded.state
    else state = { status: 'failed', message: failure.message, code: failure.code }
    loaded = { userId, changes, state }
    for (const listener of listeners) listener()
  }

  return {
    load,
    /** What the screens show: the newest answer read, or nothing yet. */
    current: (): Loaded<Experience> | null => loaded,
    /** Whether the answer for this change is already being read. */
    isReading: (userId: string, changes: number): boolean =>
      reading?.userId === userId && reading.changes === changes,
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}
