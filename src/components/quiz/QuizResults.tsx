import { Check, Hourglass, RotateCcw, Shuffle } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { insightForQuiz, type QuizQuestion } from '@/content/quiz'
import type { QuestionAnswers } from '@/hooks/useQuizSession'
import { useTranslation } from '@/hooks/useTranslation'
import { newQuizPath, quizPath } from '@/routes/paths'
import { inviteToQuiz, type QuizSession } from '@/services/quiz'
import { SKIPPED } from '@/services/quizQuestions'
import { Alert } from '../ui/Alert'
import { Button, ButtonLink } from '../ui/Button'
import { Card } from '../ui/Card'
import { CategoryHeading } from './CategoryHeading'
import { InsightCard } from './InsightCard'
import { QuizProgress } from './QuizProgress'

interface QuizResultsProps {
  quiz: QuizSession
  byQuestion: Map<number, QuestionAnswers>
  /** A question of the quiz: the catalogue's, or one a player wrote. */
  questionOf: (id: string) => QuizQuestion | undefined
}

/**
 * The end of a quiz for this player: both players' answers side by side, how many were the same,
 * and an insight about the quiz's theme. While the other player is still answering, theirs come in
 * as they give them. Once both have finished, they can play again.
 */
export function QuizResults({ quiz, byQuestion, questionOf }: QuizResultsProps) {
  const { t, language } = useTranslation()
  const navigate = useNavigate()
  const [starting, setStarting] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const partnerName = quiz.partner.username
  const total = quiz.questionIds.length
  const completed = quiz.status === 'completed'

  // A skipped question isn't compared: neither the same nor different.
  const compared = (answers: QuestionAnswers | undefined) =>
    !!answers?.mine &&
    !!answers.theirs &&
    answers.mine.optionId !== SKIPPED &&
    answers.theirs.optionId !== SKIPPED
  const both = quiz.questionIds.filter((_, index) => compared(byQuestion.get(index + 1))).length
  const same = quiz.questionIds.filter((_, index) => {
    const answers = byQuestion.get(index + 1)
    return compared(answers) && answers?.mine?.optionId === answers?.theirs?.optionId
  }).length
  const theirsAnswered = new Set(
    quiz.questionIds.flatMap((_, index) => (byQuestion.get(index + 1)?.theirs ? [index + 1] : [])),
  )
  const insight = insightForQuiz(quiz.id, quiz.category, quiz.questionIds)

  async function playAgain() {
    setStarting(true)
    setProblem(null)
    const { data, failure } = await inviteToQuiz(quiz.partner.id, quiz.category, total)
    setStarting(false)
    if (failure) return setProblem(failure.message)
    void navigate(quizPath(data.sessionId))
  }

  return (
    <div className="grid gap-5">
      <Card className="grid gap-4">
        <CategoryHeading category={quiz.category} />
        <h2 className="font-display text-3xl font-semibold">
          {completed
            ? t('quiz.session.done.completedTitle')
            : quiz.status === 'ended'
              ? t('quiz.statuses.ended')
              : t('quiz.session.done.waitingTitle')}
        </h2>
        {!completed && quiz.status === 'active' && (
          <div aria-live="polite" className="grid gap-3">
            <p className="flex items-start gap-2 text-ink-muted">
              <Hourglass aria-hidden className="mt-0.5 size-4.5 shrink-0 text-crimson" />
              {t('quiz.session.done.waitingText', {
                username: partnerName,
                theirs: theirsAnswered.size,
                total,
              })}
            </p>
            <QuizProgress total={total} answered={theirsAnswered} />
          </div>
        )}
        {both > 0 && (
          <p className="text-lg font-semibold">
            {t('quiz.session.done.summary', { count: same, total: both })}
          </p>
        )}
        {completed && (
          <div className="flex flex-wrap gap-3">
            <Button loading={starting} onClick={() => void playAgain()}>
              <RotateCcw aria-hidden className="size-4.5" />
              {t('quiz.session.done.playAgain')}
            </Button>
            <ButtonLink to={newQuizPath(quiz.partner.id)} variant="secondary">
              <Shuffle aria-hidden className="size-4.5" />
              {t('quiz.session.done.otherTheme')}
            </ButtonLink>
          </div>
        )}
        {problem && <Alert>{problem}</Alert>}
      </Card>

      {insight && <InsightCard insight={insight} />}

      <section aria-labelledby="comparison-heading" className="grid gap-3">
        <h2 id="comparison-heading" className="font-display text-2xl font-semibold text-white">
          {t('quiz.session.done.comparison')}
        </h2>
        <ol className="grid gap-3 lg:grid-cols-2">
          {quiz.questionIds.map((questionId, index) => {
            const question = questionOf(questionId)
            if (!question) return null
            const answers = byQuestion.get(index + 1)
            const textOf = (optionId: string | undefined) =>
              optionId === SKIPPED
                ? t('quiz.session.skippedAnswer')
                : question.options.find((option) => option.id === optionId)?.text[language]
            const isSame =
              compared(answers) && answers?.mine?.optionId === answers?.theirs?.optionId
            return (
              <li key={questionId}>
                <Card className="grid h-full content-start gap-3 p-4 sm:p-5">
                  <p className="flex items-start justify-between gap-3">
                    <span className="font-display text-lg leading-snug font-semibold">
                      <span className="text-crimson">{index + 1}.</span> {question.text[language]}
                    </span>
                    {isSame && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-club/10 px-2 py-0.5 text-xs font-bold text-club">
                        <Check aria-hidden className="size-3.5" />
                        {t('quiz.session.done.same')}
                      </span>
                    )}
                  </p>
                  <dl className="grid gap-2 text-[0.9375rem]">
                    <div className="grid gap-0.5 rounded-control bg-ivory-tint px-3 py-2 ring-1 ring-ivory-edge">
                      <dt className="text-xs font-bold tracking-wide text-crimson uppercase">
                        {t('quiz.session.done.you')}
                      </dt>
                      <dd className="font-semibold">{textOf(answers?.mine?.optionId) ?? '—'}</dd>
                    </div>
                    <div className="grid gap-0.5 rounded-control bg-ivory-tint px-3 py-2 ring-1 ring-ivory-edge">
                      <dt className="truncate text-xs font-bold tracking-wide text-ink-muted uppercase">
                        {partnerName}
                      </dt>
                      <dd className={answers?.theirs ? 'font-semibold' : 'text-ink-muted italic'}>
                        {textOf(answers?.theirs?.optionId) ?? t('quiz.session.done.notYet')}
                      </dd>
                    </div>
                  </dl>
                </Card>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
