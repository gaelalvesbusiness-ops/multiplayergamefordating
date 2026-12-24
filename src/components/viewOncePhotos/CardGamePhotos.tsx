import { Camera, Check, X } from 'lucide-react'
import { useState } from 'react'
import { findStandardCard } from '@/content/seductionCards'
import { useFeatures } from '@/hooks/useFeatures'
import { useTranslation } from '@/hooks/useTranslation'
import { getTurn, type CardGame } from '@/services/cardGame'
import { CARD_GAME_PHOTO_ACTIONS, sendCardGamePhoto, setCardGamePhotos } from '@/services/photos'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { ConsentCard } from './ConsentCard'
import { PhotoCapture } from './PhotoCapture'
import { PhotoList } from './PhotoList'

/**
 * Cartas da Sedução's view-once photos: some cards suggest one, which the player doing the card
 * may send. Never required, never worth points, and the turn is played the same without it. The
 * database says whether photos can be offered at all (game.photos is null while they're switched
 * off), and whether both players have agreed and are verified adults.
 */

interface Partner {
  id: string
  username: string
}

/** Each player's agreement to photos in this game. Shown only while photos could be offered. */
export function CardPhotoConsent({
  game,
  partner,
  onChange,
}: {
  game: CardGame
  partner: Partner | null
  onChange: () => Promise<unknown>
}) {
  const { t, language } = useTranslation()
  const photos = game.photos
  if (!photos?.available || !partner) return null

  return (
    <ConsentCard
      consent={photos}
      username={partner.username}
      intro={t('seductionCards.photo.consentIntro')}
      onText={t('seductionCards.photo.consentOn')}
      ageCheckText={t('seductionCards.photo.consentAgeCheck')}
      change={async (agree) => {
        const { failure } = await setCardGamePhotos(game.id, agree, language)
        await onChange()
        return failure?.message ?? null
      }}
    />
  )
}

/** The game's photos: open one sent to this player (once), decline or report it, or unsend one. */
export function CardGamePhotos({
  game,
  partner,
  onChange,
}: {
  game: CardGame
  partner: Partner | null
  onChange: () => Promise<unknown>
}) {
  const { t, language } = useTranslation()
  if (!game.photos || !partner) return null

  return (
    <PhotoList
      photos={game.photos.photos}
      partner={partner}
      describe={(photo) => {
        const prompt = findStandardCard(photo.cardId)?.photo
        return prompt ? t('seductionCards.photo.forCard', { card: prompt[language] }) : null
      }}
      actions={CARD_GAME_PHOTO_ACTIONS}
      onChange={() => void onChange()}
    />
  )
}

/**
 * The photo the card on screen suggests, for the player doing it, once both agreed: closed until
 * they choose to send one. Taking or choosing it, seeing it and sending it are the same as on
 * Verdade ou Desafio's wheel; sending doesn't end the turn.
 */
export function CardPhotoChallenge({
  game,
  userId,
  partner,
  onSent,
}: {
  game: CardGame
  userId: string
  partner: Partner | null
  onSent: () => Promise<unknown>
}) {
  const { t, language } = useTranslation()
  const { features } = useFeatures()
  const [open, setOpen] = useState(false)
  const turn = game.turn
  const prompt = findStandardCard(turn?.cardId)?.photo
  if (!turn || !prompt || !game.photos?.allowed || !partner) return null
  if (photoSender(game) !== userId) return null

  const turnNumber = getTurn(game)
  const sent = game.photos.photos.some((photo) => photo.turnNumber === turnNumber)

  return (
    <Card className="grid gap-3 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-wine text-champagne ring-1 ring-champagne/40"
        >
          <Camera className="size-5" />
        </span>
        <div className="grid min-w-0 gap-1">
          <h2 className="font-display text-lg font-semibold">{t('seductionCards.photo.title')}</h2>
          <p className="text-ink-muted">
            {t('seductionCards.photo.hint', { prompt: prompt[language] })}
          </p>
          <p className="text-sm text-ink-muted">{t('seductionCards.photo.noPoints')}</p>
        </div>
      </div>

      {sent ? (
        <p role="status" className="flex items-center gap-1.5 text-sm font-semibold text-club">
          <Check aria-hidden className="size-4" />
          {t('seductionCards.photo.sent')}
        </p>
      ) : open ? (
        <>
          <PhotoCapture
            // Decided once the switches are known: the camera is never offered before.
            key={features ? 'known' : 'loading'}
            cameraOffered={features?.seductionCardCamera === true}
            previewNote={t('seductionCards.photo.preview', { username: partner.username })}
            sendLabel={t('seductionCards.photo.send')}
            onSend={async (photo) => {
              const { failure } = await sendCardGamePhoto(game.id, turnNumber, photo.base64)
              if (failure) return failure.message
              setOpen(false)
              await onSent()
              return null
            }}
          />
          <div>
            <Button variant="quiet" size="sm" onClick={() => setOpen(false)}>
              <X aria-hidden className="size-4.5" />
              {t('seductionCards.photo.close')}
            </Button>
          </div>
        </>
      ) : (
        <div>
          <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
            <Camera aria-hidden className="size-4.5" />
            {t('seductionCards.photo.offer')}
          </Button>
        </div>
      )}
    </Card>
  )
}

/** As private.card_photo_sender(): the player doing the card, or after Desafio em dupla, the player whose turn it is. */
function photoSender(game: CardGame): string | null {
  if (game.turn?.actor !== 'partner') return game.currentPlayerId
  return game.currentPlayerId === game.playerOneId ? game.playerTwoId : game.playerOneId
}
