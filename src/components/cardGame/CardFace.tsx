import { useEffect, useRef } from 'react'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { burstFrom, effectColours } from '@/lib/effects'
import { cardText, type GameCard } from '@/services/cardGame'
import { cardCategories } from './cardCategories'

/**
 * A card from the deck, face up, in a frame of its category's colours. It flips over as it arrives,
 * throws off a few hearts and sparkles, and catches the light.
 */
export function CardFace({ card }: { card: GameCard }) {
  const { t, language } = useTranslation()
  const { label, icon: Icon, color, frame, chip } = cardCategories[card.category]
  const ref = useRef<HTMLDivElement>(null)

  // As the flip ends, from the card's edges. Measured then, because mid-flip the card is edge-on.
  // The card is drawn again for each new card, so this runs once per card.
  useEffect(() => {
    const timer = setTimeout(() => {
      burstFrom(ref.current, {
        fromEdge: true,
        count: 14,
        distance: 90,
        sizes: [16, 26],
        colours: effectColours[card.category],
      })
    }, 450)
    return () => clearTimeout(timer)
  }, [card.category])

  return (
    <div
      ref={ref}
      className={cn(
        'shine-pass relative grid rounded-card bg-linear-to-br p-[3px] shadow-glow-lg [--shine-colour:rgb(255_190_110/0.55)] motion-safe:animate-flip',
        frame,
      )}
    >
      <div className="relative grid overflow-hidden rounded-[calc(var(--radius-card)-3px)] bg-ivory p-3">
        {/* Soft glows in the category's colour. */}
        <div
          aria-hidden
          className={cn(
            'pointer-events-none absolute -top-20 -right-20 size-56 rounded-full bg-current opacity-15 blur-2xl',
            color,
          )}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -left-16 size-56 rounded-full bg-champagne opacity-25 blur-2xl"
        />
        <div
          className={cn(
            'relative grid grid-rows-[auto_1fr_auto] gap-4 rounded-control border-2 border-current/15 p-4',
            color,
          )}
        >
          <p
            className={cn(
              'inline-flex items-center gap-2 justify-self-start rounded-full px-3 py-1.5 font-display text-base leading-none font-bold text-white shadow-glow',
              chip,
            )}
          >
            <Icon aria-hidden className="size-5 shrink-0" />
            {t(label)}
          </p>
          <p className="self-center text-center font-display text-2xl leading-snug font-bold text-balance text-ink md:text-3xl">
            {cardText(card, language)}
          </p>
          <Icon aria-hidden className="size-5 rotate-180 justify-self-end opacity-70" />
        </div>
      </div>
    </div>
  )
}
