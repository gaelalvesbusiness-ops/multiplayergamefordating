import {
  ArrowLeftRight,
  Check,
  Flame,
  Gem,
  Hand,
  Heart,
  HeartHandshake,
  Shuffle,
  Users,
  Wine,
  type LucideIcon,
} from 'lucide-react'
import {
  CATEGORY_CONTENT,
  type Category,
  type OptionId,
  type SpecialCard,
  type SpecialEffect,
  type StandardCard,
} from '@/content/seductionCards'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { Flames } from './Flames'

const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  romance: Heart,
  flirt: Wine,
  provocative: Flame,
  couples: HeartHandshake,
}

const SPECIAL_ICONS: Record<SpecialEffect, LucideIcon> = {
  swap_turn: ArrowLeftRight,
  partner_choice: Hand,
  surprise_question: Shuffle,
  wild_card: Gem,
  pair_challenge: Users,
}

const OPTION_IDS: OptionId[] = ['a', 'b']

interface SeductionCardProps {
  card: StandardCard
  /** The option chosen, once it has been. */
  chosen: OptionId | null
  /** 2 after Carta coringa: every option is worth double. */
  multiplier: number
  /** Whether this player chooses, and hasn't yet: the options are buttons. */
  canChoose: boolean
  busy?: boolean
  onChoose?: (option: OptionId) => void
}

/**
 * A standard card, face up: ruby, with white type and a thin gold edge, and its two options with
 * "OU" between them. It comes off the deck and turns over in 3D as it arrives, unless the device
 * asks for less motion. Once an option is chosen, it grows and the other one fades.
 */
export function SeductionCard({
  card,
  chosen,
  multiplier,
  canChoose,
  busy = false,
  onChoose,
}: SeductionCardProps) {
  const { t, language } = useTranslation()
  const Icon = CATEGORY_ICONS[card.category]

  return (
    <div className="perspective-[80rem] motion-safe:animate-deal">
      <div className="grid transform-3d motion-safe:animate-turn-over">
        {/* The face. */}
        <div className="col-start-1 row-start-1 grid rounded-card gold-frame p-px shadow-glow-lg backface-hidden">
          <div className="grid gap-3 rounded-[calc(var(--radius-card)-1px)] ruby-card p-3.5 text-white sm:gap-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="inline-flex items-center gap-2 rounded-full bg-black/25 px-3 py-1.5 text-sm leading-none font-semibold tracking-[0.08em] uppercase ring-1 ring-champagne/40">
                <Icon aria-hidden className="size-4 shrink-0 text-champagne" />
                {CATEGORY_CONTENT[card.category].name[language]}
              </p>
              {multiplier > 1 && (
                <p className="rounded-full bg-champagne px-3 py-1 text-sm font-bold text-velvet-950">
                  ×{multiplier}
                </p>
              )}
            </div>

            {OPTION_IDS.map((id, index) => {
              const option = card.options[id]
              const points = option.level * multiplier
              const isChosen = chosen === id
              const content = (
                <>
                  <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    <span className="flex items-center gap-2">
                      <span
                        aria-hidden
                        className={cn(
                          'grid size-7 shrink-0 place-items-center rounded-full font-display text-base font-semibold ring-1',
                          isChosen
                            ? 'bg-wine text-white ring-champagne'
                            : 'bg-black/25 text-champagne ring-champagne/50',
                        )}
                      >
                        {id.toUpperCase()}
                      </span>
                      <span className="sr-only">
                        {t('seductionCards.table.option', { letter: id.toUpperCase() })}:
                      </span>
                      <span
                        className={cn(
                          'text-xs font-semibold tracking-[0.12em] uppercase',
                          isChosen ? 'text-crimson' : 'text-white/80',
                        )}
                      >
                        {t(`seductionCards.table.kinds.${option.kind}`)}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'flex items-center gap-1.5 text-sm font-bold',
                        isChosen ? 'text-wine' : 'text-white',
                      )}
                    >
                      <Flames
                        level={option.level}
                        size="size-3.5"
                        lit={isChosen ? 'fill-crimson text-crimson' : undefined}
                      />
                      {t('seductionCards.points', { count: points })}
                    </span>
                  </span>
                  <span className="mt-2 block text-left font-display text-lg leading-snug font-medium text-balance sm:text-xl">
                    {option.text[language]}
                  </span>
                  {isChosen && (
                    <span className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-club">
                      <Check aria-hidden className="size-4" />
                      {t('seductionCards.table.chosen')}
                    </span>
                  )}
                </>
              )
              const look = cn(
                'block w-full rounded-control p-3.5 transition duration-300 ease-out sm:p-4',
                isChosen
                  ? 'z-10 bg-ivory text-ink shadow-card ring-2 ring-champagne motion-safe:scale-[1.03]'
                  : chosen
                    ? 'bg-black/20 opacity-45 ring-1 ring-white/15 motion-safe:scale-[0.98]'
                    : 'bg-black/20 ring-1 ring-white/20',
              )

              return (
                <div key={id} className="grid gap-3 sm:gap-4">
                  {index === 1 && <Or />}
                  {canChoose && !chosen ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onChoose?.(id)}
                      className={cn(
                        look,
                        'cursor-pointer hover:bg-black/30 hover:ring-champagne/70 focus-visible:ring-champagne active:scale-[0.99] disabled:cursor-wait',
                      )}
                    >
                      {content}
                    </button>
                  ) : (
                    <div className={look}>{content}</div>
                  )}
                </div>
              )
            })}

            <Icon aria-hidden className="size-5 rotate-180 justify-self-end text-champagne/70" />
          </div>
        </div>

        {/* The back, seen only as it turns over. */}
        <div
          aria-hidden
          className="col-start-1 row-start-1 rotate-y-180 rounded-card border-2 border-ivory/90 shadow-glow-lg backface-hidden card-back"
        />
      </div>
    </div>
  )
}

/** Between the two options. */
function Or() {
  const { t } = useTranslation()
  return (
    <p className="flex items-center gap-3 text-champagne">
      <span aria-hidden className="h-px flex-1 bg-linear-to-r from-transparent to-champagne/60" />
      <span className="font-display text-sm font-semibold tracking-[0.35em]">
        {t('seductionCards.table.or')}
      </span>
      <span aria-hidden className="h-px flex-1 bg-linear-to-l from-transparent to-champagne/60" />
    </p>
  )
}

/** A special card, onyx with gold: what it changes for the card that comes with it. */
export function SpecialCardFace({ special }: { special: SpecialCard }) {
  const { t, language } = useTranslation()
  const Icon = SPECIAL_ICONS[special.effect]

  return (
    <div className="rounded-card gold-frame p-px shadow-card motion-safe:animate-deal">
      <div className="flex items-start gap-3 rounded-[calc(var(--radius-card)-1px)] onyx-card p-3.5 text-white sm:p-4">
        <span
          aria-hidden
          className="grid size-11 shrink-0 place-items-center rounded-full bg-champagne/10 text-champagne ring-1 ring-champagne/60"
        >
          <Icon className="size-5" />
        </span>
        <div className="grid min-w-0 gap-0.5">
          <p className="text-xs font-semibold tracking-[0.14em] text-champagne/90 uppercase">
            {t('seductionCards.special.badge')}
          </p>
          <p className="font-display text-xl leading-tight font-semibold text-champagne">
            {special.name[language]}
          </p>
          <p className="text-[0.9375rem] text-white/85">{special.text[language]}</p>
        </div>
      </div>
    </div>
  )
}
