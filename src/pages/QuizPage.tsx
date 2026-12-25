import { ChevronRight, Lightbulb, Plus } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { PageHeader } from '@/components/PageHeader'
import { AvatarPicture } from '@/components/profile/AvatarPicture'
import { portraitFrame } from '@/components/profile/portraitStyles'
import { CategoryMedallion } from '@/components/quiz/CategoryMedallion'
import { QuizUnavailable } from '@/components/quiz/QuizUnavailable'
import { Alert } from '@/components/ui/Alert'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { categoryContent } from '@/content/quiz'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useFeatures } from '@/hooks/useFeatures'
import { useQuiz } from '@/hooks/useQuiz'
import { useTranslation } from '@/hooks/useTranslation'
import { findAvatar } from '@/lib/avatars'
import { formatDate, formatDeadline } from '@/lib/dates'
import { paths, quizPath } from '@/routes/paths'
import { acceptQuiz, closeQuiz, type QuizSession } from '@/services/quiz'

/** Entre Nós: the player's invitations, the quizzes under way, and their history. */
export function QuizPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('quiz.name'))
  const { state, refresh } = useQuiz()
  const { features } = useFeatures()

  let content
  if (state.status === 'loading') content = <LoadingScreen />
  else if (state.status === 'off') content = <QuizUnavailable />
  else if (state.status === 'failed') {
    content = (
      <LoadFailure
        message={t('quiz.hub.loadFailed', { reason: state.message })}
        onRetry={() => void refresh()}
      />
    )
  } else {
    const invitations = state.quizzes.filter(({ status }) => status === 'invited')
    const active = state.quizzes.filter(({ status }) => status === 'active')
    const history = state.quizzes.filter(
      ({ status, myAnswers, partnerAnswers }) =>
        status === 'completed' || (status === 'ended' && myAnswers + partnerAnswers > 0),
    )
    content = (
      <div className="grid gap-10">
        <div>
          <ButtonLink to={paths.newQuiz}>
            <Plus aria-hidden className="size-5" />
            {t('quiz.hub.newQuiz')}
          </ButtonLink>
        </div>

        {features?.personalizedQuizQuestions && <Curiosity />}

        {invitations.length + active.length + history.length === 0 && <NoQuizzes />}

        {invitations.length > 0 && (
          <QuizSection id="quiz-invitations" title={t('quiz.hub.invitations')}>
            {invitations.map((quiz) => (
              <InvitationItem key={quiz.id} quiz={quiz} onChange={refresh} />
            ))}
          </QuizSection>
        )}
        {active.length > 0 && (
          <QuizSection id="quiz-active" title={t('quiz.hub.inProgress')}>
            {active.map((quiz) => (
              <QuizItem key={quiz.id} quiz={quiz} />
            ))}
          </QuizSection>
        )}
        {history.length > 0 && (
          <QuizSection
            id="quiz-history"
            title={t('quiz.hub.history')}
            description={t('quiz.hub.historyDescription')}
          >
            {history.map((quiz) => (
              <QuizItem key={quiz.id} quiz={quiz} />
            ))}
          </QuizSection>
        )}
      </div>
    )
  }

  return (
    <>
      <PageHeader title={t('quiz.name')} description={t('quiz.description')} />
      <div className="mt-8">{content}</div>
    </>
  )
}

function QuizSection({
  id,
  title,
  description,
  children,
}: {
  id: string
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="font-display text-2xl font-semibold text-white">
        {title}
      </h2>
      {description && <p className="mt-1 text-velvet-200">{description}</p>}
      <ul className="mt-4 grid gap-4 lg:grid-cols-2">{children}</ul>
    </section>
  )
}

/** Minha curiosidade: questions the player can write, mixed into their next quizzes. */
function Curiosity() {
  const { t } = useTranslation()
  return (
    <Card className="grid max-w-3xl gap-4">
      <h2 className="flex items-center gap-2 font-display text-2xl font-semibold">
        <Lightbulb aria-hidden className="size-6 shrink-0 text-crimson" />
        {t('quiz.questions.title')}
      </h2>
      <p>{t('quiz.questions.explanation')}</p>
      <p className="text-sm text-ink-muted">{t('quiz.questions.generalNotice')}</p>
      <ButtonLink to={paths.quizQuestions} variant="secondary" className="justify-self-start">
        <Plus aria-hidden className="size-5" />
        {t('quiz.questions.create')}
      </ButtonLink>
    </Card>
  )
}

function NoQuizzes() {
  const { t } = useTranslation()
  return (
    <Card className="grid max-w-xl justify-items-start gap-4 motion-safe:animate-rise">
      <CategoryMedallion category={null} />
      <div>
        <h2 className="font-display text-2xl font-semibold">{t('quiz.hub.empty.title')}</h2>
        <p className="mt-1 text-ink-muted">{t('quiz.hub.empty.text')}</p>
      </div>
    </Card>
  )
}

