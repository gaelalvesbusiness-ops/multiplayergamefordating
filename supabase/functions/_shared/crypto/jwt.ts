// Signing the short-lived tokens Google's and Apple's servers ask for, with the Web Crypto API
// that both Deno (the Edge Functions) and Node (the tests) have. The private keys come from the
// functions' secrets and never leave the server.

const encoder = new TextEncoder()

/** Base64url without padding, as JWTs use. */
export function base64url(data: Uint8Array | string): string {
  const bytes = typeof data === 'string' ? encoder.encode(data) : data
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/** Decodes base64url (or plain base64) into bytes. */
export function fromBase64url(text: string): Uint8Array {
  const plain = text.replace(/-/g, '+').replace(/_/g, '/')
  const padded = plain + '='.repeat((4 - (plain.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

/** The bytes inside a PEM block ("-----BEGIN PRIVATE KEY-----" …), whatever its line breaks. */
export function pemToDer(pem: string): Uint8Array {
  const body = pem
    .replace(/\\n/g, '\n')
    .replace(/-----BEGIN [A-Z ]+-----/, '')
    .replace(/-----END [A-Z ]+-----/, '')
    .replace(/\s+/g, '')
  if (!/^[A-Za-z0-9+/]+=*$/.test(body)) throw new Error('not_a_pem_key')
  return fromBase64url(body)
}

export type SigningAlgorithm = 'RS256' | 'ES256'

/** Imports a PKCS #8 private key (Google's service account key, Apple's .p8 key) for signing. */
export async function importSigningKey(
  pem: string,
  algorithm: SigningAlgorithm,
): Promise<CryptoKey> {
  const der = pemToDer(pem)
  const keyData = der.buffer.slice(der.byteOffset, der.byteOffset + der.byteLength) as ArrayBuffer
  return algorithm === 'RS256'
    ? crypto.subtle.importKey(
        'pkcs8',
        keyData,
        { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
        false,
        ['sign'],
      )
    : crypto.subtle.importKey('pkcs8', keyData, { name: 'ECDSA', namedCurve: 'P-256' }, false, [
        'sign',
      ])
}

/**
 * A signed JWT. ES256 signatures from Web Crypto are already the raw r‖s form JWS wants.
 */
export async function signJwt(
  header: Record<string, unknown>,
  payload: Record<string, unknown>,
  key: CryptoKey,
): Promise<string> {
  const input = `${base64url(JSON.stringify(header))}.${base64url(JSON.stringify(payload))}`
  const algorithm =
    key.algorithm.name === 'ECDSA'
      ? { name: 'ECDSA', hash: 'SHA-256' }
      : { name: 'RSASSA-PKCS1-v1_5' }
  const signature = new Uint8Array(await crypto.subtle.sign(algorithm, key, encoder.encode(input)))
  return `${input}.${base64url(signature)}`
}

/**
 * The payload of a JWS (such as Apple's signed transactions), read without checking its
 * signature. Use it only for something fetched straight from the store over HTTPS, or to find
 * which purchase to ask the store about: never to grant anything by itself.
 */
export function readJwsPayload(jws: string): Record<string, unknown> | null {
  const parts = jws.split('.')
  if (parts.length !== 3) return null
  try {
    const value: unknown = JSON.parse(new TextDecoder().decode(fromBase64url(parts[1])))
    return value && typeof value === 'object' && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : null
  } catch {
    return null
  }
}

/** SHA-256 of a text, in lower-case hex. */
export async function sha256Hex(text: string): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(text)))
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

/** Compares two secrets in time that doesn't depend on where they differ. */
export function sameSecret(given: string, expected: string): boolean {
  const a = encoder.encode(given)
  const b = encoder.encode(expected)
  let difference = a.length ^ b.length
  for (let i = 0; i < Math.max(a.length, b.length); i++) difference |= (a[i] ?? 0) ^ (b[i] ?? 0)
  return difference === 0 && expected.length > 0
}
