import type { PostgrestError } from '@supabase/supabase-js'
import { hasMessage, translate } from '../i18n/translate.ts'
import {
  ACCOUNT_DELETED,
  doubtAccount,
  MAYBE_ACCOUNT_GONE,
  noticeAccountGone,
} from './accountGone.ts'

/** Why a request didn't work. `message` is safe to show the player, in their language. */
export interface Failure {
  code: string
  message: string
}

export type Result<T> = { data: T; failure: null } | { data: null; failure: Failure }

/** What to say when there's no more specific reason. Status 0 means there was no response at all. */
export function describeStatus(status: number): string {
  if (status === 0) return translate('failures.noConnection')
  if (status === 401) return translate('failures.sessionEnded')
  return translate('failures.unknown')
}

// The database functions for invitations, rooms, games and settings raise codes as their error
// message. Each has a text in failures.codes. One means the account has gone: the app is told, and
// logs out. Others that a deleted account gets too (MAYBE_ACCOUNT_GONE) make it check.
export function toFailure(error: PostgrestError, status: number): Failure {
  if (error.message === ACCOUNT_DELETED) noticeAccountGone()
  else if (MAYBE_ACCOUNT_GONE.has(error.message)) doubtAccount()
  const key = `failures.codes.${error.message}`
  return hasMessage(key)
    ? { code: error.message, message: translate(key) }
    : { code: 'unknown', message: describeStatus(status) }
}

/**
 * Codes for a column, table or function the database doesn't have: it hasn't had the latest
 * migrations yet. From Postgres, then from the API in front of it.
 */
const MISSING = new Set(['42703', '42P01', '42883', 'PGRST202', 'PGRST204', 'PGRST205'])

export function isMissingFromDatabase(error: Pick<PostgrestError, 'code'>): boolean {
  return MISSING.has(error.code)
}
