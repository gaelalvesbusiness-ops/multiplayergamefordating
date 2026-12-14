import { readJwt } from './jwt.ts'

const RECOVERY_KEY = 'password-recovery'

/** Whether a Supabase email link led here but didn't work: it expired, was already used, or isn't valid. */
export function didAuthLinkFail({ hash, search }: { hash: string; search: string }): boolean {
  const details = new URLSearchParams(`${hash.replace(/^#/, '')}&${search.replace(/^\?/, '')}`)
  return details.has('error') || details.has('error_code')
}

let isResetLink = false

/**
 * Decides whether Supabase may log someone in with what an email link added to
 * the address. Supabase calls this as it starts, and then makes sure that the
 * link is genuine.
 *
 * @param sessionKey Where the saved session is in local storage.
 */
export function acceptAuthLink(details: Record<string, string>, sessionKey: string): boolean {
  const token = details.access_token
  if (!token) return 'error' in details || 'error_code' in details

  // Anyone holding these details can log in, so don't leave them in the address
  // bar or the browser's history.
  window.history.replaceState(window.history.state, '', window.location.pathname)

  // A link can't move a player who's already logged in to a different account.
  // Otherwise, anyone could send them a link that quietly puts them in someone else's.
  const savedUserId = readSavedUserId(sessionKey)
  if (savedUserId && savedUserId !== readJwt(token)?.sub) return false

  isResetLink = details.type === 'recovery'
  return true
}

/**
 * Call once Supabase has checked the link. If it was a working password reset
 * link, this tab has to choose a new password. Session storage lets that survive
 * a refresh.
 */
export function finishAuthLink(worked: boolean) {
  if (worked && isResetLink) sessionStorage.setItem(RECOVERY_KEY, 'true')
  isResetLink = false
}

export function isRecoveringPassword(): boolean {
  return sessionStorage.getItem(RECOVERY_KEY) !== null
}

export function forgetRecoveryLink() {
  sessionStorage.removeItem(RECOVERY_KEY)
}

function readSavedUserId(sessionKey: string): unknown {
  try {
    const session = JSON.parse(localStorage.getItem(sessionKey) ?? 'null') as {
      user?: { id?: unknown }
    } | null
    return session?.user?.id
  } catch {
    return undefined
  }
}
