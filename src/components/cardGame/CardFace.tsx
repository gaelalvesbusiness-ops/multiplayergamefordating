import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { cardText, type GameCard } from '@/services/cardGame'
import { cardCategories } from './cardCategories'

/**
 * A card from the deck, face up: ivory, with a thin gold edge and its category's colour. It turns
 * over as it arrives, unless the device asks for less motion.
 */
export function CardFace({ card }: { card: GameCard }) {
  const { t, language } = useTranslation()
  const { label, icon: Icon, color, chip } = cardCategories[card.category]

  return (
    <div className="relative grid rounded-card gold-frame p-px shadow-glow-lg motion-safe:animate-flip">
      <div className="relative grid rounded-[calc(var(--radius-card)-1px)] bg-ivory p-3">
        <div
          className={cn(
            'relative grid grid-rows-[auto_1fr_auto] gap-4 rounded-control border border-current/20 p-4',
            color,
          )}
        >
          <p
            className={cn(
              'inline-flex items-center gap-2 justify-self-start rounded-full px-3 py-1.5 text-sm leading-none font-semibold tracking-[0.08em] text-white uppercase',
              chip,
            )}
          >
            <Icon aria-hidden className="size-4 shrink-0" />
            {t(label)}
          </p>
          <p className="self-center text-center font-display text-2xl leading-snug font-medium text-balance text-ink md:text-3xl">
            {cardText(card, language)}
          </p>
          <Icon aria-hidden className="size-5 rotate-180 justify-self-end opacity-60" />
        </div>
      </div>
    </div>
  )
}
