import { useTruthOrDare } from '@/hooks/useTruthOrDare'
import { useTranslation } from '@/hooks/useTranslation'
import { newTruthOrDareFromRoomPath, newTruthOrDarePath, truthOrDarePath } from '@/routes/paths'
import { isTruthOrDareOver } from '@/services/truthOrDare'
import { ButtonLink } from '../ui/Button'
import { Card } from '../ui/Card'
import { TruthOrDareMedallion } from './TruthOrDareMedallion'

type TruthOrDareOptionProps =
  /** A match or a friend, by their player id. */
  | { partnerId: string; username: string; roomId?: never }
  /** The other player in a room, whose id the room doesn't give. */
  | { roomId: string; partnerId?: never; username?: never }

/**
 * Verdade ou Desafio on a match's page or in a room: starts a game with the other player, or
 * opens the one they already have. Only once the game is switched on and the player can use it.
 */
export function TruthOrDareOption(props: TruthOrDareOptionProps) {
  const { t } = useTranslation()
  const { state } = useTruthOrDare()
  if (state.status !== 'ready') return null

  const open = state.games.find(
    (game) =>
      !isTruthOrDareOver(game.status) &&
      (props.partnerId ? game.partner.id === props.partnerId : game.roomId === props.roomId),
  )
  const to = open
    ? truthOrDarePath(open.id)
    : props.partnerId
      ? newTruthOrDarePath(props.partnerId)
      : newTruthOrDareFromRoomPath(props.roomId ?? '')

  return (
    <section aria-labelledby="truth-or-dare-option-heading">
      <Card className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <TruthOrDareMedallion />
        <div className="min-w-0 flex-1">
          <h2 id="truth-or-dare-option-heading" className="font-display text-xl font-semibold">
            {t('truthOrDare.name')}
          </h2>
          <p className="mt-0.5 text-ink-muted">{t('truthOrDare.play.text')}</p>
        </div>
        <ButtonLink
          to={to}
          size="sm"
          className="shrink-0"
          aria-label={
            !open && props.username
              ? t('truthOrDare.option.startName', { username: props.username })
              : undefined
          }
        >
          {open ? t('truthOrDare.option.open') : t('truthOrDare.option.start')}
        </ButtonLink>
      </Card>
    </section>
  )
}
