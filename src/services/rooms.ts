import { getSupabase } from '@/lib/supabase'
import { isMissingFromDatabase, toFailure, type Failure, type Result } from './failures'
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
  /** What's played in it: the card game, or Tic-tac-toe (only between matches). */
  game: RoomGame
  status: 'active' | 'closed'
  createdAt: string
  closedAt: string | null
}

export type RoomGame = 'cards' | 'tic_tac_toe'

const MOST_RECENT = 50
const COLUMNS =
  'id, invitationId:invitation_id, playerOneId:player_one_id, status, createdAt:created_at, closedAt:closed_at'

/** Whether the database has game_rooms.game: unknown until it is first asked. */
let hasGameColumn: boolean | null = null

/** This player's rooms: open ones first, then newest first. */
export async function getRooms(): Promise<Result<Room[]>> {
  const newest = (columns: string) =>
    getSupabase()
      .from('game_rooms')
      .select(columns)
      .order('status')
      .order('created_at', { ascending: false })
      .limit(MOST_RECENT)
      .overrideTypes<RoomRow[], { merge: false }>()

  // A database without Tic-tac-toe yet only has card games. Once it has said so, it isn't asked
  // again until the app is reloaded, since the rooms are read again every few seconds.
  const askForGame = hasGameColumn !== false
  let result = askForGame ? await newest(`${COLUMNS}, game`) : await newest(COLUMNS)
  if (askForGame && result.error && isMissingFromDatabase(result.error)) {
    hasGameColumn = false
    result = await newest(COLUMNS)
  }
  const { data, error, status } = result

  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data.map((row) => ({
      ...row,
      status: row.status as Room['status'],
      game: row.game === 'tic_tac_toe' ? 'tic_tac_toe' : 'cards',
    })),
    failure: null,
  }
}

interface RoomRow {
  id: string
  invitationId: string | null
  playerOneId: string
  status: string
  createdAt: string
  closedAt: string | null
  game?: string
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
