import { useEffect, useRef, useState } from 'react'
import { getPublicProfile, updatePublicProfile, type PublicProfile } from '@/services/preferences'
import type { Failure } from '@/services/failures'

type PublicProfileState =
  | { status: 'loading' }
  | { status: 'failed'; failure: Failure }
  | { status: 'ready'; profile: PublicProfile }

type Setting = keyof PublicProfile

/** Loads the player's own public profile, and saves changes to it. */
export function usePublicProfile(userId: string) {
  const [state, setState] = useState<PublicProfileState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(1)
  // What the database last said, to go back to if a change fails.
  const confirmed = useRef<PublicProfile | null>(null)
  // Changes are sent one at a time, in the order they were made, so the last one wins.
  const queue = useRef<Promise<unknown>>(Promise.resolve())
  // For each setting, the change that's newest. Only that one may decide what's shown.
  const newest = useRef(new Map<Setting, number>())
  const changesMade = useRef(0)

  useEffect(() => {
    let outdated = false
    void getPublicProfile(userId).then(({ data, failure }) => {
      if (outdated) return
      confirmed.current = data
      setState(failure ? { status: 'failed', failure } : { status: 'ready', profile: data })
    })
    return () => {
      outdated = true
    }
  }, [userId, attempt])

  /** Shows the change straight away, and puts it back if it can't be saved. */
  async function save(changes: Partial<PublicProfile>): Promise<Failure | null> {
    if (state.status !== 'ready') return null
    const change = ++changesMade.current
    const settings = Object.keys(changes) as Setting[]
    for (const setting of settings) newest.current.set(setting, change)
    setState((current) =>
      current.status === 'ready'
        ? { status: 'ready', profile: { ...current.profile, ...changes } }
        : current,
    )

    const request = queue.current.then(() => updatePublicProfile(changes))
    queue.current = request.catch(() => undefined)
    const { data, failure } = await request
    if (data) confirmed.current = data

    // A setting changed again since then is left to that newer change.
    const settled = settings.filter((setting) => newest.current.get(setting) === change)
    const truth = confirmed.current
    if (truth && settled.length > 0) {
      setState((current) =>
        current.status === 'ready'
          ? { status: 'ready', profile: { ...current.profile, ...pick(truth, settled) } }
          : current,
      )
    }
    return failure
  }

  return {
    state,
    save,
    retry: () => {
      setState({ status: 'loading' })
      setAttempt((count) => count + 1)
    },
  }
}

function pick(profile: PublicProfile, settings: Setting[]): Partial<PublicProfile> {
  return Object.fromEntries(settings.map((setting) => [setting, profile[setting]]))
}
