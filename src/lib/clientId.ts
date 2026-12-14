/**
 * A new random id, in the form of a UUID (version 4). Made once per message, so sending it again
 * after a lost reply stores it once. Unlike crypto.randomUUID, this also works on pages that
 * aren't served securely, such as the app opened from another device on a local network.
 */
export function newClientId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  // The version and variant bits, which make it a valid version 4 UUID.
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}
