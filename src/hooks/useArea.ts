import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { getAreaInfo, getThemes, type AreaInfo, type ExperienceTheme } from '@/services/experiences'
import { useAuth } from './useAuth'

/** Read again after this long, the next time a screen asks. */
const FRESH_FOR = 60_000

export type AreaState =
  | { status: 'loading' }
  | { status: 'failed'; message: string; code: string }
  /** `themes` is empty unless the player can enter. */
  | { status: 'ready'; info: AreaInfo; themes: ExperienceTheme[] }

interface Loaded {
  userId: string
  state: AreaState
  at: number
}

// One copy for every screen, labelled with its owner so it's never shown to whoever logs in next.
let loaded: Loaded | null = null
let latest = 0
let loading: Promise<void> | null = null
const listeners = new Set<() => void>()

function load(userId: string): Promise<void> {
  const request = ++latest
  const work = (async () => {
    const { data: info, failure } = await getAreaInfo()
    let state: AreaState
    if (failure) {
      state = { status: 'failed', message: failure.message, code: failure.code }
    } else if (info.status !== 'ready') {
      state = { status: 'ready', info, themes: [] }
    } else {
      const themes = await getThemes()
      state = themes.failure
        ? { status: 'failed', message: themes.failure.message, code: themes.failure.code }
        : { status: 'ready', info, themes: themes.data }
    }
    // A newer request is on its way, with fresher answers.
    if (request !== latest) return
    // Anything already showing is better than an error.
    if (state.status === 'failed' && loaded?.userId === userId && loaded.state.status === 'ready') {
      loaded = { ...loaded, at: Date.now() }
    } else {
      loaded = { userId, state, at: Date.now() }
    }
    for (const listener of listeners) listener()
  })()
  loading = work.finally(() => {
    if (request === latest) loading = null
  })
  return loading
}

/**
 * Reads where the player stands again, now, for every screen: when a request has said they can't
 * be in the area any more, so the screens say so instead of what they last read.
 */
export function reloadArea(userId: string): Promise<void> {
  return load(userId)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/**
 * Where the player stands with the 18+ area, their own choices, and its themes once they can
 * enter. The database checks every request again, so the area can't be used by changing what
 * this says.
 */
export function useArea(enabled = true): { state: AreaState; refresh: () => Promise<void> } {
  const { status, user } = useAuth()
  const userId = status === 'loggedIn' && user ? user.id : null
  const current = useSyncExternalStore(subscribe, () => loaded)

  useEffect(() => {
    if (!userId || !enabled || loading) return
    if (current?.userId === userId && Date.now() - current.at < FRESH_FOR) return
    void load(userId)
  }, [userId, enabled, current])

  const refresh = useCallback(() => (userId ? load(userId) : Promise.resolve()), [userId])
  return {
    state: current?.userId === userId ? current.state : { status: 'loading' },
    refresh,
  }
}
