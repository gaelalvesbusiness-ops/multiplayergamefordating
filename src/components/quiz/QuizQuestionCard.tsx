import { Check, CloudOff, Flag, Hourglass, SkipForward } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { findInsight, type QuizCategory, type QuizQuestion } from '@/content/quiz'
import type { AnswerOutcome } from '@/hooks/useQuiz'
import type { QuestionAnswers } from '@/hooks/useQuizSession'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import type { Failure } from '@/services/failures'
import { SKIPPED } from '@/services/quizQuestions'
import { RESPONSE_REPORT_REASONS, type ReportReason } from '@/services/safety'
import { ReportForm } from '../safety/ReportForm'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { CategoryHeading } from './CategoryHeading'
import { InsightCard } from './InsightCard'
import { QuizProgress } from './QuizProgress'

interface QuizQuestionCardProps {
  /** The quiz's category: null for a mix. */
  category: QuizCategory | null
  question: QuizQuestion
  /** 1 is the first. */
  number: number
  total: number
  /** Which questions the player has answered, by number. */
  answered: Set<number>
  answers: QuestionAnswers
  partnerName: string
  onAnswer: (optionId: string) => Promise<AnswerOutcome>
  onNext: () => void
  /**
   * With Minha curiosidade on: every question can be skipped, with no penalty, and reported, the
   * same for each, whoever wrote it.
   */
  extras?: {
    partnerId: string
    report: (reason: ReportReason, details: string) => Promise<Failure | null>
    /** False in a quiz with a player who can't skip (a designated tester's partner). */
    canSkip: boolean
  }
}

/**
 * One question of a quiz, on a screen of its own. Before the player answers, it says whether the
 * other player already has, without showing what: that comes once they've answered too. After,
 * it shows both answers, whether they're the same, and an insight if the question has one.
 */
