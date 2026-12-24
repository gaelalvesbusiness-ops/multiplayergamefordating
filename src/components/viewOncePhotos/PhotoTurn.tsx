import { useFeatures } from '@/hooks/useFeatures'
import { useTranslation } from '@/hooks/useTranslation'
import { sendPhoto } from '@/services/photos'
import type { TruthOrDareGame, TruthOrDareTurn } from '@/services/truthOrDare'
import { PhotoCapture } from './PhotoCapture'

/**
 * A photo turn, for the player whose turn it is: take the photo with the private camera (when its
 * switch is on), or choose one, see it as the other player will, and send it. Sending ends the
 * turn. Until then the photo is only in this screen's memory.
 */
export function PhotoTurn({
  game,
  turn,
  onSent,
}: {
  game: TruthOrDareGame
  turn: TruthOrDareTurn
  onSent: () => Promise<void>
}) {
  const { t } = useTranslation()
  const { features } = useFeatures()
  const username = game.partner.username

  return (
    <PhotoCapture
      // Decided once the switches are known: the camera is never offered before.
      key={features ? 'known' : 'loading'}
      cameraOffered={features?.privateCamera === true}
      previewNote={t('photos.turn.preview', { username })}
      sendLabel={t('photos.turn.send')}
      onSend={async (photo) => {
        const { failure } = await sendPhoto(game.id, turn.turnNumber, photo.base64)
        if (failure) return failure.message
        await onSent()
        return null
      }}
    />
  )
}
