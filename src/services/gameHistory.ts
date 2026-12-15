import { getSupabase } from '@/lib/supabase'
import { isMissingFromDatabase, toFailure, type Result } from './failures'

/** A game two matched players finished together, as the player asking sees it. */
export interface FinishedGame {
  game: 'tic_tac_toe' | 'cards'
  roomId: string
  /** Tic-tac-toe's round in its room. Null for the card game. */
  round: number | null
  /**
   * How it went for the player asking: 'won', 'lost' or 'draw' in Tic-tac-toe; 'completed' for a
   * card game played to the end; 'ended' for a game a player left, or that closing the room ended.
   */
  result: 'won' | 'lost' | 'draw' | 'completed' | 'ended'
  finishedAt: string
}

const GAMES: FinishedGame['game'][] = ['tic_tac_toe', 'cards']
const RESULTS: FinishedGame['result'][] = ['won', 'lost', 'draw', 'completed', 'ended']

/**
 * The newest 20 games finished between the player and their match, newest first. Null when the
 * database doesn't keep a history yet (before Step 7): the app then shows none.
 */
export async function getMatchGameHistory(matchId: string): Promise<Result<FinishedGame[] | null>> {
  const { data, error, status } = await getSupabase().rpc('get_match_game_history', {
    match_id: matchId,
  })
  if (error && isMissingFromDatabase(error)) return { data: null, failure: null }
  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data.flatMap((row) => {
      const game = GAMES.find((known) => known === row.game)
      const result = RESULTS.find((known) => known === row.result)
      // Anything a later database adds is left out.
      if (!game || !result) return []
      return [
        {
          game,
          roomId: row.room_id,
          round: row.round ?? null,
          result,
          finishedAt: row.finished_at,
        },
      ]
    }),
    failure: null,
  }
}
