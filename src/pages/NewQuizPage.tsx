import { Send } from 'lucide-react'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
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
import { TextLink } from '@/components/ui/TextLink'
import { categoryContent, QUIZ_CATEGORIES, type QuizCategory } from '@/content/quiz'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useQuiz } from '@/hooks/useQuiz'
import { useTranslation } from '@/hooks/useTranslation'
import { findAvatar } from '@/lib/avatars'
import { cn } from '@/lib/cn'
import { paths, quizPath } from '@/routes/paths'
import { getQuizPartners, inviteToQuiz, isQuizOver, type QuizPartner } from '@/services/quiz'

/** How many questions a player can choose. Five is the usual. */
const COUNTS = [5, 10]

/** A topic: one of the categories, or 'mix'. */
type Topic = QuizCategory | 'mix'

type PartnersState =
  | { status: 'loading' }
  | { status: 'failed'; message: string }
  | { status: 'ready'; partners: QuizPartner[] }

/** Starting a quiz: with whom, about what, and how many questions. */
export function NewQuizPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('quiz.new.title'))
  const hub = useQuiz()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [partners, setPartners] = useState<PartnersState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [partnerId, setPartnerId] = useState<string | null>(params.get('partner'))
  const [topic, setTopic] = useState<Topic>('attraction')
  const [count, setCount] = useState(COUNTS[0] ?? 5)
  const [sending, setSending] = useState(false)
  const [problem, setProblem] = useState<{ message: string; openQuiz?: string } | null>(null)
  const on = hub.state.status !== 'off'

  useEffect(() => {
    if (!on) return
    let current = true
    void getQuizPartners().then(({ data, failure }) => {
      if (!current) return
      if (failure) return setPartners({ status: 'failed', message: failure.message })
      setPartners({ status: 'ready', partners: data })
      // From a room: the other player in it.
      const room = params.get('room')
      const inRoom = room ? data.find((partner) => partner.roomId === room) : undefined
      if (inRoom) setPartnerId(inRoom.id)
    })
    return () => {
      current = false
    }
  }, [on, attempt, params])

  async function send(event: FormEvent) {
    event.preventDefault()
    if (!partnerId) return setProblem({ message: t('quiz.new.choosePartner') })
    setSending(true)
    setProblem(null)
    const { data, failure } = await inviteToQuiz(partnerId, topic === 'mix' ? null : topic, count)
    setSending(false)
    if (!failure) {
      void hub.refresh()
      return void navigate(quizPath(data.sessionId))
    }
    // The quiz they already have open, to go to instead.
    const open =
      failure.code === 'quiz_already_open' && hub.state.status === 'ready'
        ? hub.state.quizzes.find(
            (quiz) => quiz.partner.id === partnerId && !isQuizOver(quiz.status),
          )
        : undefined
    setProblem({ message: failure.message, openQuiz: open?.id })
  }

  let body
  if (hub.state.status === 'off') body = <QuizUnavailable />
  else if (partners.status === 'loading') body = <LoadingScreen />
  else if (partners.status === 'failed') {
    body = (
      <LoadFailure
        message={t('quiz.new.loadFailed', { reason: partners.message })}
        onRetry={() => {
          setPartners({ status: 'loading' })
          setAttempt((value) => value + 1)
        }}
      />
    )
  } else if (partners.partners.length === 0) {
    body = (
      <Card className="grid max-w-xl justify-items-start gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold">{t('quiz.new.noPartners.title')}</h2>
          <p className="mt-1 text-ink-muted">{t('quiz.new.noPartners.text')}</p>
        </div>
        <ButtonLink to={paths.quiz} variant="secondary">
          {t('quiz.session.back')}
        </ButtonLink>
      </Card>
    )
  } else {
    body = (
      <form onSubmit={(event) => void send(event)} className="grid gap-10">
        <ChoiceGroup legend={t('quiz.new.partnerHeading')} hint={t('quiz.new.partnerDescription')}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {partners.partners.map((partner) => (
              <Choice
                key={partner.id}
                name="partner"
                checked={partnerId === partner.id}
                onChange={() => setPartnerId(partner.id)}
              >
                <div className={`${portraitFrame} w-12 shrink-0`}>
                  <AvatarPicture avatar={findAvatar(partner.avatarId)} playerId={partner.id} />
                </div>
                <span className="grid min-w-0 gap-0.5">
                  <span className="font-semibold wrap-anywhere">{partner.username}</span>
                  <span className="text-sm text-ink-muted">
                    {t(`quiz.contexts.${partner.context}`)}
                  </span>
                </span>
              </Choice>
            ))}
          </div>
        </ChoiceGroup>

        <ChoiceGroup legend={t('quiz.new.categoryHeading')}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[...QUIZ_CATEGORIES, 'mix' as const].map((choice) => (
              <TopicChoice
                key={choice}
                topic={choice}
                checked={topic === choice}
                onChange={() => setTopic(choice)}
              />
            ))}
          </div>
          {topic === 'intimacy' && (
            <p className="mt-3 max-w-2xl text-velvet-200">{t('quiz.new.matureNote')}</p>
          )}
        </ChoiceGroup>

        <ChoiceGroup legend={t('quiz.new.countHeading')}>
          <div className="flex flex-wrap gap-3">
            {COUNTS.map((choice) => (
              <Choice
                key={choice}
                name="count"
                checked={count === choice}
                onChange={() => setCount(choice)}
                compact
              >
                <span className="font-semibold">{t('quiz.new.count', { count: choice })}</span>
              </Choice>
            ))}
          </div>
        </ChoiceGroup>

        <div className="grid justify-items-start gap-4">
          {problem && (
            <Alert>
              {problem.message}
              {problem.openQuiz && (
                <>
                  {' '}
                  <TextLink to={quizPath(problem.openQuiz)}>{t('quiz.new.openIt')}</TextLink>
                </>
              )}
            </Alert>
          )}
          <Button type="submit" loading={sending}>
            <Send aria-hidden className="size-5" />
            {t('quiz.new.send')}
          </Button>
        </div>
      </form>
    )
  }

  return (
    <>
      <PageHeader title={t('quiz.new.title')} description={t('quiz.new.description')} />
      <div className="mt-8">{body}</div>
    </>
  )
}

