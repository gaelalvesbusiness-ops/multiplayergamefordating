import { ArrowDown, ArrowUp, ChevronDown, Lock } from 'lucide-react'
import { useId, useState } from 'react'
import { LEVEL_CONTENT, LEVELS, type Level } from '@/content/truthOrDare'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import {
  answerTruthOrDareRaise,
  setTruthOrDareLevel,
  type TruthOrDareGame,
} from '@/services/truthOrDare'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { AreaNote, LevelDots } from './LevelSetup'

/**
 * The level during a game. Either player lowers it at once, alone. Going up is a request the
 * other player answers: yes or not now.
 */
export function LevelControl({
  game,
  onChange,
}: {
  game: TruthOrDareGame
  onChange: () => Promise<void>
}) {
  const { t, language } = useTranslation()
  const panelId = useId()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState<string | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const username = game.partner.username
  const level = game.level
  if (level === null) return null
  const name = (value: Level) => LEVEL_CONTENT[value].name[language]
  const theirRequest = game.proposedLevel !== null && !game.proposedByMe ? game.proposedLevel : null
  const myRequest = game.proposedLevel !== null && game.proposedByMe ? game.proposedLevel : null

  async function run(
    action: string,
    request: () => Promise<{ failure: { message: string } | null }>,
  ) {
    setBusy(action)
    setProblem(null)
    const { failure } = await request()
    setBusy(null)
    if (failure) setProblem(failure.message)
    else setOpen(false)
    await onChange()
  }

  return (
    <Card className="grid gap-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-semibold">
          <LevelDots level={level} />
          {t('truthOrDare.game.level.current', { level: name(level) })}
        </p>
        <Button
          variant="secondary"
          size="sm"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => {
            setOpen(!open)
            setProblem(null)
          }}
        >
          {open ? t('truthOrDare.game.level.close') : t('truthOrDare.game.level.change')}
          <ChevronDown
            aria-hidden
            className={cn('size-4 transition duration-200', open && 'rotate-180')}
          />
        </Button>
      </div>

      {theirRequest !== null && (
        <div
          role="status"
          className="grid gap-3 rounded-control bg-ivory-tint p-4 ring-1 ring-ivory-edge"
        >
          <p className="font-semibold">
            {t('truthOrDare.game.level.request', { username, level: name(theirRequest) })}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              size="sm"
              loading={busy === 'accept'}
              disabled={busy !== null}
              onClick={() => void run('accept', () => answerTruthOrDareRaise(game.id, true))}
            >
              {t('truthOrDare.game.level.requestAccept')}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              loading={busy === 'refuse'}
              disabled={busy !== null}
              onClick={() => void run('refuse', () => answerTruthOrDareRaise(game.id, false))}
            >
              {t('truthOrDare.game.level.requestDecline')}
            </Button>
          </div>
        </div>
      )}

      {myRequest !== null && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-control bg-ivory-tint p-4 ring-1 ring-ivory-edge">
          <p role="status">
            {t('truthOrDare.game.level.asked', { username, level: name(myRequest) })}
          </p>
          <Button
            variant="secondary"
            size="sm"
            loading={busy === 'takeBack'}
            disabled={busy !== null}
            onClick={() => void run('takeBack', () => setTruthOrDareLevel(game.id, level))}
          >
            {t('truthOrDare.game.level.takeBack')}
          </Button>
        </div>
      )}

      {problem && <Alert>{problem}</Alert>}

      {open && (
        <div id={panelId} className="grid gap-3 motion-safe:animate-rise">
          <ul className="grid gap-2">
            {LEVELS.map((choice) => {
              const locked = choice > game.maxLevel
              const lower = choice < level
              const blocked = !lower && theirRequest !== null
              return (
                <li
                  key={choice}
                  className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-control bg-white/70 p-3 ring-1 ring-ivory-edge"
                >
                  <span className="grid min-w-0 flex-1 basis-48 gap-0.5">
                    <span className="flex items-center gap-2 font-semibold">
                      <LevelDots level={choice} />
                      {name(choice)}
                    </span>
                    <span className="text-sm text-ink-muted">
                      {LEVEL_CONTENT[choice].description[language]}
                    </span>
                  </span>
                  {choice === level ? (
                    <span className="text-sm font-semibold text-ink-muted">
                      {t('truthOrDare.game.level.same')}
                    </span>
                  ) : locked ? (
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted">
                      <Lock aria-hidden className="size-3.5" />
                      {t('truthOrDare.game.level.locked')}
                    </span>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      loading={busy === `level-${choice}`}
                      disabled={busy !== null || blocked || choice === myRequest}
                      onClick={() =>
                        void run(`level-${choice}`, () => setTruthOrDareLevel(game.id, choice))
                      }
                    >
                      {lower ? (
                        <ArrowDown aria-hidden className="size-4" />
                      ) : (
                        <ArrowUp aria-hidden className="size-4" />
                      )}
                      {lower
                        ? t('truthOrDare.game.level.lower', { level: name(choice) })
                        : t('truthOrDare.game.level.raise', { level: name(choice) })}
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>
          <p className="text-sm text-ink-muted">
            {t('truthOrDare.game.level.lowerHint')}{' '}
            {theirRequest !== null
              ? t('truthOrDare.game.level.pendingOther', { username })
              : t('truthOrDare.game.level.raiseHint', { username })}
          </p>
          <AreaNote game={game} />
        </div>
      )}
    </Card>
  )
}
