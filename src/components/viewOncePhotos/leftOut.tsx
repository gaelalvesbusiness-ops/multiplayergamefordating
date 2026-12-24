import { useTranslation } from '@/hooks/useTranslation'
import type { CardGame } from '@/services/cardGame'
import type { TruthOrDareGame, TruthOrDareTurn } from '@/services/truthOrDare'

/**
 * What the Android and iOS store builds get instead of index.tsx (src/lib/nativeBuild.ts): no
 * camera, no photos and no way to agree to them. Agreeing needs both players, so a native
 * player's games never have the photo on their wheel; if one played a game on the website first,
 * a photo turn here only says to skip it. Cartas da Sedução is played the same without photos:
 * its cards' photos are only ever a suggestion.
 */
export const GamePhotos: (props: { game: TruthOrDareGame }) => null = () => null

export const PhotoConsent: (props: {
  game: TruthOrDareGame
  onChange: () => Promise<void>
}) => null = () => null

export const PhotoTurn: (props: {
  game: TruthOrDareGame
  turn: TruthOrDareTurn
  onSent: () => Promise<void>
}) => React.JSX.Element = () => <LeftOutTurn />

interface Partner {
  id: string
  username: string
}

export const CardPhotoConsent: (props: {
  game: CardGame
  partner: Partner | null
  onChange: () => Promise<unknown>
}) => null = () => null

export const CardGamePhotos: (props: {
  game: CardGame
  partner: Partner | null
  onChange: () => Promise<unknown>
}) => null = () => null

export const CardPhotoChallenge: (props: {
  game: CardGame
  userId: string
  partner: Partner | null
  onSent: () => Promise<unknown>
}) => null = () => null

function LeftOutTurn() {
  const { t } = useTranslation()
  return <p className="text-sm font-semibold text-crimson">{t('photos.leftOut.turn')}</p>
}
