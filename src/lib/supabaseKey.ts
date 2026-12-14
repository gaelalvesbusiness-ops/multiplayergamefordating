import { readJwt } from './jwt.ts'

/**
 * Whether a Supabase key must never reach the browser.
 *
 * Catches current secret keys (`sb_secret_...`) and legacy `service_role` keys.
 * Used when Vite starts, so a secret can't be built in, and again at runtime.
 */
export function isSecretSupabaseKey(key: string): boolean {
  const trimmed = key.trim()
  if (trimmed.startsWith('sb_secret_')) return true

  // Legacy keys are JWTs. Only the "anon" one is public, so reject any other,
  // including one that can't be read.
  return trimmed.startsWith('eyJ') && readJwt(trimmed)?.role !== 'anon'
}
