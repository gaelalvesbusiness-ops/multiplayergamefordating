// An access token for Google's APIs from a service account: Google Play's Developer API for
// purchases, and Firebase Cloud Messaging for push notifications. The service account's key is a
// secret of the Edge Function, created by the client in their own Google Cloud project; it never
// reaches the app.

import { importSigningKey, signJwt } from '../crypto/jwt.ts'

export interface ServiceAccount {
  client_email: string
  private_key: string
  token_uri: string
  project_id?: string
}

/** The service account in a key file's JSON, or null if it isn't one. */
export function parseServiceAccount(json: string | undefined): ServiceAccount | null {
  if (!json || json.trim() === '') return null
  try {
    const value = JSON.parse(json) as Record<string, unknown>
    if (
      typeof value.client_email !== 'string' ||
      !/^[^@\s]+@[^@\s]+$/.test(value.client_email) ||
      typeof value.private_key !== 'string' ||
      !value.private_key.includes('PRIVATE KEY')
    ) {
      return null
    }
    const tokenUri = typeof value.token_uri === 'string' ? value.token_uri : ''
    return {
      client_email: value.client_email,
      private_key: value.private_key,
      token_uri: /^https:\/\/oauth2\.googleapis\.com\/token$/.test(tokenUri)
        ? tokenUri
        : 'https://oauth2.googleapis.com/token',
      project_id: typeof value.project_id === 'string' ? value.project_id : undefined,
    }
  } catch {
    return null
  }
}

export type Fetch = (input: string, init?: RequestInit) => Promise<Response>

/**
 * A function that gives an access token for `scope`, asking Google again only when the last one
 * is about to expire.
 */
export function createGoogleTokenSource(
  account: ServiceAccount,
  scope: string,
  fetchFn: Fetch = fetch,
  now: () => number = Date.now,
): () => Promise<string> {
  let cached: { token: string; until: number } | null = null
  let key: Promise<CryptoKey> | null = null

  return async function accessToken(): Promise<string> {
    if (cached && cached.until > now() + 60_000) return cached.token
    key ??= importSigningKey(account.private_key, 'RS256')
    const issuedAt = Math.floor(now() / 1000)
    const assertion = await signJwt(
      { alg: 'RS256', typ: 'JWT' },
      {
        iss: account.client_email,
        scope,
        aud: account.token_uri,
        iat: issuedAt,
        exp: issuedAt + 3600,
      },
      await key,
    )
    const response = await fetchFn(account.token_uri, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion,
      }).toString(),
    })
    if (!response.ok) throw new Error(`google_token_${response.status}`)
    const body = (await response.json()) as { access_token?: unknown; expires_in?: unknown }
    if (typeof body.access_token !== 'string') throw new Error('google_token_missing')
    const seconds = typeof body.expires_in === 'number' ? body.expires_in : 3600
    cached = { token: body.access_token, until: now() + seconds * 1000 }
    return cached.token
  }
}