/** The other player's picture, and what the quiz is about. */
function QuizSummary({ quiz }: { quiz: QuizSession }) {
  const { t, language } = useTranslation()
  const { username } = quiz.partner
  return (
    <div className="flex min-w-0 flex-1 gap-4">
      <div className={`${portraitFrame} w-14 shrink-0 self-start sm:w-16`}>
        <AvatarPicture avatar={findAvatar(quiz.partner.avatarId)} playerId={quiz.partner.id} />
      </div>
      <div className="grid min-w-0 flex-1 content-start gap-1">
        <p className="text-sm font-semibold text-ink-muted">
          {quiz.status === 'invited'
            ? quiz.invitedByMe
              ? t('quiz.hub.outgoing', { username })
              : t('quiz.hub.incoming', { username })
            : t('quiz.hub.with', { username })}
        </p>
        <h3 className="flex items-center gap-2 font-display text-xl leading-tight font-semibold">
          <CategoryMedallion category={quiz.category} size="sm" />
          <span className="min-w-0">{categoryContent(quiz.category).name[language]}</span>
        </h3>
        <p className="text-sm text-ink-muted">
          {t('quiz.session.questions', { count: quiz.questionIds.length })} ·{' '}
          {t(`quiz.contexts.${quiz.context}`)}
        </p>
      </div>
    </div>
  )
}

function InvitationItem({ quiz, onChange }: { quiz: QuizSession; onChange: () => Promise<void> }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [busy, setBusy] = useState<'accept' | 'close' | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const { username } = quiz.partner

  async function accept() {
    setBusy('accept')
    setProblem(null)
    const { failure } = await acceptQuiz(quiz.id)
    setBusy(null)
    if (failure) return setProblem(failure.message)
    void onChange()
    void navigate(quizPath(quiz.id))
  }

  async function close() {
    setBusy('close')
    setProblem(null)
    const { failure } = await closeQuiz(quiz.id)
    setBusy(null)
    if (failure) return setProblem(failure.message)
    void onChange()
  }

  return (
    <li>
      <Card className="grid h-full content-start gap-4 p-4 sm:p-5">
        <QuizSummary quiz={quiz} />
        <p className="text-sm font-semibold text-crimson">
          {quiz.invitedByMe
            ? t('quiz.hub.waitingUntil', { date: formatDeadline(quiz.expiresAt) })
            : t('quiz.hub.answerBy', { date: formatDeadline(quiz.expiresAt) })}
        </p>
        {problem && <Alert>{problem}</Alert>}
        <div className="flex flex-wrap gap-3">
          {quiz.invitedByMe ? (
            <Button
              variant="secondary"
              size="sm"
              loading={busy === 'close'}
              onClick={() => void close()}
            >
              {t('quiz.hub.cancel')}
            </Button>
          ) : (
            <>
              <Button
                size="sm"
                loading={busy === 'accept'}
                disabled={busy !== null}
                onClick={() => void accept()}
              >
                {t('quiz.hub.accept')}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                loading={busy === 'close'}
                disabled={busy !== null}
                onClick={() => void close()}
                aria-label={`${t('quiz.hub.decline')}: ${username}`}
              >
                {t('quiz.hub.decline')}
              </Button>
            </>
          )}
        </div>
      </Card>
    </li>
  )
}

/** A quiz under way, or one that's over: the whole card opens it. */
function QuizItem({ quiz }: { quiz: QuizSession }) {
  const { t } = useTranslation()
  const total = quiz.questionIds.length
  const { username } = quiz.partner
  const label =
    quiz.status === 'active'
      ? t('quiz.hub.continueName', { username })
      : t('quiz.hub.seeAnswersName', { username })

  return (
    <li>
      <Link
        to={quizPath(quiz.id)}
        aria-label={label}
        className="group flex h-full items-center gap-3 rounded-card bg-ivory p-4 text-ink shadow-card ring-1 ring-white/40 transition duration-200 hover:-translate-y-0.5 hover:ring-champagne/60 active:translate-y-0 active:bg-ivory-tint sm:p-5"
      >
        <div className="grid min-w-0 flex-1 gap-3">
          <QuizSummary quiz={quiz} />
          <p className="text-sm text-ink-muted">
            {quiz.status === 'completed' && quiz.completedAt
              ? t('quiz.hub.finishedOn', { date: formatDate(quiz.completedAt) })
              : quiz.status === 'ended'
                ? t('quiz.statuses.ended')
                : t('quiz.hub.progress', {
                    mine: quiz.myAnswers,
                    theirs: quiz.partnerAnswers,
                    total,
                    username,
                  })}
          </p>
          {quiz.unreadAnswers > 0 && (
            <p className="justify-self-start rounded-full bg-crimson px-3 py-1 text-sm font-semibold text-white">
              {t('quiz.hub.unread', { count: quiz.unreadAnswers })}
            </p>
          )}
        </div>
        <ChevronRight
          aria-hidden
          className="size-5 shrink-0 text-ink-muted transition duration-200 group-hover:translate-x-0.5 group-hover:text-crimson"
        />
      </Link>
    </li>
  )
}
