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

/**
 * Whether the database has game_rooms.game, which Step 5 adds: 'unknown' until it's needed,
 * then 'present' or 'missing' until the app is reloaded.
 *
 * It's only needed for rooms that came from a game interaction (no invitation): a room from an
 * invitation link is always a card room. So a database without Tic-tac-toe is never asked for the
 * column unless a player has such a room, and then once, however many screens ask at the time.
 */
let gameColumn: 'unknown' | 'present' | 'missing' = 'unknown'
/** The question about the column that's on its way, shared by everyone who asks meanwhile. */
let columnCheck: Promise<GameColumnAnswer> | null = null

type GameColumnAnswer =
  { found: true; games: Map<string, RoomGame> } | { found: false } | { failure: Failure }

function newestRooms(columns: string) {
  return getSupabase()
    .from('game_rooms')
    .select(columns)
    .order('status')
    .order('created_at', { ascending: false })
    .limit(MOST_RECENT)
    .overrideTypes<RoomRow[], { merge: false }>()
}

/** The games of these rooms, if the database has the column. Other failures are failures. */
async function askForGames(roomIds: string[]): Promise<GameColumnAnswer> {
  const { data, error, status } = await getSupabase()
    .from('game_rooms')
    .select('id, game')
    .in('id', roomIds)
    .overrideTypes<{ id: string; game: string }[], { merge: false }>()
  if (error && isMissingFromDatabase(error)) return { found: false }
  if (error) return { failure: toFailure(error, status) }
  return { found: true, games: new Map(data.map((row) => [row.id, toGame(row.game)])) }
}

const toGame = (game: string | undefined): RoomGame =>
  game === 'tic_tac_toe' ? 'tic_tac_toe' : 'cards'

/** This player's rooms: open ones first, then newest first. */
export async function getRooms(): Promise<Result<Room[]>> {
  const withGame = gameColumn === 'present'
  let result = await newestRooms(withGame ? `${COLUMNS}, game` : COLUMNS)
  // Only if the database has lost the column since: undone migrations.
  if (withGame && result.error && isMissingFromDatabase(result.error)) {
    gameColumn = 'missing'
    result = await newestRooms(COLUMNS)
  }
  const { data, error, status } = result
  if (error) return { data: null, failure: toFailure(error, status) }

  // Read without the column, but with rooms that could be Tic-tac-toe: ask for their games,
  // unless the database is known not to have the column. It may have become known while this
  // read was on its way, so it's looked at again now.
  let games = new Map<string, RoomGame>()
  const fromInteractions = data.filter((row) => row.invitationId === null).map((row) => row.id)
  if (!withGame && gameColumn !== 'missing' && fromInteractions.length > 0) {
    let answer: GameColumnAnswer
    if (gameColumn === 'present') {
      answer = await askForGames(fromInteractions)
    } else {
      const asking = columnCheck === null
      columnCheck ??= askForGames(fromInteractions).finally(() => {
        columnCheck = null
      })
      answer = await columnCheck
      // Someone else asked about other rooms: the column is there, so ask for these.
      if ('found' in answer && answer.found && !asking) {
        answer = await askForGames(fromInteractions)
      }
    }
    if ('failure' in answer) return { data: null, failure: answer.failure }
    gameColumn = answer.found ? 'present' : 'missing'
    if (answer.found) games = answer.games
  }

  return {
    data: data.map((row) => ({
      ...row,
      status: row.status as Room['status'],
      game: row.game === undefined ? (games.get(row.id) ?? 'cards') : toGame(row.game),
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
