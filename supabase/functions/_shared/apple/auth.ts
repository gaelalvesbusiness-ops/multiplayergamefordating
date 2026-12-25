// The tokens Apple's servers ask for, signed with a private key (.p8) the client creates in App
// Store Connect: one for the App Store Server API (purchases), and one for APNs (push
// notifications). The keys are secrets of the Edge Functions and never reach the app.

import { importSigningKey, signJwt } from '../crypto/jwt.ts'

export interface AppStoreKey {
  /** The issuer id shown in App Store Connect, Users and Access, Integrations. */
  issuerId: string
  keyId: string
  bundleId: string
  /** The .p8 file's text. */
  privateKey: string
}

/** A function giving a token for the App Store Server API, signed again every 20 minutes. */
export function createAppStoreTokenSource(
  key: AppStoreKey,
  now: () => number = Date.now,
): () => Promise<string> {
  let cached: { token: string; until: number } | null = null
  let signingKey: Promise<CryptoKey> | null = null
  return async function token(): Promise<string> {
    if (cached && cached.until > now()) return cached.token
    signingKey ??= importSigningKey(key.privateKey, 'ES256')
    const issuedAt = Math.floor(now() / 1000)
    const signed = await signJwt(
      { alg: 'ES256', kid: key.keyId, typ: 'JWT' },
      {
        iss: key.issuerId,
        iat: issuedAt,
        // Apple allows at most an hour.
        exp: issuedAt + 30 * 60,
        aud: 'appstoreconnect-v1',
        bid: key.bundleId,
      },
      await signingKey,
    )
    cached = { token: signed, until: now() + 20 * 60_000 }
    return signed
  }
}

export interface ApnsKey {
  teamId: string
  keyId: string
  privateKey: string
}

/** A function giving a token for APNs, which Apple wants refreshed between 20 and 60 minutes. */
export function createApnsTokenSource(
  key: ApnsKey,
  now: () => number = Date.now,
): () => Promise<string> {
  let cached: { token: string; until: number } | null = null
  let signingKey: Promise<CryptoKey> | null = null
  return async function token(): Promise<string> {
    if (cached && cached.until > now()) return cached.token
    signingKey ??= importSigningKey(key.privateKey, 'ES256')
    const signed = await signJwt(
      { alg: 'ES256', kid: key.keyId },
      { iss: key.teamId, iat: Math.floor(now() / 1000) },
      await signingKey,
    )
    cached = { token: signed, until: now() + 40 * 60_000 }
    return signed
  }
}
