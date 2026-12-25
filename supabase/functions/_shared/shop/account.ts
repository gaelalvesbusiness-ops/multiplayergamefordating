// What ties a store purchase to the account that made it. When the app starts a purchase it gives
// the store a value made from the player's id (Google's obfuscated account id, Apple's app account
// token); the server checks the store kept the same one, so a purchase can't be claimed by another
// account. It reveals nothing about the player: it's a one-way hash.
//
// src/lib/shopAccount.ts makes the same values in the app; tests/shopHandler.test.ts checks both
// agree.

import { sha256Hex } from '../crypto/jwt.ts'

/** Google's obfuscatedAccountId: 64 hex characters. */
export function googleAccountToken(playerId: string): Promise<string> {
  return sha256Hex(`multifulgame-account:${playerId}`)
}

/** Apple's appAccountToken: a UUID made from the same hash. */
export async function appleAccountToken(playerId: string): Promise<string> {
  const hex = await sha256Hex(`multifulgame-account:${playerId}`)
  // Version 4 and variant bits, so it's a well-formed UUID.
  const chars = hex.slice(0, 32).split('')
  chars[12] = '4'
  chars[16] = ((parseInt(chars[16], 16) & 0x3) | 0x8).toString(16)
  const uuid = chars.join('')
  return `${uuid.slice(0, 8)}-${uuid.slice(8, 12)}-${uuid.slice(12, 16)}-${uuid.slice(16, 20)}-${uuid.slice(20)}`
}