function ChoiceGroup({
  legend,
  hint,
  children,
}: {
  legend: string
  hint?: string
  children: ReactNode
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="font-display text-2xl font-semibold text-white">{legend}</legend>
      {hint && <p className="mt-1 text-velvet-200">{hint}</p>}
      <div className="mt-4">{children}</div>
    </fieldset>
  )
}

interface ChoiceProps {
  name: string
  checked: boolean
  onChange: () => void
  /** A small one, sized to its words. */
  compact?: boolean
  children: ReactNode
}

/** A radio button as a card: the whole card can be pressed. */
function Choice({ name, checked, onChange, compact = false, children }: ChoiceProps) {
  return (
    <label
      className={cn(
        'flex cursor-pointer items-center gap-3 rounded-card bg-ivory text-ink shadow-card transition has-focus-visible:ring-4 has-focus-visible:ring-champagne',
        compact ? 'min-h-13 px-5 py-2' : 'h-full p-4',
        checked ? 'ring-2 ring-crimson' : 'ring-1 ring-white/40 hover:ring-champagne/60',
      )}
    >
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className="size-5 shrink-0 accent-crimson"
      />
      {children}
    </label>
  )
}

function TopicChoice({
  topic,
  checked,
  onChange,
}: {
  topic: Topic
  checked: boolean
  onChange: () => void
}) {
  const { language } = useTranslation()
  const category = topic === 'mix' ? null : topic
  const content = categoryContent(category)
  return (
    <Choice name="topic" checked={checked} onChange={onChange}>
      <CategoryMedallion category={category} size="sm" />
      <span className="grid min-w-0 gap-0.5">
        <span className="font-semibold">{content.name[language]}</span>
        <span className="text-sm text-ink-muted">{content.description[language]}</span>
      </span>
    </Choice>
  )
}
