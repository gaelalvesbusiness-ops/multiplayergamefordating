import { getSupabase } from '@/lib/supabase'
import { toFailure, type Failure, type Result } from './failures'
import type { Profile } from './profiles'

/** A private room for two. Players can only ever see rooms they're in. */
export interface Room {
  id: string
  /**
   * The invitation link it came from, or null if it came from a game interaction between two
   * matched players.
   */
  invitationId: string | null
  /** The player who sent the invitation, or asked to play. */
  playerOneId: string
  status: 'active' | 'closed'
  createdAt: string
  closedAt: string | null
}

const MOST_RECENT = 50

/** This player's rooms: open ones first, then newest first. */
export async function getRooms(): Promise<Result<Room[]>> {
  const { data, error, status } = await getSupabase()
    .from('game_rooms')
    .select(
      'id, invitationId:invitation_id, playerOneId:player_one_id, status, createdAt:created_at, closedAt:closed_at',
    )
    .order('status')
    .order('created_at', { ascending: false })
    .limit(MOST_RECENT)

  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data.map((row) => ({ ...row, status: row.status as Room['status'] })),
    failure: null,
  }
}

/** The other player in an open room. Resolves to null if it isn't one of this player's. */
export async function getFriend(roomId: string): Promise<Result<Profile | null>> {
  const { data, error, status } = await getSupabase()
    .rpc('get_friend', { room_id: roomId })
    .maybeSingle()

  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data && { username: data.username, avatarId: data.avatar_id },
    failure: null,
  }
}

/** Closes the room for both players. */
export async function closeRoom(id: string): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('close_room', { room_id: id })
  return error && toFailure(error, status)
}
