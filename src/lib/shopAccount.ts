/**
 * What ties a store purchase to the player's account: the app gives it to the store when a
 * purchase starts (Google's obfuscated account id, Apple's app account token), and the shop's
 * server function checks the store kept the same one. A one-way hash of the player's id: it
 * reveals nothing about them.
 *
 * The server makes the same values in supabase/functions/_shared/shop/account.ts;
 * tests/shopHandler.test.ts checks both agree. Imported by the tests too, so imports here are
 * relative, with their extension.
 */

async function sha256Hex(text: string): Promise<string> {
  const digest = new Uint8Array(
    await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)),
  )
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

/** Google's obfuscatedAccountId: 64 hex characters. */
export function googleAccountToken(playerId: string): Promise<string> {
  return sha256Hex(`multifulgame-account:${playerId}`)
}

/** Apple's appAccountToken: a UUID made from the same hash. */
export async function appleAccountToken(playerId: string): Promise<string> {
  const chars = (await sha256Hex(`multifulgame-account:${playerId}`)).slice(0, 32).split('')
  chars[12] = '4'
  chars[16] = ((parseInt(chars[16] ?? '0', 16) & 0x3) | 0x8).toString(16)
  const uuid = chars.join('')
  return `${uuid.slice(0, 8)}-${uuid.slice(8, 12)}-${uuid.slice(12, 16)}-${uuid.slice(16, 20)}-${uuid.slice(20)}`
}
