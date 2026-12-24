import { paths } from '../routes/paths.ts'

/** The two kinds of invitation link: a room's (friends) and Modo Casal's partner link. */
export type InvitationKind = 'room' | 'couple'

// A token is 32 random bytes in base64url: 43 letters, digits, "-" or "_".
const LINK = /(\S*?)#([\w-]{43})(?![\w-])/
const BARE_TOKEN = /^[\w-]{43}$/

/**
 * Turns what a player pasted into the app page that opens the invitation: a whole link, from the
 * app (`com.multiplayergamefordating.app://app/invite#…`) or a website (`https://…/invite#…`),
 * the message it was shared in, or the token alone (then `assume` says which kind it is).
 * Returns null if it holds no invitation. Only the page and the token are kept: a link's address
 * is never followed, so a pasted link can only open one of these two pages, inside the app.
 */
export function readPastedInvitation(text: string, assume: InvitationKind): string | null {
  const pasted = text.trim()

  const bare = BARE_TOKEN.exec(pasted)
  if (bare) return `${assume === 'couple' ? paths.coupleInvite : paths.invite}#${bare[0]}`

  const link = LINK.exec(pasted)
  if (!link) return null
  const [, address = '', token] = link
  const page = address.replace(/\?.*$/, '').replace(/\/+$/, '').toLowerCase()
  // Modo Casal's page ends with the room invitation's, so it's looked for first.
  if (page.endsWith(paths.coupleInvite)) return `${paths.coupleInvite}#${token}`
  if (page.endsWith(paths.invite)) return `${paths.invite}#${token}`
  return null
}
