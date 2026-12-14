import { getSupabase } from '@/lib/supabase'
import { toFailure, type Failure, type Result } from './failures'

export type InvitationStatus = 'pending' | 'accepted' | 'declined' | 'cancelled' | 'expired'

/** An invitation this player has sent. */
export interface Invitation {
  id: string
  status: InvitationStatus
  createdAt: string
  expiresAt: string
}

/** An invitation this player has been sent. */
export interface ReceivedInvitation {
  status: InvitationStatus
  expiresAt: string
  /** They opened a link they made themselves. */
  isOwn: boolean
  /** Only present if they're one of the room's two players. */
  roomId: string | null
}

const MOST_RECENT = 50

/** The invitations this player has sent, newest first. */
export async function getInvitations(): Promise<Result<Invitation[]>> {
  const { data, error, status } = await getSupabase()
    .from('game_invitations')
    .select('id, status, createdAt:created_at, expiresAt:expires_at')
    .order('created_at', { ascending: false })
    .limit(MOST_RECENT)

  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data.map((row) => ({ ...row, status: getStatus(row.status, row.expiresAt) })),
    failure: null,
  }
}

/** The token is the secret part of the link. This is the only time it can be read. */
export async function createInvitation(): Promise<Result<{ id: string; token: string }>> {
  const { data, error, status } = await getSupabase().rpc('create_invitation').single()
  return error ? { data: null, failure: toFailure(error, status) } : { data, failure: null }
}

/** Resolves to null if no invitation has this token. */
export async function checkInvitation(token: string): Promise<Result<ReceivedInvitation | null>> {
  const { data, error, status } = await getSupabase()
    .rpc('check_invitation', { invitation_token: token })
    .maybeSingle()

  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data && {
      status: data.status as InvitationStatus,
      expiresAt: data.expires_at,
      isOwn: data.is_own,
      roomId: data.room_id,
    },
    failure: null,
  }
}

/** Resolves to the id of the new room. */
export async function acceptInvitation(token: string): Promise<Result<string>> {
  const { data, error, status } = await getSupabase().rpc('accept_invitation', {
    invitation_token: token,
  })
  return error ? { data: null, failure: toFailure(error, status) } : { data, failure: null }
}

export async function declineInvitation(token: string): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('decline_invitation', {
    invitation_token: token,
  })
  return error && toFailure(error, status)
}

export async function cancelInvitation(id: string): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('cancel_invitation', { invitation_id: id })
  return error && toFailure(error, status)
}

/** The database doesn't mark invitations as expired. They just stop working. */
function getStatus(status: string, expiresAt: string): InvitationStatus {
  const expired = status === 'pending' && Date.parse(expiresAt) <= Date.now()
  return expired ? 'expired' : (status as InvitationStatus)
}
