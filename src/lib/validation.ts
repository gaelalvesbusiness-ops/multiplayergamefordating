import { translate } from '../i18n/translate.ts'
import type { MessageKey } from '../i18n/types.ts'

/**
 * Each check returns a message to show the player, in their language, or undefined if the value
 * is fine.
 */
type Check = string | undefined

export const MINIMUM_AGE = 18

const EARLIEST_BIRTH_YEAR = 1900

/** Supabase can't store a password longer than this. */
const MAX_PASSWORD_BYTES = 72

export const passwordRules: { label: MessageKey; test: (password: string) => boolean }[] = [
  { label: 'validation.passwordRules.length', test: (password) => password.length >= 8 },
  { label: 'validation.passwordRules.lowercase', test: (password) => /[a-z]/.test(password) },
  { label: 'validation.passwordRules.uppercase', test: (password) => /[A-Z]/.test(password) },
  { label: 'validation.passwordRules.number', test: (password) => /\d/.test(password) },
]

export function checkEmail(value: string): Check {
  const email = value.trim()
  if (!email) return translate('validation.emailMissing')
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return translate('validation.emailIncomplete')
  }
}

export function checkNewPassword(password: string): Check {
  if (!password) return translate('validation.passwordMissing')
  if (passwordRules.some((rule) => !rule.test(password))) {
    return translate('validation.passwordRulesUnmet')
  }
  if (new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES) {
    return translate('validation.passwordTooLong', { max: MAX_PASSWORD_BYTES })
  }
}

export function checkPasswordsMatch(password: string, confirmation: string): Check {
  if (!confirmation) return translate('validation.confirmationMissing')
  if (password !== confirmation) return translate('validation.passwordsDiffer')
}

/**
 * Self-declared age screening, not identity verification. The database repeats
 * this check when the account is created.
 */
export function checkDateOfBirth(value: string, today = new Date()): Check {
  if (!value) return translate('validation.birthDateMissing')

  const [, year = 0, month = 0, day = 0] = (/^(\d{4})-(\d{2})-(\d{2})$/.exec(value) ?? []).map(
    Number,
  )
  const born = new Date(year, month - 1, day)
  // JavaScript turns 30 February into 1 March, so make sure the date didn't move.
  const isRealDate = born.getMonth() === month - 1 && born.getDate() === day

  if (!isRealDate || year < EARLIEST_BIRTH_YEAR || born > today) {
    return translate('validation.birthDateInvalid')
  }

  const eighteenthBirthday = new Date(year + MINIMUM_AGE, month - 1, day)
  if (eighteenthBirthday > today) {
    return translate('validation.tooYoung', { age: MINIMUM_AGE })
  }
}

export const MIN_USERNAME_LENGTH = 3
const MAX_USERNAME_LENGTH = 20

/** What a username can be made of. */
export function describeUsernameRule(): string {
  return translate('validation.usernameRule', {
    min: MIN_USERNAME_LENGTH,
    max: MAX_USERNAME_LENGTH,
  })
}

/** Names that could pass for the people who run the game. The database has the same list. */
const RESERVED_USERNAMES = [
  'admin',
  'administrator',
  'mod',
  'moderator',
  'multifulgame',
  'official',
  'staff',
  'support',
  'system',
]

/** The database repeats these checks, and also makes sure nobody else has the username. */
export function checkUsername(username: string): Check {
  if (!username) return translate('validation.usernameMissing')
  if (/\s/.test(username)) return translate('validation.usernameSpaces')
  if (/[^A-Za-z0-9_]/.test(username)) return translate('validation.usernameCharacters')
  if (username.length < MIN_USERNAME_LENGTH) {
    return translate('validation.usernameTooShort', { min: MIN_USERNAME_LENGTH })
  }
  if (username.length > MAX_USERNAME_LENGTH) {
    return translate('validation.usernameTooLong', { max: MAX_USERNAME_LENGTH })
  }
  // Only the letters count, so "Admin_1" is reserved too.
  if (RESERVED_USERNAMES.includes(username.toLowerCase().replace(/[^a-z]/g, ''))) {
    return translate('validation.usernameReserved')
  }
}
