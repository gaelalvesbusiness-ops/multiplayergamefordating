import { useCallback, useEffect, useState } from 'react'
import { findPrompt } from '@/content/truthOrDare'
import { useTranslation } from '@/hooks/useTranslation'
import { useTruthOrDare } from '@/hooks/useTruthOrDare'
import { getGamePhotos, TRUTH_OR_DARE_PHOTO_ACTIONS, type GamePhoto } from '@/services/photos'
import type { TruthOrDareGame } from '@/services/truthOrDare'
import { PhotoList } from './PhotoList'

/**
 * Verdade ou Desafio's view-once photos, read again whenever the game changes. Nothing shows
 * until there's a photo.
 */
export function GamePhotos({ game }: { game: TruthOrDareGame }) {
  const { language } = useTranslation()
  const { changes } = useTruthOrDare()
  const [loaded, setLoaded] = useState<{ gameId: string; photos: GamePhoto[] } | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let outdated = false
    void getGamePhotos(game.id).then(({ data, failure }) => {
      if (!outdated && !failure && data) setLoaded({ gameId: game.id, photos: data })
    })
    return () => {
      outdated = true
    }
  }, [game.id, changes, version])

  const reload = useCallback(() => setVersion((count) => count + 1), [])

  return (
    <PhotoList
      photos={loaded?.gameId === game.id ? loaded.photos : []}
      partner={game.partner}
      describe={(photo) => findPrompt(photo.promptId)?.text[language] ?? null}
      actions={TRUTH_OR_DARE_PHOTO_ACTIONS}
      onChange={reload}
    />
  )
}
