import { getSupabase } from '@/lib/supabase'
import { isMissingFromDatabase, toFailure, type Result } from './failures'

/**
 * Which of the newer features this player can use now. Each has its own switch in the database,
 * off until the project's owner turns it on, and its own rules about who may use it: the database
 * decides, and refuses anything else whatever the app shows.
 *
 * - `ticTacToe`: playing Tic-tac-toe with a match. Playing against the computer needs nothing.
 * - `aiCompanion`: talking with the AI companion.
 * - `adultArea`: the 18+ area is switched on, and the player can use discovery. Entering it
 *   needs more: see getAreaInfo in experiences.ts.
 */
export interface Features {
  ticTacToe: boolean
  aiCompanion: boolean
  adultArea: boolean
}

export const NO_FEATURES: Features = { ticTacToe: false, aiCompanion: false, adultArea: false }

export async function getFeatures(): Promise<Result<Features>> {
  const { data, error, status } = await getSupabase().rpc('get_feature_availability')
  // A database without them yet has none of them.
  if (error && isMissingFromDatabase(error)) return { data: NO_FEATURES, failure: null }
  if (error) return { data: null, failure: toFailure(error, status) }
  const isOn = (name: string) => data.some((row) => row.feature === name && row.available)
  return {
    data: {
      ticTacToe: isOn('tic_tac_toe'),
      aiCompanion: isOn('ai_companion'),
      adultArea: isOn('adult_area'),
    },
    failure: null,
  }
}