export function QuizQuestionCard({
  category,
  question,
  number,
  total,
  answered,
  answers,
  partnerName,
  onAnswer,
  onNext,
  extras,
}: QuizQuestionCardProps) {
  const { t, language } = useTranslation()
  const [choosing, setChoosing] = useState<string | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [reporting, setReporting] = useState(false)
  const [reported, setReported] = useState(false)
  // A skip the database refused: the quiz doesn't allow skipping (a designated tester's partner
  // can't), so it isn't offered again here.
  const [skipRefused, setSkipRefused] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)

  const mine = answers.mine
  const theirs = answers.theirs
  const isAnswered = mine !== null
  const insight = findInsight(question.insight)
  const textOf = (optionId: string) =>
    optionId === SKIPPED
      ? t('quiz.session.skippedAnswer')
      : (question.options.find((option) => option.id === optionId)?.text[language] ?? '')
  const anySkipped = mine?.optionId === SKIPPED || theirs?.optionId === SKIPPED

  // A new question (each has a card of its own): the player starts reading it from the top.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [question.id])

  async function choose(optionId: string) {
    if (isAnswered || choosing) return
    setChoosing(optionId)
    setProblem(null)
    const outcome = await onAnswer(optionId)
    setChoosing(null)
    if (outcome.status !== 'failed') return
    if (optionId === SKIPPED && outcome.failure.code === 'invalid_request') {
      setSkipRefused(true)
      setProblem(t('quiz.session.skipUnavailable'))
    } else {
      setProblem(outcome.failure.message)
    }
  }

  let partnerLine: string
  if (!isAnswered) {
    partnerLine = theirs
      ? t('quiz.session.partnerAnswered', { username: partnerName })
      : t('quiz.session.partnerNotYet', { username: partnerName })
  } else if (!theirs) {
    partnerLine = t('quiz.session.theirAnswerSoon', { username: partnerName })
  } else if (anySkipped) {
    partnerLine = t('quiz.session.skippedLine')
  } else {
    partnerLine =
      theirs.optionId === mine.optionId ? t('quiz.session.same') : t('quiz.session.different')
  }

  return (
    <div className="grid gap-5">
      <Card className="grid gap-5">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <CategoryHeading category={category} />
          <p className="text-sm font-semibold text-ink-muted">
            {t('quiz.session.progress', { number, total })}
          </p>
        </div>
        <QuizProgress total={total} answered={answered} current={number} />

        <h2
          ref={heading}
          tabIndex={-1}
          className="font-display text-2xl leading-snug font-semibold text-balance outline-none sm:text-[1.75rem]"
        >
          {question.text[language]}
        </h2>

        <ul aria-label={t('quiz.session.optionsLabel')} className="grid gap-2.5">
          {question.options.map((option) => {
            const isMine = mine?.optionId === option.id
            // Theirs shows only once the player has answered too.
            const isTheirs = isAnswered && theirs?.optionId === option.id
            return (
              <li key={option.id}>
                <button
                  type="button"
                  aria-pressed={isMine}
                  disabled={isAnswered || choosing !== null}
                  aria-busy={choosing === option.id}
                  onClick={() => void choose(option.id)}
                  className={cn(
                    'flex min-h-13 w-full items-center gap-3 rounded-control px-4 py-3 text-left font-semibold transition outline-none focus-visible:ring-4 focus-visible:ring-champagne',
                    isMine
                      ? 'bg-white text-ink ring-2 ring-crimson'
                      : choosing === option.id
                        ? 'bg-white text-ink ring-2 ring-crimson/60'
                        : isTheirs
                          ? 'bg-white text-ink ring-2 ring-champagne'
                          : isAnswered
                            ? 'bg-ivory-tint text-ink-muted ring-1 ring-ivory-edge'
                            : 'cursor-pointer bg-ivory-tint text-ink ring-1 ring-ivory-edge hover:bg-white hover:ring-blush',
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      'grid size-6 shrink-0 place-items-center rounded-full ring-1',
                      isMine ? 'bg-crimson text-white ring-crimson' : 'ring-ink-muted/40',
                    )}
                  >
                    {isMine && <Check className="size-4" />}
                  </span>
                  <span className="min-w-0 flex-1">{option.text[language]}</span>
                  {(isMine || isTheirs) && (
                    <span className="flex shrink-0 flex-wrap justify-end gap-1">
                      {isMine && (
                        <span className="rounded-full bg-crimson/10 px-2 py-0.5 text-xs font-bold text-crimson">
                          {t('quiz.session.done.you')}
                        </span>
                      )}
                      {isTheirs && (
                        <span className="max-w-32 truncate rounded-full bg-champagne/25 px-2 py-0.5 text-xs font-bold text-ink">
                          {partnerName}
                        </span>
                      )}
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>

        {problem && <Alert>{problem}</Alert>}

        <div aria-live="polite" className="grid gap-2">
          <p
            className={cn(
              'flex items-start gap-2',
              isAnswered && theirs ? 'font-semibold text-ink' : 'text-ink-muted',
            )}
          >
            {isAnswered && !theirs && (
              <Hourglass aria-hidden className="mt-0.5 size-4.5 shrink-0 text-crimson" />
            )}
            <span>{partnerLine}</span>
          </p>
          {isAnswered && theirs && (
            <p className="text-sm text-ink-muted">
              {t('quiz.session.yourAnswer')}: {textOf(mine.optionId)} ·{' '}
              {t('quiz.session.theirAnswer', { username: partnerName })}: {textOf(theirs.optionId)}
            </p>
          )}
          {mine?.waiting && (
            <p className="flex items-start gap-2 text-sm text-ink-muted">
              <CloudOff aria-hidden className="mt-0.5 size-4 shrink-0" />
              {t('quiz.session.waitingToSend')}
            </p>
          )}
        </div>

        {isAnswered && (
          // Takes focus as it appears, once the player has answered: what they do next.
          <Button autoFocus onClick={onNext} className="justify-self-start">
            {number < total ? t('quiz.session.next') : t('quiz.session.seeResult')}
          </Button>
        )}

        {extras && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-ivory-edge pt-4 text-sm">
            {!isAnswered && extras.canSkip && !skipRefused && (
              <Button
                variant="secondary"
                size="sm"
                disabled={choosing !== null}
                onClick={() => void choose(SKIPPED)}
              >
                <SkipForward aria-hidden className="size-4" />
                {t('quiz.session.skip')}
              </Button>
            )}
            {reported ? (
              <p role="status" className="text-ink-muted">
                {t('quiz.session.reported')}
              </p>
            ) : (
              !reporting && (
                <Button variant="quiet" size="sm" onClick={() => setReporting(true)}>
                  <Flag aria-hidden className="size-4" />
                  {t('quiz.session.report')}
                </Button>
              )
            )}
          </div>
        )}
      </Card>

      {extras && reporting && (
        <ReportForm
          player={{ id: extras.partnerId, username: partnerName }}
          context="quiz_question"
          reasons={RESPONSE_REPORT_REASONS}
          heading={{
            title: t('quiz.session.reportTitle'),
            intro: t('quiz.session.reportIntro'),
          }}
          send={(report) => extras.report(report.reason, report.details)}
          onCancel={() => setReporting(false)}
          onDone={() => {
            setReporting(false)
            setReported(true)
          }}
        />
      )}

      {isAnswered && insight && <InsightCard insight={insight} />}
    </div>
  )
}
