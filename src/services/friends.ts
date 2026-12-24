import { getSupabase } from '@/lib/supabase'
import { isMissingFromDatabase, toFailure, type Failure, type Result } from './failures'

/**
 * Someone the player has played with through an invitation link. Accepting an invitation makes
 * the two friends, for both of them.
 */
export interface Friend {
  /** Their player id. */
  id: string
  username: string
  avatarId: string | null
  friendsSince: string
  /** When their latest room from an invitation opened, or a card game in one started. */
  lastPlayedAt: string
  /** The open room they share, the newest if there's more than one, or null. */
  roomId: string | null
}

/**
 * The player's friends, the one they played with last first. Null when the database doesn't keep
 * friends yet (before add_friends.sql): the app then says it's coming.
 */
export async function getFriends(): Promise<Result<Friend[] | null>> {
  const { data, error, status } = await getSupabase().rpc('get_my_friends')
  if (error && isMissingFromDatabase(error)) return { data: null, failure: null }
  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data.map((row) => ({
      id: row.player_id,
      username: row.username,
      avatarId: row.avatar_id,
      friendsSince: row.friends_since,
      lastPlayedAt: row.last_played_at,
      roomId: row.room_id ?? null,
    })),
    failure: null,
  }
}

/** Takes a friend off both players' lists. Their rooms stay as they are. */
export async function removeFriend(playerId: string): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('remove_friend', { player_id: playerId })
  return error && toFailure(error, status)
}
