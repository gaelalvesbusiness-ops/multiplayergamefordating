import { parseBoard, type Board, type Line, type Mark } from '@/lib/ticTacToe'
import { getSupabase } from '@/lib/supabase'
import { isMissingFromDatabase, toFailure, type Failure, type Result } from './failures'

/**
 * One round of Tic-tac-toe between the two players in a room. The database is the referee: it
 * checks every move, and decides who won. The app only shows what it says.
 *
 * - waiting: made when the request was accepted, until both players have come in
 * - active: being played
 * - completed: someone won; draw: the board filled up
 * - abandoned: a player left, was blocked or suspended, or deleted their account, partway through
 * - cancelled: it ended before it began
 */
export type TicTacToeStatus =
  'waiting' | 'active' | 'completed' | 'draw' | 'abandoned' | 'cancelled'

const STATUSES: TicTacToeStatus[] = [
  'waiting',
  'active',
  'completed',
  'draw',
  'abandoned',
  'cancelled',
]

export interface TicTacToeGame {
  id: string
  roomId: string
  /** 1 for the first game in the room, then one more for each rematch. */
  round: number
  playerXId: string
  playerOId: string
  board: Board
  moveCount: number
  status: TicTacToeStatus
  xJoined: boolean
  oJoined: boolean
  winnerId: string | null
  winningLine: Line | null
  /** Who left, if someone did. */
  endedBy: string | null
  xWantsRematch: boolean
  oWantsRematch: boolean
  startedAt: string | null
  finishedAt: string | null
}

export function isOver(game: Pick<TicTacToeGame, 'status'>): boolean {
  return game.status !== 'waiting' && game.status !== 'active'
}

/** The mark a player plays with, or null if they're not in this game. */
export function markOf(game: TicTacToeGame, playerId: string): Mark | null {
  if (game.playerXId === playerId) return 'x'
  if (game.playerOId === playerId) return 'o'
  return null
}

const COLUMNS =
  'id, room_id, round, player_x_id, player_o_id, board, move_count, status, x_joined, o_joined, winner_id, winning_line, ended_by, x_wants_rematch, o_wants_rematch, started_at, finished_at'

/** The latest game in a room. Null if there's none, or if the database doesn't have the game yet. */
export async function getTicTacToeGame(roomId: string): Promise<Result<TicTacToeGame | null>> {
  const { data, error, status } = await getSupabase()
    .from('tic_tac_toe_games')
    .select(COLUMNS)
    .eq('room_id', roomId)
    .order('round', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error && isMissingFromDatabase(error)) return { data: null, failure: null }
  if (error) return { data: null, failure: toFailure(error, status) }
  if (!data) return { data: null, failure: null }

  const state = STATUSES.find((known) => known === data.status)
  const line = data.winning_line
  return {
    data: {
      id: data.id,
      roomId: data.room_id,
      round: data.round,
      playerXId: data.player_x_id,
      playerOId: data.player_o_id,
      board: parseBoard(data.board),
      moveCount: data.move_count,
      // A newer database may have states this app doesn't know: shown as over.
      status: state ?? 'abandoned',
      xJoined: data.x_joined,
      oJoined: data.o_joined,
      winnerId: data.winner_id,
      winningLine: line && line.length === 3 ? [line[0] ?? 0, line[1] ?? 0, line[2] ?? 0] : null,
      endedBy: data.ended_by,
      xWantsRematch: data.x_wants_rematch,
      oWantsRematch: data.o_wants_rematch,
      startedAt: data.started_at,
      finishedAt: data.finished_at,
    },
    failure: null,
  }
}

/** Says this player has come in. The game starts once both have. Saying it again is fine. */
export async function joinTicTacToe(gameId: string): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('join_tic_tac_toe', { game_id: gameId })
  return error && toFailure(error, status)
}

/**
 * Plays a square, 0 to 8 from the top left. `moveNumber` is the move this is, one more than those
 * on the board: a move made on an out-of-date board is refused, and the same move sent twice
 * counts once.
 */
export async function playTicTacToe(
  gameId: string,
  square: number,
  moveNumber: number,
): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('play_tic_tac_toe', {
    game_id: gameId,
    square,
    move_number: moveNumber,
  })
  return error && toFailure(error, status)
}

/** Asks for another game, or takes the request back. It starts when both want it. */
export async function requestRematch(gameId: string, wanted = true): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('request_tic_tac_toe_rematch', {
    game_id: gameId,
    wanted,
  })
  return error && toFailure(error, status)
}
