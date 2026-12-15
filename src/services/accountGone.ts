/**
 * The account this app is logged in to has gone: deleted, on this device or another, while its
 * session was still open here. The database answers 'account_deleted' to anything such a session
 * asks (refuse_requests_from_deleted_accounts.sql), and Supabase Auth 'user_not_found' when it's
 * asked who's logged in. The app then logs out here and says why (AuthProvider).
 *
 * Once the deletion has finished, a request that checks the player can meet players before it
 * counts itself answers 'discovery_unavailable' instead, as it would for anyone who can't. A
 * message to the companion can be answered 'ai_not_eligible', since the account's age checks have
 * gone with it, or 'ai_reply_discarded', since its conversation has (both seen on the test
 * project). Those answers only raise a doubt, and the app asks Supabase Auth whether the account
 * is still there.
 */
type Listener = () => void

const listeners = new Set<Listener>()
const doubters = new Set<Listener>()

/** The database's answer to a request from an account that has been deleted. */
export const ACCOUNT_DELETED = 'account_deleted'

/** Tells the app the account has gone. */
export function noticeAccountGone(): void {
  for (const listener of listeners) listener()
}

/** Answers that a deleted account's session gets too, among other players'. */
export const MAYBE_ACCOUNT_GONE: ReadonlySet<string> = new Set([
  'discovery_unavailable',
  'not_logged_in',
  'ai_not_eligible',
  'ai_reply_discarded',
])

/** Tells the app it's worth asking whether the account is still there. */
export function doubtAccount(): void {
  for (const listener of doubters) listener()
}

/** Calls the listener each time an answer raises a doubt. Returns how to stop. */
export function onAccountDoubted(listener: Listener): () => void {
  doubters.add(listener)
  return () => {
    doubters.delete(listener)
  }
}

/** Calls the listener each time the account is found to have gone. Returns how to stop. */
export function onAccountGone(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
