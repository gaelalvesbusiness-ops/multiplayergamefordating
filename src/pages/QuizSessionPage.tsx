import { ArrowLeft, CloudOff, Hourglass, Mail } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { AvatarPicture } from '@/components/profile/AvatarPicture'
import { portraitFrame } from '@/components/profile/portraitStyles'
import { CategoryHeading } from '@/components/quiz/CategoryHeading'
import { QuizQuestionCard } from '@/components/quiz/QuizQuestionCard'
import { QuizResults } from '@/components/quiz/QuizResults'
import { QuizUnavailable } from '@/components/quiz/QuizUnavailable'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmButton } from '@/components/ui/ConfirmButton'
import { TextLink } from '@/components/ui/TextLink'
import { categoryContent } from '@/content/quiz'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useFeatures } from '@/hooks/useFeatures'
import { useOnline } from '@/hooks/useOnline'
import { useQuiz } from '@/hooks/useQuiz'
import { useQuizSession } from '@/hooks/useQuizSession'
import { useTranslation } from '@/hooks/useTranslation'
import { findAvatar } from '@/lib/avatars'
import { formatDeadline } from '@/lib/dates'
import { paths } from '@/routes/paths'
import { acceptQuiz, closeQuiz, type QuizSession } from '@/services/quiz'
import { canSkipQuizQuestions, reportQuizQuestion } from '@/services/quizQuestions'

