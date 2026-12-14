import { CircleCheck, DoorOpen, Play } from 'lucide-react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { ConfirmButton } from '@/components/ui/ConfirmButton'
import { useGameAction } from '@/hooks/useGameAction'
import { useTranslation } from '@/hooks/useTranslation'
import { formatDateTime } from '@/lib/dates'
import { finishGame, restartGame, type CardGame } from '@/services/cardGame'
import type { Failure } from '@/services/failures'
import { closeRoom, type Room } from '@/services/rooms'

interface RoomCardProps {
  room: Room
  game: CardGame | null
  catchUp: (failure: Failure | null) => Promise<unknown>
  onClosed: () => Promise<void>
}

/** What's going on in the room, and the ways to end it. */
export function RoomCard({ room, game, catchUp, onClosed }: RoomCardProps) {
  const { t } = useTranslation()
  const { problem, run } = useGameAction(catchUp)
  const closing = useGameAction((failure) => (failure ? catchUp(failure) : onClosed()))
  const message = problem ?? closing.problem

  return (
    <Card className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <GameStatus game={game} />
        <p className="text-sm text-ink-muted">
          {game?.status === 'active' && game.startedAt
            ? t('cardGame.roomCard.startedAt', { date: formatDateTime(game.startedAt) })
            : t('cardGame.roomCard.openedAt', { date: formatDateTime(room.createdAt) })}
        </p>
      </div>

      {message && <Alert>{message}</Alert>}

      <div className="grid gap-2">
        {game?.status === 'active' && (
          <>
            <ConfirmButton
              label={t('cardGame.roomCard.end.label')}
              question={t('cardGame.roomCard.end.question')}
              confirmLabel={t('cardGame.roomCard.end.confirm')}
              keepLabel={t('cardGame.roomCard.keepPlaying')}
              onConfirm={() => run(finishGame(game))}
            />
            <ConfirmButton
              label={t('cardGame.roomCard.restart.label')}
              question={t('cardGame.roomCard.restart.question')}
              confirmLabel={t('cardGame.roomCard.restart.confirm')}
              keepLabel={t('cardGame.roomCard.keepPlaying')}
              onConfirm={() => run(restartGame(game))}
            />
          </>
        )}
        <ConfirmButton
          label={t('cardGame.roomCard.close.label')}
          question={t('cardGame.roomCard.close.question')}
          confirmLabel={t('cardGame.roomCard.close.confirm')}
          keepLabel={t('cardGame.roomCard.close.keep')}
          onConfirm={() => closing.run(closeRoom(room.id))}
        />
      </div>
    </Card>
  )
}

function GameStatus({ game }: { game: CardGame | null }) {
  const { t } = useTranslation()

  if (game?.status === 'active') {
    return (
      <Badge tone="waiting" icon={Play}>
        {t('cardGame.roomCard.status.playing')}
      </Badge>
    )
  }
  if (game?.status === 'completed') {
    return (
      <Badge tone="good" icon={CircleCheck}>
        {t('cardGame.roomCard.status.ended')}
      </Badge>
    )
  }
  return (
    <Badge tone="good" icon={DoorOpen}>
      {t('cardGame.roomCard.status.open')}
    </Badge>
  )
}
