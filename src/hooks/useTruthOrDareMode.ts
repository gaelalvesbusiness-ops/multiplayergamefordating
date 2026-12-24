import { useCallback, useEffect, useState } from 'react'
import { getTruthOrDareMode, type GameMode } from '@/services/truthOrDare'

/**
 * How a Verdade ou Desafio game is played now: with answers written here, at a distance, or aloud,
 * together. Read again whenever the game changes (`version`): either player saying where they are
 * changes it. Null while it's read, and when the database doesn't have answers: the game is then
 * played as before.
 */
export function useTruthOrDareMode(
  gameId: string,
  version: string | null,
  /**
   * Whether answers are on for this player (get_feature_availability). False: nothing is read.
   * Null while that is still being read: the mode is read meanwhile, so it isn't late.
   */
  enabled: boolean | null = true,
): { mode: GameMode | null; ready: boolean; reload: () => void } {
  const [loaded, setLoaded] = useState<{ gameId: string; mode: GameMode | null } | null>(null)
  // Goes up to read it again now, after the player's own change.
  const [asked, setAsked] = useState(0)

  // Whether to read it: once the feature list comes, true stays true, so it isn't read twice.
  const wanted = enabled !== false

  useEffect(() => {
    if (version === null || !wanted) return
    let outdated = false
    void getTruthOrDareMode(gameId).then(({ data, failure }) => {
      if (outdated) return
      if (!failure) setLoaded({ gameId, mode: data })
      // A failed reading keeps what was there, or, the first time, plays as before (the database
      // refuses what doesn't fit): the next change reads it again.
      else setLoaded((before) => (before?.gameId === gameId ? before : { gameId, mode: null }))
    })
    return () => {
      outdated = true
    }
  }, [gameId, version, asked, wanted])

  const reload = useCallback(() => setAsked((count) => count + 1), [])
  const off = !wanted
  const current = loaded?.gameId === gameId
  // ready: known, read or not needed. Until then, nothing that depends on it should be offered.
  return { mode: !off && current ? loaded.mode : null, ready: off || current, reload }
}