/** One quiz: its invitation, then one question per screen, then the result. */
export function QuizSessionPage() {
  const { t, language } = useTranslation()
  const { sessionId = '' } = useParams()
  const hub = useQuiz()
  const { quiz, loadingQuiz, answers, answer, reload, questionOf, written, reloadWritten } =
    useQuizSession(sessionId)
  const { features } = useFeatures()
  // Whether this quiz's questions can be skipped, once known: asked once per quiz, only when the
  // player has Minha curiosidade. Until then skipping isn't offered, so it can't be refused.
  const [skipping, setSkipping] = useState<{ sessionId: string; can: boolean } | null>(null)
  const extrasOn = features?.personalizedQuizQuestions === true
  useEffect(() => {
    if (!extrasOn || !sessionId) return
    let current = true
    void canSkipQuizQuestions(sessionId).then((can) => {
      if (current) setSkipping({ sessionId, can })
    })
    return () => {
      current = false
    }
  }, [extrasOn, sessionId])
  const canSkip = skipping?.sessionId === sessionId && skipping.can
  const online = useOnline()
  // The question the player has just answered stays on screen, with both answers, until they
  // move on.
  const [stay, setStay] = useState<{ sessionId: string; number: number } | null>(null)
  const staying = stay?.sessionId === sessionId ? stay.number : null
  useDocumentTitle(
    quiz ? `${t('quiz.name')}: ${categoryContent(quiz.category).name[language]}` : t('quiz.name'),
  )

  const back = (
    <TextLink to={paths.quiz} className="gap-1.5 text-velvet-100">
      <ArrowLeft aria-hidden className="size-4" />
      {t('quiz.session.back')}
    </TextLink>
  )

  let content
  if (hub.state.status === 'off') content = <QuizUnavailable />
  else if (loadingQuiz) content = <LoadingScreen />
  else if (hub.state.status === 'failed' && !quiz) {
    content = (
      <LoadFailure
        message={t('quiz.session.loadFailed', { reason: hub.state.message })}
        onRetry={() => void hub.refresh()}
      />
    )
  } else if (!quiz) content = <NotFound />
  else if (quiz.status === 'invited') content = <Invitation quiz={quiz} onChange={hub.refresh} />
  else if (quiz.status === 'declined' || quiz.status === 'cancelled' || quiz.status === 'expired') {
    content = <Closed quiz={quiz} />
  } else if (answers.status === 'loading' || written.status === 'loading') {
    content = <LoadingScreen />
  } else if (written.status === 'failed') {
    content = (
      <LoadFailure
        message={t('quiz.session.loadFailed', { reason: written.message })}
        onRetry={reloadWritten}
      />
    )
  } else if (answers.status === 'failed') {
    content =
      answers.code === 'quiz_not_found' ? (
        <NotFound />
      ) : (
        <LoadFailure
          message={t('quiz.session.loadFailed', { reason: answers.message })}
          onRetry={() => void reload()}
        />
      )
  } else {
    const total = quiz.questionIds.length
    const answered = new Set(
      [...answers.byQuestion.entries()].flatMap(([number, both]) => (both.mine ? [number] : [])),
    )
    const firstUnanswered = quiz.questionIds.findIndex((_, index) => !answered.has(index + 1)) + 1
    const shown =
      staying ?? (firstUnanswered > 0 && quiz.status === 'active' ? firstUnanswered : null)
    const question = shown ? questionOf(quiz.questionIds[shown - 1] ?? '') : undefined
    const waitingHere = hub.pending.filter((pending) => pending.sessionId === quiz.id).length

    content = (
      <div className="grid gap-6">
        {(!online || waitingHere > 0) && (
          <p className="flex items-start gap-2 rounded-card bg-velvet-950/60 px-4 py-3 text-velvet-100 ring-1 ring-champagne/25">
            <CloudOff aria-hidden className="mt-0.5 size-5 shrink-0 text-champagne" />
            <span>
              {!online
                ? t('quiz.session.offline')
                : t('quiz.session.pending', { count: waitingHere })}
            </span>
          </p>
        )}
        {quiz.status === 'ended' && <Alert>{t('quiz.session.closed.ended')}</Alert>}
        {shown && question ? (
          <QuizQuestionCard
            key={shown}
            category={quiz.category}
            question={question}
            number={shown}
            total={total}
            answered={answered}
            answers={answers.byQuestion.get(shown) ?? { mine: null, theirs: null }}
            partnerName={quiz.partner.username}
            onAnswer={async (optionId) => {
              setStay({ sessionId, number: shown })
              const outcome = await answer(shown, optionId)
              if (outcome.status === 'failed') setStay(null)
              return outcome
            }}
            onNext={() => setStay(null)}
            extras={
              extrasOn
                ? {
                    partnerId: quiz.partner.id,
                    report: (reason, details) =>
                      reportQuizQuestion(quiz.id, shown, reason, details),
                    canSkip,
                  }
                : undefined
            }
          />
        ) : (
          <QuizResults quiz={quiz} byQuestion={answers.byQuestion} questionOf={questionOf} />
        )}
        {quiz.status === 'active' && <LeaveQuiz quiz={quiz} onLeft={hub.refresh} />}
      </div>
    )
  }

  return (
    <div className="mx-auto grid max-w-3xl gap-5">
      <div>{back}</div>
      {content}
    </div>
  )
}

function NotFound() {
  const { t } = useTranslation()
  return (
    <Card className="grid max-w-xl gap-2">
      <h1 className="font-display text-2xl font-semibold">{t('quiz.session.notFound.title')}</h1>
      <p className="text-ink-muted">{t('quiz.session.notFound.text')}</p>
    </Card>
  )
}

/** The partner's picture and the quiz's theme, at the top of an invitation. */
function InvitationHeader({ quiz, title }: { quiz: QuizSession; title: string }) {
  const { t, language } = useTranslation()
  const content = categoryContent(quiz.category)
  return (
    <div className="flex gap-4">
      <div className={`${portraitFrame} w-16 shrink-0 self-start sm:w-20`}>
        <AvatarPicture avatar={findAvatar(quiz.partner.avatarId)} playerId={quiz.partner.id} />
      </div>
      <div className="grid min-w-0 content-start gap-2">
        <CategoryHeading category={quiz.category} />
        <h1 className="font-display text-2xl leading-tight font-semibold sm:text-3xl">{title}</h1>
        <p className="text-ink-muted">
          {content.description[language]} ·{' '}
          {t('quiz.session.questions', { count: quiz.questionIds.length })}
        </p>
      </div>
    </div>
  )
}

