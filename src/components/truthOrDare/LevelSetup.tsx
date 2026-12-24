import { Check, Lock, ShieldCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { LEVEL_CONTENT, LEVELS, OPEN_LEVEL, type Level } from '@/content/truthOrDare'
import { useFeatures } from '@/hooks/useFeatures'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { paths } from '@/routes/paths'
import { setTruthOrDareLevel, type TruthOrDareGame } from '@/services/truthOrDare'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { TextLink } from '../ui/TextLink'

/**
 * Before the first spin: the player chooses, privately, how far the game may go. The other player
 * never sees it, only that it's been chosen. The game starts once both have, at the lower.
 */
export function LevelSetup({
  game,
  onChange,
}: {
  game: TruthOrDareGame
  onChange: () => Promise<void>
}) {
  const { t, language } = useTranslation()
  const [editing, setEditing] = useState(false)
  const [level, setLevel] = useState<Level>(
    game.myLevel ?? (Math.min(OPEN_LEVEL, game.maxLevel) as Level),
  )
  const [sending, setSending] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const username = game.partner.username

  async function confirm(event: FormEvent) {
    event.preventDefault()
    setSending(true)
    setProblem(null)
    const { failure } = await setTruthOrDareLevel(game.id, level)
    setSending(false)
    if (failure) return setProblem(failure.message)
    setEditing(false)
    await onChange()
  }

  const partner = (
    <p className="text-sm font-semibold text-crimson">
      {game.partnerHasChosen
        ? t('truthOrDare.game.setup.partnerChose', { username })
        : t('truthOrDare.game.setup.partnerChoosing', { username })}
    </p>
  )

  if (game.myLevel !== null && !editing) {
    return (
      <Card className="grid gap-4">
        <h2 className="font-display text-2xl font-semibold">{t('truthOrDare.game.setup.title')}</h2>
        <p className="flex items-start gap-2">
          <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-club" />
          {t('truthOrDare.game.setup.chosen', {
            level: LEVEL_CONTENT[game.myLevel].name[language],
          })}
        </p>
        {partner}
        <Button
          variant="secondary"
          size="sm"
          className="justify-self-start"
          onClick={() => {
            setLevel(game.myLevel ?? level)
            setEditing(true)
          }}
        >
          {t('truthOrDare.game.setup.change')}
        </Button>
      </Card>
    )
  }

  return (
    <Card className="grid gap-5">
      <div>
        <h2 className="font-display text-2xl font-semibold">{t('truthOrDare.game.setup.title')}</h2>
        <p className="mt-1 text-ink-muted">{t('truthOrDare.game.setup.text', { username })}</p>
      </div>
      <form onSubmit={(event) => void confirm(event)} className="grid gap-5">
        <fieldset className="min-w-0">
          <legend className="sr-only">{t('truthOrDare.game.level.heading')}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {LEVELS.map((choice) => (
              <LevelChoice
                key={choice}
                level={choice}
                checked={level === choice}
                locked={choice > game.maxLevel}
                onChange={() => setLevel(choice)}
              />
            ))}
          </div>
        </fieldset>
        <AreaNote game={game} />
        {partner}
        {problem && <Alert>{problem}</Alert>}
        <Button type="submit" loading={sending} className="justify-self-start">
          <Check aria-hidden className="size-5" />
          {t('truthOrDare.game.setup.confirm')}
        </Button>
      </form>
    </Card>
  )
}

/** One level, as a card that can be chosen: its name and what it holds. */
function LevelChoice({
  level,
  checked,
  locked,
  onChange,
}: {
  level: Level
  checked: boolean
  locked: boolean
  onChange: () => void
}) {
  const { t, language } = useTranslation()
  const content = LEVEL_CONTENT[level]
  return (
    <label
      className={cn(
        'flex items-start gap-3 rounded-card p-4 ring-1 transition has-focus-visible:ring-4 has-focus-visible:ring-champagne',
        locked
          ? 'cursor-not-allowed bg-ivory-tint text-ink-muted ring-ivory-edge'
          : 'cursor-pointer bg-white/70',
        !locked && (checked ? 'ring-2 ring-crimson' : 'ring-ivory-edge hover:ring-crimson/40'),
      )}
    >
      <input
        type="radio"
        name="level"
        checked={checked}
        disabled={locked}
        onChange={onChange}
        className="mt-1 size-5 shrink-0 accent-crimson"
      />
      <span className="grid min-w-0 gap-0.5">
        <span className="flex flex-wrap items-center gap-x-2 font-semibold">
          <LevelDots level={level} />
          {content.name[language]}
        </span>
        <span className="text-sm text-ink-muted">{content.description[language]}</span>
        {locked && (
          <span className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold">
            <Lock aria-hidden className="size-3.5" />
            {t('truthOrDare.game.level.locked')}
          </span>
        )}
      </span>
    </label>
  )
}

/** Four small marks, as many filled as the level. */
export function LevelDots({ level, className }: { level: Level; className?: string }) {
  return (
    <span aria-hidden className={cn('inline-flex gap-0.5', className)}>
      {LEVELS.map((mark) => (
        <span
          key={mark}
          className={cn(
            'size-1.5 rounded-full',
            mark <= level ? 'bg-crimson' : 'bg-crimson/20 ring-1 ring-crimson/25',
          )}
        />
      ))}
    </span>
  )
}

/** Why the two highest levels can't be chosen, and where to go to change that. */
export function AreaNote({ game }: { game: TruthOrDareGame }) {
  const { t } = useTranslation()
  const { features } = useFeatures()
  if (game.maxLevel >= 4) return null
  return (
    <p className="text-sm text-ink-muted">
      {t('truthOrDare.game.level.lockedNote')}
      {features?.adultArea && (
        <>
          {' '}
          <TextLink to={paths.area}>{t('truthOrDare.game.level.lockedLink')}</TextLink>
        </>
      )}
    </p>
  )
}
