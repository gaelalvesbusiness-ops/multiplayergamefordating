import { Pause, Play } from 'lucide-react'
import { useState } from 'react'
import { cardCategories } from '@/components/cardGame/cardCategories'
import { useTranslation } from '@/hooks/useTranslation'
import type { MessageKey } from '@/i18n/types'
import { cn } from '@/lib/cn'

/** Some of the deck's real cards, questions and challenges in turn. */
const cards: { category: keyof typeof cardCategories; text: MessageKey }[] = [
  { category: 'question', text: 'home.ribbon.cards.compliment' },
  { category: 'challenge', text: 'home.ribbon.cards.toast' },
  { category: 'question', text: 'home.ribbon.cards.badDecision' },
  { category: 'challenge', text: 'home.ribbon.cards.secretSignal' },
  { category: 'question', text: 'home.ribbon.cards.hiddenTalent' },
  { category: 'challenge', text: 'home.ribbon.cards.threeCompliments' },
  { category: 'question', text: 'home.ribbon.cards.firstImpression' },
  { category: 'challenge', text: 'home.ribbon.cards.straightFace' },
  { category: 'question', text: 'home.ribbon.cards.courage' },
  { category: 'challenge', text: 'home.ribbon.cards.story' },
]

/**
 * A ribbon of cards from the deck that keeps sliding past, right across the screen, for the home
 * page. It stops while the mouse is over it or something in it has focus, and has a button to stop
 * it for good. Still for people who ask for less motion.
 */
export function CardRibbon({ className }: { className?: string }) {
  const [paused, setPaused] = useState(false)
  const { t } = useTranslation()

  return (
    <section
      aria-labelledby="card-ribbon-title"
      className={cn('group relative left-1/2 w-screen -translate-x-1/2', className)}
    >
      <h2 id="card-ribbon-title" className="sr-only">
        {t('home.ribbon.title')}
      </h2>

      <div className="-rotate-2 overflow-hidden border-y border-white/15 bg-velvet-950/30 [mask-image:linear-gradient(90deg,transparent,black_7%,black_93%,transparent)] py-3">
        {/* Drawn twice, so the second copy fills in as the first slides away. */}
        <div
          className={cn(
            'flex w-max group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused] motion-safe:animate-marquee',
            paused && '[animation-play-state:paused]',
          )}
        >
          {[false, true].map((copy) => (
            <ul key={String(copy)} aria-hidden={copy || undefined} className="flex">
              {cards.map((card, index) => (
                <li key={card.text} className="w-68 shrink-0 px-2 py-2">
                  <MiniCard {...card} lean={index % 2 === 0 ? '-rotate-1' : 'rotate-1'} />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      <button
        type="button"
        aria-pressed={paused}
        aria-label={t('home.ribbon.pauseLabel')}
        title={paused ? t('home.ribbon.resume') : t('home.ribbon.pause')}
        onClick={() => setPaused(!paused)}
        // Below the ribbon on phones, where it would cover the cards; at its faded end on wider screens.
        className="absolute top-full right-5 mt-2 hidden size-11 cursor-pointer place-items-center rounded-full bg-velvet-950/80 text-white shadow-card ring-1 ring-white/30 backdrop-blur-md transition hover:bg-velvet-800 motion-safe:grid md:top-1/2 md:right-8 md:mt-0 md:-translate-y-1/2"
      >
        {paused ? (
          <Play aria-hidden className="size-5 fill-current" />
        ) : (
          <Pause aria-hidden className="size-5 fill-current" />
        )}
      </button>
    </section>
  )
}

function MiniCard({
  category,
  text,
  lean,
}: {
  category: keyof typeof cardCategories
  text: MessageKey
  lean: string
}) {
  const { t } = useTranslation()
  const { label, icon: Icon, frame, chip } = cardCategories[category]

  return (
    <div
      className={cn(
        'h-full rounded-card bg-linear-to-br p-[3px] shadow-glow transition duration-300 hover:-translate-y-1 hover:rotate-0',
        frame,
        lean,
      )}
    >
      <div className="flex h-full flex-col gap-3 rounded-[calc(var(--radius-card)-3px)] bg-ivory p-4">
        <p
          className={cn(
            'inline-flex items-center gap-1.5 self-start rounded-full px-2.5 py-1 font-display text-sm leading-none font-bold text-white',
            chip,
          )}
        >
          <Icon aria-hidden className="size-4" />
          {t(label)}
        </p>
        <p className="font-display text-lg leading-snug font-bold text-balance text-ink">
          {t(text)}
        </p>
      </div>
    </div>
  )
}
