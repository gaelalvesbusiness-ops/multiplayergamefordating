import { Flame, Layers } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { LEVEL_CONTENT, LEVELS } from '@/content/seductionCards'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import type { CardLevel, Deck } from '@/services/cardGame'
import { Flames } from './Flames'

/**
 * Which deck to play, before getting ready: the classic one, or Cartas da Sedução. Choosing a
 * different deck from the other player's asks them to get ready again. Use it inside a Card.
 */
export function DeckChoice({
  deck,
  disabled,
  partnerChoseOther,
  onChange,
}: {
  deck: Deck
  disabled: boolean
  /** The deck the other player is ready for, when it isn't this one. */
  partnerChoseOther: Deck | null
  onChange: (deck: Deck) => void
}) {
  const { t } = useTranslation()
  const name = useId()
  const deckName = (each: Deck) =>
    t(
      each === 'classic'
        ? 'seductionCards.deck.classic.name'
        : 'seductionCards.deck.seduction.name',
    )

  return (
    <fieldset className="grid gap-2" disabled={disabled}>
      <legend className="mb-2 font-display text-lg font-semibold">
        {t('seductionCards.deck.heading')}
      </legend>
      <div className="grid gap-3 sm:grid-cols-2">
        <Choice
          name={name}
          checked={deck === 'classic'}
          onSelect={() => onChange('classic')}
          icon={<Layers className="size-5" />}
          title={deckName('classic')}
          description={t('seductionCards.deck.classic.description')}
        />
        <Choice
          name={name}
          checked={deck === 'seduction'}
          onSelect={() => onChange('seduction')}
          icon={<Flame className="size-5" />}
          title={deckName('seduction')}
          description={t('seductionCards.deck.seduction.description')}
          ruby
        />
      </div>
      {partnerChoseOther && (
        <p role="status" className="text-sm font-semibold text-crimson">
          {t('seductionCards.deck.partnerChose', { deck: deckName(partnerChoseOther) })}
        </p>
      )}
    </fieldset>
  )
}

/**
 * The highest level this player will play Cartas da Sedução at, privately: the game is dealt at
 * the lower of the two players' choices. Provocante needs the 18+ area. Use it inside a Card.
 */
export function LevelChoice({
  level,
  maxLevel,
  disabled,
  partnerChose,
  onChange,
}: {
  level: CardLevel
  maxLevel: CardLevel
  disabled: boolean
  partnerChose: boolean
  onChange: (level: CardLevel) => void
}) {
  const { t, language } = useTranslation()
  const name = useId()

  return (
    <fieldset className="grid gap-2" disabled={disabled}>
      <legend className="mb-1 font-display text-lg font-semibold">
        {t('seductionCards.level.heading')}
      </legend>
      <p className="text-sm text-ink-muted">{t('seductionCards.level.hint')}</p>
      <div className="grid gap-2">
        {LEVELS.map((each) => {
          const unavailable = each > maxLevel
          return (
            <Choice
              key={each}
              name={name}
              checked={level === each}
              unavailable={unavailable}
              onSelect={() => onChange(each)}
              icon={<Flames level={each} lit="fill-crimson text-crimson" />}
              title={LEVEL_CONTENT[each].name[language]}
              description={
                unavailable
                  ? t('seductionCards.level.needsArea')
                  : LEVEL_CONTENT[each].description[language]
              }
              compact
            />
          )
        })}
      </div>
      <p className="text-sm text-ink-muted">
        {t(
          partnerChose
            ? 'seductionCards.level.partnerChose'
            : 'seductionCards.level.partnerChoosing',
        )}
      </p>
    </fieldset>
  )
}

/** One of the choices: a radio button in a card that shows when it's chosen. */
function Choice({
  name,
  checked,
  unavailable = false,
  onSelect,
  icon,
  title,
  description,
  ruby = false,
  compact = false,
}: {
  name: string
  checked: boolean
  unavailable?: boolean
  onSelect: () => void
  icon: ReactNode
  title: string
  description: string
  /** Cartas da Sedução's own colours. */
  ruby?: boolean
  compact?: boolean
}) {
  return (
    <label
      className={cn(
        'relative flex cursor-pointer items-start gap-3 rounded-control ring-1 transition duration-200 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-crimson',
        compact ? 'p-3' : 'p-4',
        ruby ? 'ruby-card text-white' : 'bg-ivory-tint',
        checked
          ? ruby
            ? 'shadow-glow ring-2 ring-champagne'
            : 'ring-2 ring-crimson'
          : ruby
            ? 'ring-wine/40 hover:ring-champagne/70'
            : 'ring-ivory-edge hover:ring-crimson/50',
        unavailable && 'cursor-not-allowed opacity-60',
        'in-disabled:cursor-default',
      )}
    >
      <input
        type="radio"
        name={name}
        checked={checked}
        disabled={unavailable}
        onChange={onSelect}
        className="sr-only"
      />
      <span
        aria-hidden
        className={cn(
          'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ring-2',
          ruby ? 'ring-champagne' : 'ring-crimson',
        )}
      >
        {checked && (
          <span className={cn('size-2.5 rounded-full', ruby ? 'bg-champagne' : 'bg-crimson')} />
        )}
      </span>
      <span className="grid min-w-0 gap-0.5">
        <span className="flex flex-wrap items-center gap-2 font-semibold">
          <span aria-hidden className={cn('shrink-0', ruby ? 'text-champagne' : 'text-crimson')}>
            {icon}
          </span>
          {title}
        </span>
        <span className={cn('text-sm', ruby ? 'text-white/85' : 'text-ink-muted')}>
          {description}
        </span>
      </span>
    </label>
  )
}
