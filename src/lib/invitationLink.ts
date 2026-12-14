import { shareableLink } from '@/lib/platform'
import { paths } from '@/routes/paths'

/*
 * Anyone holding an invitation's token can use it, so tokens are only kept in
 * session storage, which is cleared when the tab closes. Never put one in local
 * storage, in a log, or in the part of an address before the "#".
 */
const RECEIVED_KEY = 'received-invitation'
const SENT_KEY = 'sent-invitations'

/** Browsers don't send what comes after the "#" to the server, which keeps tokens out of its logs. */
export function createInvitationLink(token: string): string {
  return `${shareableLink(paths.invite)}#${token}`
}

/** Reads the token from the end of an invitation link. */
export function readInvitationToken(hash: string): string | null {
  return /^#([\w-]{43})$/.exec(hash)?.[1] ?? null
}

/** Remembers an invitation the visitor has opened, so it's still there after they log in. */
export function rememberReceivedInvitation(token: string) {
  sessionStorage.setItem(RECEIVED_KEY, token)
}

export function getReceivedInvitation(): string | null {
  return sessionStorage.getItem(RECEIVED_KEY)
}

export function forgetReceivedInvitation() {
  sessionStorage.removeItem(RECEIVED_KEY)
}

/** Remembers an invitation the player has made, so they can copy its link again. */
export function rememberSentInvitation(id: string, token: string) {
  sessionStorage.setItem(SENT_KEY, JSON.stringify({ ...readSentInvitations(), [id]: token }))
}

export function getSentInvitation(id: string): string | undefined {
  return readSentInvitations()[id]
}

export function forgetSentInvitations() {
  sessionStorage.removeItem(SENT_KEY)
}

function readSentInvitations(): Record<string, string> {
  return JSON.parse(sessionStorage.getItem(SENT_KEY) ?? '{}') as Record<string, string>
}
