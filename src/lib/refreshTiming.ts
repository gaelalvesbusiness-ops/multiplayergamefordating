/**
 * How often the app checks for changes by itself, alongside live updates (useAutoRefresh).
 *
 * Live updates do most of the work: with them, a check a minute covers anything they missed.
 * Without them (a network that blocks WebSockets, or Realtime being down), checking takes over.
 *
 * Lists the database counts as "browsing" (take_allowance 'browse': matches, quizzes, Verdade ou
 * Desafio games, couples) share one allowance per player: 60 requests a minute. Four of them
 * checking every 5 seconds would use 48 of those on their own, and a player browsing Discover at
 * the same time would be refused. So they check every 15 seconds without live updates: 16 a
 * minute together. tests/refreshTiming.test.ts keeps that within a third of the allowance.
 *
 * Imported by the tests, so it has no imports.
 */

/** "browse": the list counts against the database's browsing allowance. */
export type RefreshAllowance = 'browse' | 'standard'

export const CHECK_EVERY = {
  connected: 60_000,
  disconnected: 5_000,
  disconnectedBrowse: 15_000,
} as const

/** Milliseconds between checks. */
export function refreshInterval(connected: boolean, allowance: RefreshAllowance): number {
  if (connected) return CHECK_EVERY.connected
  return allowance === 'browse' ? CHECK_EVERY.disconnectedBrowse : CHECK_EVERY.disconnected
}
