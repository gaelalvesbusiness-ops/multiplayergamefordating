import { useTranslation } from '@/hooks/useTranslation'
import { getTurn, type CardGame } from '@/services/cardGame'

/** How far through the deck the players are. */
export function TurnProgress({ game }: { game: CardGame }) {
  const { t } = useTranslation()
  const { completedTurns } = game
  const deckSize = game.deckSize ?? 0

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <p className="font-display text-lg font-bold text-white">
          {t('cardGame.progress.turn', { turn: getTurn(game), total: deckSize })}
        </p>
        <p className="text-velvet-200">
          {t('cardGame.progress.completed', { count: completedTurns })}
        </p>
      </div>
      <div
        role="progressbar"
        aria-label={t('cardGame.progress.label')}
        aria-valuemin={0}
        aria-valuemax={deckSize}
        aria-valuenow={completedTurns}
        className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10 ring-1 ring-white/5"
      >
        <div
          style={{ width: `${deckSize > 0 ? (completedTurns / deckSize) * 100 : 0}%` }}
          className="h-full rounded-full passion-gradient shadow-glow transition-[width] duration-700"
        />
      </div>
    </div>
  )
}
