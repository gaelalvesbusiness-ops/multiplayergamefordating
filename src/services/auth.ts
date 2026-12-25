import type { User } from '@supabase/supabase-js'
import { finishAuthLink } from '@/lib/authLink'
import { forgetPushOnLogOut } from '@/lib/push'
import { returnLink } from '@/lib/platform'
import { getSupabase } from '@/lib/supabase'
import { paths } from '@/routes/paths'
import { toFailure, toSignUpFailure, type AuthFailure } from './authFailures'
import { noticeAccountGone } from './accountGone'
import { toFailure as toDatabaseFailure } from './failures'

/** Every request resolves to a failure, or to null if it worked. */
type AuthResult = Promise<AuthFailure | null>

interface Registration {
  email: string
  password: string
  dateOfBirth: string
  ageConfirmed: boolean
}

export async function register(registration: Registration): AuthResult {
  const { error } = await getSupabase().auth.signUp({
    email: registration.email,
    password: registration.password,
    options: {
      emailRedirectTo: returnLink(paths.login),
      // The database checks these, then discards them. See screen_age_at_sign_up.sql.
      data: {
        date_of_birth: registration.dateOfBirth,
        age_confirmed: registration.ageConfirmed,
      },
    },
  })
  return toSignUpFailure(error)
}

export async function resendConfirmation(email: string): AuthResult {
  const { error } = await getSupabase().auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: returnLink(paths.login) },
  })
  return toFailure(error)
}

export async function logIn(email: string, password: string): AuthResult {
  const { error } = await getSupabase().auth.signInWithPassword({ email, password })
  return toFailure(error)
}

/**
 * Logs out this device only. It's cleared even if the server can't be reached. First, this phone
 * stops receiving the player's notifications, if they turned them on here (src/lib/push.ts).
 */
export async function logOut(): AuthResult {
  await forgetPushOnLogOut()
  const { error } = await getSupabase().auth.signOut({ scope: 'local' })
  return toFailure(error)
}

export async function sendPasswordReset(email: string): AuthResult {
  const { error } = await getSupabase().auth.resetPasswordForEmail(email, {
    redirectTo: returnLink(paths.resetPassword),
  })
  return toFailure(error)
}

export async function changePassword(password: string): AuthResult {
  const { error } = await getSupabase().auth.updateUser({ password })
  return toFailure(error)
}

/**
 * Deletes this player's account and everything in it, then logs out.
 *
 * Logging in again first proves that it's them. The database refuses otherwise:
 * see delete_accounts.sql.
 */
export async function deleteAccount(email: string, password: string): AuthResult {
  const supabase = getSupabase()

  const { error: loginError } = await supabase.auth.signInWithPassword({ email, password })
  if (loginError) return toFailure(loginError)

  const { error, status } = await supabase.rpc('delete_account')
  if (error) return toDatabaseFailure(error, status)

  return logOut()
}

/**
 * Asks Supabase Auth whether the account logged in here is still there, and tells the app if it
 * has been deleted, on another device for instance. A session's token stays valid for a while after
 * that, so nothing else would notice until it ran out. No connection, or any other answer, changes
 * nothing.
 */
export async function checkAccountStillThere(): Promise<void> {
  const { auth } = getSupabase()
  const { data } = await auth.getSession()
  if (!data.session) return
  const { error } = await auth.getUser()
  if (error?.code === 'user_not_found') noticeAccountGone()
}

/**
 * Calls the listener with the saved session's user as soon as it's known, then
 * on every login, logout and refresh. Returns a function that stops listening.
 */
export function onUserChange(listener: (user: User | null) => void): () => void {
  const { auth } = getSupabase()
  let latestChange = 0

  // If an email link led here, find out whether it worked before anything else.
  const linkChecked = auth.initialize().then(({ error }) => finishAuthLink(error === null))

  const { data } = auth.onAuthStateChange((_event, session) => {
    const change = ++latestChange
    if (!session) {
      listener(null)
      return
    }
    void Promise.all([linkChecked, waitForSession(session.user.id)]).then(() => {
      if (change === latestChange) listener(session.user)
    })
  })

  return () => {
    latestChange++
    data.subscription.unsubscribe()
  }
}

/**
 * When someone logs in from another tab, this one hears about it just before the
 * browser lets it see the session. Anything sent to Supabase in between would go
 * as if they were logged out, so wait. Otherwise this finishes straight away.
 */
async function waitForSession(userId: string): Promise<void> {
  for (let attempt = 0; attempt < 40; attempt++) {
    const { data } = await getSupabase().auth.getSession()
    if (data.session?.user.id === userId) return
    await new Promise((resolve) => setTimeout(resolve, 50))
  }
}
