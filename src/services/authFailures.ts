import {
  isAuthRetryableFetchError,
  isAuthSessionMissingError,
  type AuthError,
} from '@supabase/supabase-js'
import { hasMessage, translate } from '../i18n/translate.ts'

/** Why an auth request didn't work. `message` is safe to show the player, in their language. */
export interface AuthFailure {
  code: string
  message: string
  /** How many seconds until it's worth trying again, if Supabase said. */
  wait?: number
}

export function toFailure(error: AuthError | null): AuthFailure | null {
  if (!error) return null

  const code = getCode(error)
  if (code === 'email_too_soon') return describeWait(error)
  const key = `failures.auth.${code}`
  return { code, message: hasMessage(key) ? translate(key) : translate('failures.unknown') }
}

/** Failures that stop Supabase emailing a new player. It keeps no account when that happens. */
const EMAIL_FAILURES = ['email_limit', 'email_failed', 'email_address_not_authorized']

/** The same, for creating an account. Says so if the account doesn't exist, in case that's unclear. */
export function toSignUpFailure(error: AuthError | null): AuthFailure | null {
  // All Supabase tells us when the database's age check refuses someone. The form checks
  // first, so this takes something like a device set to the wrong date.
  if (error?.message === 'Database error saving new user') {
    return { code: 'age_check_failed', message: translate('failures.ageCheckFailed') }
  }

  const failure = toFailure(error)
  return failure && EMAIL_FAILURES.includes(failure.code)
    ? { ...failure, message: translate('failures.accountNotCreated', { reason: failure.message }) }
    : failure
}

const SECONDS_TO_WAIT = /after (\d+) seconds?/

function getCode(error: AuthError): string {
  // No email provider set up, or it turned us away. This one has no code of its own.
  if (/^Error sending .*email/.test(error.message)) return 'email_failed'
  // Supabase uses one error for both of these. Without a status, there was no response at all.
  if (isAuthRetryableFetchError(error)) return error.status ? 'server' : 'network'
  if (isAuthSessionMissingError(error)) return 'session_not_found'
  // And one code for both of these: asking again within a minute, which only affects this
  // player, and the whole project's limit, which affects everyone.
  if (error.code === 'over_email_send_rate_limit') {
    return SECONDS_TO_WAIT.test(error.message) ? 'email_too_soon' : 'email_limit'
  }
  return error.code ?? 'unknown'
}

function describeWait(error: AuthError): AuthFailure {
  const wait = Number(SECONDS_TO_WAIT.exec(error.message)?.[1])
  return {
    code: 'email_too_soon',
    message: translate('failures.emailTooSoon', { count: wait }),
    wait,
  }
}
