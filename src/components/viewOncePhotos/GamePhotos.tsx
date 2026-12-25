import { useCallback, useEffect, useState } from 'react'
import { findPrompt } from '@/content/truthOrDare'
import { useTranslation } from '@/hooks/useTranslation'
import { useTruthOrDare } from '@/hooks/useTruthOrDare'
import { getGamePhotos, TRUTH_OR_DARE_PHOTO_ACTIONS, type GamePhoto } from '@/services/photos'
import type { TruthOrDareGame } from '@/services/truthOrDare'
import { PhotoList } from './PhotoList'

/**
 * Verdade ou Desafio's view-once photos, read again each time the games are: at the same time,
 * not after them (onReading, in useTruthOrDare.ts), so a new photo shows one request sooner. The
 * reading itself is the same checked function as before. Nothing shows until there's a photo.
 */
export function GamePhotos({ game }: { game: TruthOrDareGame }) {
  const { language } = useTranslation()
  const { onReading } = useTruthOrDare()
  const [loaded, setLoaded] = useState<{ gameId: string; photos: GamePhoto[] } | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let outdated = false
    let latest = 0
    const read = () => {
      const request = ++latest
      void getGamePhotos(game.id).then(({ data, failure }) => {
        // Only the newest answer is shown.
        if (!outdated && request === latest && !failure && data) {
          setLoaded({ gameId: game.id, photos: data })
        }
      })
    }
    read()
    const stop = onReading(read)
    return () => {
      outdated = true
      stop()
    }
  }, [game.id, version, onReading])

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
