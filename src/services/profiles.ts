import type { PostgrestError } from '@supabase/supabase-js'
import { translate } from '@/i18n/translate'
import { getSupabase } from '@/lib/supabase'
import { toFailure as toGeneralFailure } from './failures'

/** Both are empty until the player chooses them. */
export interface Profile {
  username: string | null
  avatarId: string | null
}

/** Why a profile request didn't work. `message` is safe to show the player. */
export interface ProfileFailure {
  message: string
  /** Which of the player's choices to change, if one of them was refused. */
  field?: keyof Profile
}

type ProfileResult =
  { profile: Profile; failure: null } | { profile: null; failure: ProfileFailure }

const COLUMNS = 'username, avatarId:avatar_id'

export async function getProfile(userId: string): Promise<ProfileResult> {
  const { data, error, status } = await getSupabase()
    .from('profiles')
    .select(COLUMNS)
    .eq('id', userId)
    .single()

  return error
    ? { profile: null, failure: toFailure(error, status) }
    : { profile: data, failure: null }
}

/** Saves only the values it's given. The profile itself already exists: sign-up creates it. */
export async function updateProfile(
  userId: string,
  { username, avatarId }: Partial<Profile>,
): Promise<ProfileResult> {
  const { data, error, status } = await getSupabase()
    .from('profiles')
    .update({ username, avatar_id: avatarId })
    .eq('id', userId)
    .select(COLUMNS)
    .single()

  return error
    ? { profile: null, failure: toFailure(error, status) }
    : { profile: data, failure: null }
}

// Error codes from Postgres.
const UNIQUE_VIOLATION = '23505'
const CHECK_VIOLATION = '23514'

function toFailure(error: PostgrestError, status: number): ProfileFailure {
  // The username is the only value that has to be unique.
  if (error.code === UNIQUE_VIOLATION) {
    return { field: 'username', message: translate('profile.failures.usernameTaken') }
  }

  // The form checks these first, so they're only a backstop. The message names the rule that failed.
  if (error.code === CHECK_VIOLATION) {
    return error.message.includes('avatar')
      ? { field: 'avatarId', message: translate('profile.failures.avatarUnavailable') }
      : { field: 'username', message: translate('profile.failures.usernameNotAllowed') }
  }

  return { message: toGeneralFailure(error, status).message }
}