function Invitation({ quiz, onChange }: { quiz: QuizSession; onChange: () => Promise<void> }) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState<'accept' | 'close' | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const username = quiz.partner.username

  async function run(action: 'accept' | 'close') {
    setBusy(action)
    setProblem(null)
    const { failure } = await (action === 'accept' ? acceptQuiz(quiz.id) : closeQuiz(quiz.id))
    setBusy(null)
    if (failure) return setProblem(failure.message)
    await onChange()
  }

  if (quiz.invitedByMe) {
    return (
      <Card className="grid gap-5">
        <InvitationHeader quiz={quiz} title={t('quiz.session.waiting.title')} />
        <p className="flex items-start gap-2">
          <Hourglass aria-hidden className="mt-0.5 size-4.5 shrink-0 text-crimson" />
          {t('quiz.session.waiting.text', { username })}
        </p>
        <p className="text-sm font-semibold text-crimson">
          {t('quiz.hub.waitingUntil', { date: formatDeadline(quiz.expiresAt) })}
        </p>
        {problem && <Alert>{problem}</Alert>}
        <Button
          variant="secondary"
          className="justify-self-start"
          loading={busy === 'close'}
          onClick={() => void run('close')}
        >
          {t('quiz.hub.cancel')}
        </Button>
      </Card>
    )
  }

  return (
    <Card className="grid gap-5">
      <InvitationHeader quiz={quiz} title={t('quiz.session.invitation.title', { username })} />
      <p className="flex items-start gap-2">
        <Mail aria-hidden className="mt-0.5 size-4.5 shrink-0 text-crimson" />
        {t('quiz.session.invitation.text')}
      </p>
      {quiz.category === 'intimacy' && <p className="text-ink-muted">{t('quiz.new.matureNote')}</p>}
      <p className="text-sm font-semibold text-crimson">
        {t('quiz.hub.answerBy', { date: formatDeadline(quiz.expiresAt) })}
      </p>
      {problem && <Alert>{problem}</Alert>}
      <div className="flex flex-wrap gap-3">
        <Button
          loading={busy === 'accept'}
          disabled={busy !== null}
          onClick={() => void run('accept')}
        >
          {t('quiz.hub.accept')}
        </Button>
        <Button
          variant="secondary"
          loading={busy === 'close'}
          disabled={busy !== null}
          onClick={() => void run('close')}
        >
          {t('quiz.hub.decline')}
        </Button>
      </div>
    </Card>
  )
}

function Closed({ quiz }: { quiz: QuizSession }) {
  const { t } = useTranslation()
  const text =
    quiz.status === 'declined'
      ? t('quiz.session.closed.declined')
      : quiz.status === 'cancelled'
        ? t('quiz.session.closed.cancelled')
        : t('quiz.session.closed.expired')
  return (
    <Card className="grid gap-5">
      <InvitationHeader quiz={quiz} title={t(`quiz.statuses.${quiz.status}`)} />
      <p>{text}</p>
    </Card>
  )
}

function LeaveQuiz({ quiz, onLeft }: { quiz: QuizSession; onLeft: () => Promise<void> }) {
  const { t } = useTranslation()
  const [problem, setProblem] = useState<string | null>(null)
  return (
    <div className="grid justify-items-start gap-3 border-t border-white/10 pt-5 text-velvet-100">
      {problem && <Alert>{problem}</Alert>}
      <ConfirmButton
        label={t('quiz.session.leave.label')}
        question={t('quiz.session.leave.question')}
        confirmLabel={t('quiz.session.leave.confirm')}
        keepLabel={t('quiz.session.leave.keep')}
        onConfirm={async () => {
          setProblem(null)
          const { failure } = await closeQuiz(quiz.id)
          if (failure) return setProblem(failure.message)
          await onLeft()
        }}
      />
    </div>
  )
}
