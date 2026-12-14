import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'

interface CardDeckProps {
  cardsLeft: number
  /** Whether it's this player's turn to draw: the deck glows and nudges now and then. */
  beckon?: boolean
}

/** The cards that are still to come, face down. */
export function CardDeck({ cardsLeft, beckon = false }: CardDeckProps) {
  const { t } = useTranslation()

  return (
    <div className="grid place-content-center justify-items-center gap-6 rounded-card border-2 border-dashed border-white/15 bg-white/5 p-6 backdrop-blur-sm">
      <div aria-hidden className="relative aspect-5/7 h-32 motion-safe:animate-float short:h-24">
        {beckon && (
          <div className="absolute -inset-10 rounded-full bg-radial from-flame/50 to-transparent to-70% motion-safe:animate-pulse" />
        )}
        <div className={cn('absolute inset-0', beckon && 'motion-safe:animate-beckon')}>
          {[-4, 0, 4].map((offset) => (
            <div
              key={offset}
              style={{ translate: `${offset}px ${offset}px`, rotate: `${offset}deg` }}
              className={cn(
                'absolute inset-0 rounded-card border-4 border-ivory card-back',
                beckon ? 'shadow-glow-lg' : 'shadow-glow',
              )}
            />
          ))}
        </div>
      </div>
      <p className="rounded-full bg-white/10 px-4 py-1.5 font-semibold text-white ring-1 ring-white/15">
        {t('cardGame.cardsLeft', { count: cardsLeft })}
      </p>
    </div>
  )
}
