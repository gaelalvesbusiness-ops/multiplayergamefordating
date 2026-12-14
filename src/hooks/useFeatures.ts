import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { getFeatures, NO_FEATURES, type Features } from '@/services/features'
import { useAuth } from './useAuth'

/** Read again after this long, the next time a screen asks. */
const FRESH_FOR = 60_000

interface Loaded {
  userId: string
  features: Features
  at: number
}

// One copy for every screen, labelled with its owner so it's never shown to whoever logs in next.
let loaded: Loaded | null = null
let loading: Promise<void> | null = null
const listeners = new Set<() => void>()

function load(userId: string): Promise<void> {
  loading ??= getFeatures()
    .then(({ data }) => {
      // If it couldn't be read, nothing new is offered until it can.
      loaded = { userId, features: data ?? NO_FEATURES, at: Date.now() }
      for (const listener of listeners) listener()
    })
    .finally(() => {
      loading = null
    })
  return loading
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/**
 * Which newer features the player can use now: see services/features.ts. Null while loading.
 * The database still checks each request, so a player who loses access part-way through is
 * told so when they next try.
 */
export function useFeatures(): { features: Features | null; refresh: () => Promise<void> } {
  const { status, user } = useAuth()
  const userId = status === 'loggedIn' && user ? user.id : null
  const current = useSyncExternalStore(subscribe, () => loaded)

  useEffect(() => {
    if (!userId) return
    if (current?.userId === userId && Date.now() - current.at < FRESH_FOR) return
    void load(userId)
  }, [userId, current])

  const refresh = useCallback(() => (userId ? load(userId) : Promise.resolve()), [userId])
  return { features: current?.userId === userId ? current.features : null, refresh }
}
