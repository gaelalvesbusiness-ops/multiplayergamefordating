import { useCallback, useEffect, useState } from 'react'

/**
 * Suggests a short break after a long talk with the AI companion (docs/milestone-2/step-5/
 * ai-consent.md, "Break reminders"). It only suggests: it never stops the player, counts nothing
 * on the server, sends no notification, and is never shown again until another BREAK_AFTER of use.
 *
 * Use is continuous while the player keeps sending messages less than SESSION_GAP apart. Only
 * this tab's sessionStorage keeps when it started, so it's forgotten when the app closes.
 */
export const BREAK_AFTER = 20 * 60_000
export const SESSION_GAP = 10 * 60_000
const CHECK_EVERY = 30_000
const STORAGE_KEY = 'companion-break'

interface Session {
  /** When this spell of use began, or when the last reminder was dismissed. */
  since: number
  /** When it began: the reminder says how long it's been. */
  start: number
  last: number
}

function read(): Session | null {
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null')
    if (
      stored &&
      typeof stored === 'object' &&
      'since' in stored &&
      'start' in stored &&
      'last' in stored &&
      typeof stored.since === 'number' &&
      typeof stored.start === 'number' &&
      typeof stored.last === 'number'
    ) {
      return { since: stored.since, start: stored.start, last: stored.last }
    }
  } catch {
    // Unreadable, or not allowed: start again.
  }
  return null
}

function write(session: Session) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session))
  } catch {
    // Private browsing may not keep it: the reminder then counts from this screen.
  }
}

/** The minutes to mention, or null while no break is due. */
function due(session: Session | null, now: number): number | null {
  if (!session || now - session.last >= SESSION_GAP) return null
  if (now - session.since < BREAK_AFTER) return null
  return Math.floor((now - session.start) / 60_000)
}

/** Notes that the player is using the companion now, and returns this spell of use. */
function recordUse(): Session {
  const at = Date.now()
  const current = read()
  const next =
    current && at - current.last < SESSION_GAP
      ? { ...current, last: at }
      : { since: at, start: at, last: at }
  write(next)
  return next
}

/**
 * `active` is whether the player can talk to the companion now. Call `noteUse` when they send a
 * message. Returns the minutes to show, or null, and `dismiss`.
 */
export function useBreakReminder(active: boolean) {
  const [session, setSession] = useState<Session | null>(read)
  const [now, setNow] = useState(() => Date.now())

  const noteUse = useCallback(() => {
    setSession(recordUse())
    setNow(Date.now())
  }, [])

  const dismiss = useCallback(() => {
    const at = Date.now()
    const current = read()
    if (!current) return
    const next = { ...current, since: at, last: at }
    write(next)
    setSession(next)
    setNow(at)
  }, [])

  // Coming to the page is use too; staying on it is checked now and then.
  useEffect(() => {
    if (!active) return
    recordUse()
    const timer = window.setInterval(() => {
      setSession(read())
      setNow(Date.now())
    }, CHECK_EVERY)
    return () => window.clearInterval(timer)
  }, [active])

  return { minutes: active ? due(session, now) : null, noteUse, dismiss }
}
