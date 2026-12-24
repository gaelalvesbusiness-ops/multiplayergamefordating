import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'

interface CardDeckProps {
  cardsLeft: number
  /** Whether it's this player's turn to draw: the top card is edged in gold. */
  beckon?: boolean
}

/** The cards that are still to come, face down. */
export function CardDeck({ cardsLeft, beckon = false }: CardDeckProps) {
  const { t } = useTranslation()

  return (
    <div className="grid place-content-center justify-items-center gap-6 rounded-card border border-dashed border-white/15 bg-white/4 p-6">
      <div aria-hidden className="relative aspect-5/7 h-32 short:h-24">
        {[-4, 0, 4].map((offset, index) => (
          <div
            key={offset}
            style={{ translate: `${offset}px ${offset}px`, rotate: `${offset}deg` }}
            className={cn(
              'absolute inset-0 rounded-card border-2 shadow-card transition-colors duration-300 card-back',
              beckon && index === 2 ? 'border-champagne' : 'border-ivory/90',
            )}
          />
        ))}
      </div>
      <p className="rounded-full bg-white/8 px-4 py-1.5 font-semibold text-velvet-100 ring-1 ring-white/12">
        {t('cardGame.cardsLeft', { count: cardsLeft })}
      </p>
    </div>
  )
}
