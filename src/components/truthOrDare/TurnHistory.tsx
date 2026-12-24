import { Check, SkipForward, X } from 'lucide-react'
import { findActivity } from '@/content/coupleActivities'
import { findPrompt, SEGMENT_CONTENT } from '@/content/truthOrDare'
import { promptText, responseFor } from '@/content/truthOrDare/responses'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { isTurnOver, type TruthOrDareGame, type TruthOrDareTurn } from '@/services/truthOrDare'
import { Card } from '../ui/Card'
import { TruthOrDareMedallion } from './TruthOrDareMedallion'

const OUTCOME_ICONS = { done: Check, skipped: SkipForward, declined: X }

/**
 * The turns played so far, the latest first: who spun, where it stopped, how it ended, and the
 * answers written in it, if any.
 */
export function TurnHistory({
  game,
  turns,
  title,
}: {
  game: TruthOrDareGame
  turns: TruthOrDareTurn[]
  title: string
}) {
  const { t, language } = useTranslation()
  const over = turns.filter(({ status }) => isTurnOver(status)).reverse()
  if (over.length === 0) return null

  return (
    <section aria-labelledby="truth-or-dare-history" className="grid gap-4">
      <h2 id="truth-or-dare-history" className="font-display text-2xl font-semibold text-white">
        {title}
      </h2>
      <Card className="p-0">
        <ol className="divide-y divide-ivory-edge">
          {over.map((turn) => {
            const status = turn.status as 'done' | 'skipped' | 'declined'
            const Icon = OUTCOME_ICONS[status]
            const prompt = findPrompt(turn.promptId)
            const activity = findActivity(turn.activityId)
            return (
              <li key={turn.turnNumber} className="flex gap-3 p-4 sm:p-5">
                <TruthOrDareMedallion segment={turn.segment} size="sm" />
                <div className="grid min-w-0 flex-1 gap-1.5">
                  {/* How it ended sits beside who and what, or under them when there's no room. */}
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
                    <p className="flex flex-wrap items-center gap-x-2 text-sm text-ink-muted">
                      <span className="font-semibold text-ink">
                        {t('truthOrDare.game.history.turn', { turn: turn.turnNumber })}
                      </span>
                      <span aria-hidden>·</span>
                      <span>
                        {turn.byMe ? t('truthOrDare.game.history.you') : game.partner.username}
                      </span>
                      <span aria-hidden>·</span>
                      <span>
                        {SEGMENT_CONTENT[turn.segment].name[language]}
                        {turn.chosenKind && ` · ${SEGMENT_CONTENT[turn.chosenKind].name[language]}`}
                      </span>
                    </p>
                    <span
                      className={cn(
                        'inline-flex h-7 shrink-0 items-center gap-1 rounded-full px-2.5 text-xs font-semibold',
                        status === 'done'
                          ? 'bg-club/10 text-club'
                          : 'bg-ivory-tint text-ink-muted ring-1 ring-ivory-edge',
                      )}
                    >
                      <Icon aria-hidden className="size-3.5" />
                      {t(`truthOrDare.game.result.outcomes.${status}`)}
                    </span>
                  </div>
                  {/* Answers were written only at a distance, where the prompt read as it does there. */}
                  {prompt && (
                    <p className="text-ink">
                      {promptText(prompt, turn.responses.length > 0)[language]}
                    </p>
                  )}
                  {activity && (
                    <p className="text-ink">
                      <span className="font-semibold">{activity.title[language]}</span>
                      {' · '}
                      {activity.text[language]}
                    </p>
                  )}
                  {turn.responses.some(({ hidden, reported }) => !hidden && !reported) && (
                    <ul aria-label={t('responses.history.answers')} className="mt-1 grid gap-1.5">
                      {turn.responses.map((answer) => {
                        if (answer.hidden || answer.reported) return null
                        const choice =
                          prompt && answer.choice !== null
                            ? responseFor(prompt).choices?.[answer.choice - 1]?.[language]
                            : undefined
                        return (
                          <li
                            key={answer.id}
                            className="rounded-control bg-ivory-tint px-3 py-2 text-sm ring-1 ring-ivory-edge"
                          >
                            <span className="font-semibold text-crimson">
                              {answer.byMe
                                ? t('truthOrDare.game.history.you')
                                : game.partner.username}
                              {': '}
                            </span>
                            {choice && <span className="font-semibold">{choice}</span>}
                            {choice && answer.body && ' · '}
                            <span className="wrap-anywhere whitespace-pre-wrap">{answer.body}</span>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      </Card>
    </section>
  )
}
