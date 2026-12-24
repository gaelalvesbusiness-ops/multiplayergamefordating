import { getFormattingLocale } from '../i18n/translate.ts'

const MINUTE = 60_000
const HOUR = 60 * MINUTE

/** For example, "10 de dez. de 2026, 14:05" in Portuguese, or "10 Dec 2026, 14:05" in British English. */
export function formatDateTime(date: string): string {
  return new Date(date).toLocaleString(getFormattingLocale(), {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

/** The time alone if it was today, such as "14:05", or else the date and time. */
export function formatMessageTime(date: string, now: number): string {
  const when = new Date(date)
  if (when.toDateString() !== new Date(now).toDateString()) return formatDateTime(date)
  return when.toLocaleTimeString(getFormattingLocale(), { timeStyle: 'short' })
}

/** For example, "10 de dezembro de 2026" in Portuguese, or "December 10, 2026" in English. */
export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString(getFormattingLocale(), { dateStyle: 'long' })
}

/**
 * When something runs out, with the weekday so a date two days away reads at a glance: for
 * example, "qui., 24 de dez., 09:05" in Portuguese, "Thu 24 Dec, 09:05" in British English or
 * "Thu, Dec 24, 9:05 AM" in American English.
 */
export function formatDeadline(date: string): string {
  const locale = getFormattingLocale()
  // Hours on a 24-hour clock keep their leading zero, as in the app's other times; on a 12-hour
  // clock they don't.
  const twelveHour = new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hour12
  return new Date(date).toLocaleString(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: twelveHour ? 'numeric' : '2-digit',
    minute: '2-digit',
  })
}

/** For example, "em 23 horas" or "in 5 minutes". */
export function formatTimeUntil(date: string, now: number): string {
  const relative = new Intl.RelativeTimeFormat(getFormattingLocale())
  const left = Date.parse(date) - now
  return left >= HOUR
    ? relative.format(Math.round(left / HOUR), 'hour')
    : relative.format(Math.max(1, Math.ceil(left / MINUTE)), 'minute')
}
