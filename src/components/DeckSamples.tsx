import { useId, useState } from 'react'
import { cardCategories } from '@/components/cardGame/cardCategories'
import { useTranslation } from '@/hooks/useTranslation'
import type { MessageKey } from '@/i18n/types'
import { cn } from '@/lib/cn'

type Sample = { category: keyof typeof cardCategories; text: MessageKey }

/** Some of the deck's real cards. */
const questions: Sample[] = [
  { category: 'question', text: 'home.ribbon.cards.compliment' },
  { category: 'question', text: 'home.ribbon.cards.badDecision' },
  { category: 'question', text: 'home.ribbon.cards.hiddenTalent' },
  { category: 'question', text: 'home.ribbon.cards.firstImpression' },
  { category: 'question', text: 'home.ribbon.cards.courage' },
]
const challenges: Sample[] = [
  { category: 'challenge', text: 'home.ribbon.cards.toast' },
  { category: 'challenge', text: 'home.ribbon.cards.secretSignal' },
  { category: 'challenge', text: 'home.ribbon.cards.threeCompliments' },
  { category: 'challenge', text: 'home.ribbon.cards.straightFace' },
  { category: 'challenge', text: 'home.ribbon.cards.story' },
]

/** Two questions and a challenge, different on each visit. */
function pickSamples(): Sample[] {
  const shuffled = [...questions].sort(() => Math.random() - 0.5)
  const challenge = challenges[Math.floor(Math.random() * challenges.length)] ?? challenges[0]
  return [shuffled[0], challenge, shuffled[1]].filter((sample): sample is Sample => !!sample)
}

/** A few cards from the deck, laid out side by side. Nothing moves. */
export function DeckSamples({ className }: { className?: string }) {
  const { t } = useTranslation()
  const headingId = useId()
  const [samples] = useState(pickSamples)

  return (
    <section aria-labelledby={headingId} className={className}>
      <h2
        id={headingId}
        className="flex items-center gap-3 text-sm font-semibold tracking-[0.14em] text-champagne uppercase min-[25rem]:tracking-[0.2em]"
      >
        <span aria-hidden className="h-px w-8 shrink-0 bg-champagne/70" />
        {t('home.ribbon.title')}
      </h2>
      <ul className="mt-5 grid gap-3 sm:grid-cols-3 sm:gap-4">
        {samples.map(({ category, text }) => {
          const { label, icon: Icon, color, chip } = cardCategories[category]
          return (
            <li key={text} className="rounded-card gold-frame p-px shadow-card">
              <div
                className={cn(
                  'flex h-full flex-col gap-3 rounded-[calc(var(--radius-card)-1px)] bg-ivory p-4 sm:p-5',
                  color,
                )}
              >
                <p
                  className={cn(
                    'inline-flex items-center gap-1.5 self-start rounded-full px-2.5 py-1 text-xs leading-none font-semibold tracking-[0.08em] text-white uppercase',
                    chip,
                  )}
                >
                  <Icon aria-hidden className="size-3.5" />
                  {t(label)}
                </p>
                <p className="font-display text-lg leading-snug font-medium text-balance text-ink">
                  {t(text)}
                </p>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
