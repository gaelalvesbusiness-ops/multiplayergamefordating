import { useEffect, useState } from 'react'
import { findAvatar } from '@/lib/avatars'
import { getProfile, type Profile } from '@/services/profiles'

type ProfileState =
  | { status: 'loading' }
  | { status: 'failed'; message: string }
  | { status: 'ready'; profile: Profile }

/** Loads a player's own profile. */
export function useProfile(userId: string) {
  const [state, setState] = useState<ProfileState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(1)

  useEffect(() => {
    let outdated = false

    void getProfile(userId).then(({ profile, failure }) => {
      if (outdated) return
      setState(
        profile ? { status: 'ready', profile } : { status: 'failed', message: failure.message },
      )
    })

    return () => {
      outdated = true
    }
  }, [userId, attempt])

  return {
    state,
    retry: () => {
      setState({ status: 'loading' })
      setAttempt(attempt + 1)
    },
    /** Call with the profile that comes back from a save. */
    setProfile: (profile: Profile) => setState({ status: 'ready', profile }),
  }
}

/** Players need both a username and an avatar before they can play with anyone. */
export function isFinished({ username, avatarId }: Profile): boolean {
  return username !== null && findAvatar(avatarId) !== undefined
}
