import { shareableLink } from '@/lib/platform'
import { paths } from '@/routes/paths'

/*
 * Anyone holding an invitation's token can use it, so tokens are only kept in
 * session storage, which is cleared when the tab closes. Never put one in local
 * storage, in a log, or in the part of an address before the "#".
 */
const RECEIVED_KEY = 'received-invitation'
const SENT_KEY = 'sent-invitations'
// Modo Casal's partner links: the same rules.
const RECEIVED_COUPLE_KEY = 'received-couple-link'
const SENT_COUPLE_KEY = 'sent-couple-links'

/**
 * Browsers don't send what comes after the "#" to the server, which keeps tokens out of its logs.
 * A room's invitation unless another page is given: Modo Casal's partner links have their own.
 */
export function createInvitationLink(token: string, path: string = paths.invite): string {
  return `${shareableLink(path)}#${token}`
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

/** Forgets the invitations, and Modo Casal's partner links, the player has made. */
export function forgetSentInvitations() {
  sessionStorage.removeItem(SENT_KEY)
  sessionStorage.removeItem(SENT_COUPLE_KEY)
}

function readSentInvitations(key = SENT_KEY): Record<string, string> {
  return JSON.parse(sessionStorage.getItem(key) ?? '{}') as Record<string, string>
}

/** Remembers a partner link the visitor has opened, so it's still there after they log in. */
export function rememberReceivedCoupleLink(token: string) {
  sessionStorage.setItem(RECEIVED_COUPLE_KEY, token)
}

export function getReceivedCoupleLink(): string | null {
  return sessionStorage.getItem(RECEIVED_COUPLE_KEY)
}

export function forgetReceivedCoupleLink() {
  sessionStorage.removeItem(RECEIVED_COUPLE_KEY)
}

/** Remembers a partner link the player has made, so they can copy it again in this tab. */
export function rememberSentCoupleLink(coupleId: string, token: string) {
  sessionStorage.setItem(
    SENT_COUPLE_KEY,
    JSON.stringify({ ...readSentInvitations(SENT_COUPLE_KEY), [coupleId]: token }),
  )
}

export function getSentCoupleLink(coupleId: string): string | undefined {
  return readSentInvitations(SENT_COUPLE_KEY)[coupleId]
}
