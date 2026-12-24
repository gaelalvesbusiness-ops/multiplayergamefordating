import {
  ArrowLeft,
  CircleCheck,
  Eye,
  Lightbulb,
  PencilLine,
  Plus,
  ShieldAlert,
  X,
} from 'lucide-react'
import { useEffect, useId, useState, type FormEvent } from 'react'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { PageHeader } from '@/components/PageHeader'
import { QuizUnavailable } from '@/components/quiz/QuizUnavailable'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Checkbox } from '@/components/ui/Checkbox'
import { ConfirmButton } from '@/components/ui/ConfirmButton'
import { TextLink } from '@/components/ui/TextLink'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useTranslation } from '@/hooks/useTranslation'
import { formatNumber } from '@/i18n/translate'
import { cn } from '@/lib/cn'
import { formatDate, formatDeadline } from '@/lib/dates'
import { paths } from '@/routes/paths'
import { getQuizPartners, type QuizPartner } from '@/services/quiz'
import {
  createQuizQuestion,
  deleteQuizQuestion,
  getMyQuizQuestions,
  getQuizQuestionStatus,
  MAX_OPTIONS,
  MIN_OPTIONS,
  setQuizQuestionPreference,
  updateQuizQuestion,
  type MyQuizQuestion,
  type QuizQuestionStatus,
} from '@/services/quizQuestions'

type PageState =
  | { status: 'loading' }
  | { status: 'off' }
  | { status: 'failed'; message: string }
  | {
      status: 'ready'
      allowance: QuizQuestionStatus
      questions: MyQuizQuestion[]
      partners: QuizPartner[]
    }

/** Characters as the database counts them: one for each, emoji included. */
const lengthOf = (text: string) => Array.from(text.trim()).length

/**
 * Minha curiosidade: questions the player writes for Entre Nós. One may come up, mixed with the
 * others, in the next quiz with the partner it's for, without saying who wrote it.
 */
export function QuizQuestionsPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('quiz.questions.title'))
  const [state, setState] = useState<PageState>({ status: 'loading' })
  // null: no form. 'new': writing one. Otherwise: the question being changed.
  const [editing, setEditing] = useState<'new' | MyQuizQuestion | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const [attempt, setAttempt] = useState(0)
  const load = () => setAttempt((value) => value + 1)

  useEffect(() => {
    let current = true
    void readPage().then((next) => {
      if (current) setState(next)
    })
    return () => {
      current = false
    }
  }, [attempt])

  let body
  if (state.status === 'loading') body = <LoadingScreen />
  else if (state.status === 'off') body = <QuizUnavailable />
  else if (state.status === 'failed') {
    body = (
      <LoadFailure
        message={t('quiz.questions.loadFailed', { reason: state.message })}
        onRetry={() => {
          setState({ status: 'loading' })
          load()
        }}
      />
    )
  } else {
    const { allowance, questions, partners } = state
    const waiting = questions.filter((question) => question.status === 'queued')
    const asked = questions.filter((question) => question.status === 'used')
    body = (
      <div className="grid gap-10">
        <Card className="grid gap-4">
          <p className="flex items-start gap-2 font-semibold" role="status">
            <Lightbulb aria-hidden className="mt-0.5 size-5 shrink-0 text-crimson" />
            <span>
              {allowance.remaining > 0
                ? t('quiz.questions.remaining', { count: allowance.remaining })
                : t('quiz.questions.limitReached')}
            </span>
          </p>
          {allowance.remaining === 0 && (
            <p className="text-sm text-ink-muted">
              {t('quiz.questions.resets', { date: formatDeadline(allowance.resetsAt) })}
            </p>
          )}
          <p className="flex items-start gap-2 text-sm text-ink-muted">
            <ShieldAlert aria-hidden className="mt-0.5 size-4.5 shrink-0" />
            <span>{t('quiz.questions.authorNotice')}</span>
          </p>
          {notice && (
            <p
              role="status"
              className="flex items-start gap-2 rounded-control bg-club/10 px-3 py-2 font-semibold ring-1 ring-club/25"
            >
              <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-club" />
              <span>{notice}</span>
            </p>
          )}
          {editing === null &&
            (!allowance.receive ? (
              <p className="text-sm">{t('quiz.questions.offToWrite')}</p>
            ) : partners.length === 0 ? (
              <p className="text-sm">{t('quiz.questions.noPartners')}</p>
            ) : (
              allowance.remaining > 0 && (
                <Button
                  className="justify-self-start"
                  onClick={() => {
                    setNotice(null)
                    setEditing('new')
                  }}
                >
                  <Plus aria-hidden className="size-5" />
                  {t('quiz.questions.create')}
                </Button>
              )
            ))}
        </Card>

        {editing !== null && (
          <QuestionForm
            key={editing === 'new' ? 'new' : editing.id}
            editing={editing === 'new' ? null : editing}
            partners={partners}
            allowance={allowance}
            onCancel={() => setEditing(null)}
            onSaved={(message) => {
              setEditing(null)
              setNotice(message)
              load()
            }}
          />
        )}

        <section aria-labelledby="questions-waiting" className="grid gap-3">
          <h2 id="questions-waiting" className="font-display text-2xl font-semibold text-white">
            {t('quiz.questions.waiting')}
          </h2>
          <p className="text-velvet-200">{t('quiz.questions.waitingDescription')}</p>
          {waiting.length === 0 ? (
            <p className="text-velvet-100">{t('quiz.questions.noneWaiting')}</p>
          ) : (
            <ul className="grid gap-4 lg:grid-cols-2">
              {waiting.map((question) => (
                <QuestionItem
                  key={question.id}
                  question={question}
                  onEdit={() => {
                    setNotice(null)
                    setEditing(question)
                  }}
                  onDeleted={() => {
                    setNotice(t('quiz.questions.deleted'))
                    load()
                  }}
                />
              ))}
            </ul>
          )}
        </section>

        {asked.length > 0 && (
          <section aria-labelledby="questions-asked" className="grid gap-3">
            <h2 id="questions-asked" className="font-display text-2xl font-semibold text-white">
              {t('quiz.questions.asked')}
            </h2>
            <ul className="grid gap-4 lg:grid-cols-2">
              {asked.map((question) => (
                <QuestionItem key={question.id} question={question} />
              ))}
            </ul>
          </section>
        )}

        <Preference
          receive={allowance.receive}
          onChanged={() => {
            setNotice(null)
            load()
          }}
        />
      </div>
    )
  }

  return (
    <div className="grid gap-6">
      <div>
        <TextLink to={paths.quiz} className="gap-1.5 text-velvet-100">
          <ArrowLeft aria-hidden className="size-4" />
          {t('quiz.session.back')}
        </TextLink>
      </div>
      <PageHeader title={t('quiz.questions.title')} description={t('quiz.questions.explanation')} />
      <p className="max-w-3xl text-velvet-200">{t('quiz.questions.generalNotice')}</p>
      <div>{body}</div>
    </div>
  )
}

/** Everything the page shows: the player's allowance, their questions, and whom they can write for. */
async function readPage(): Promise<PageState> {
  const status = await getQuizQuestionStatus()
  if (status.failure) return { status: 'failed', message: status.failure.message }
  if (!status.data?.available) return { status: 'off' }
  const [questions, partners] = await Promise.all([getMyQuizQuestions(), getQuizPartners()])
  const failure = questions.failure ?? partners.failure
  if (failure) return { status: 'failed', message: failure.message }
  return {
    status: 'ready',
    allowance: status.data,
    questions: questions.data ?? [],
    partners: partners.data ?? [],
  }
}

interface QuestionFormProps {
  /** The question being changed, or null for a new one. */
  editing: MyQuizQuestion | null
  partners: QuizPartner[]
  allowance: QuizQuestionStatus
  onCancel: () => void
  onSaved: (message: string) => void
}

function QuestionForm({ editing, partners, allowance, onCancel, onSaved }: QuestionFormProps) {
  const { t } = useTranslation()
  const id = useId()
  const [partnerId, setPartnerId] = useState(editing?.partner.id ?? partners[0]?.id ?? '')
  const [body, setBody] = useState(editing?.body ?? '')
  const [options, setOptions] = useState<string[]>(
    editing?.options ?? Array.from({ length: MIN_OPTIONS }, () => ''),
  )
  const [previewing, setPreviewing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  const length = lengthOf(body)
  const tooLong = length > allowance.maxLength
  const filled = options.map((option) => option.trim())
  const optionTooLong = filled.some((option) => lengthOf(option) > allowance.optionMaxLength)
  const repeated = new Set(filled.map((option) => option.toLowerCase())).size !== filled.length
  const complete = length > 0 && filled.every((option) => option.length > 0)
  const valid = complete && !tooLong && !optionTooLong && !repeated && partnerId !== ''
  const partnerName =
    editing?.partner.username ??
    partners.find((partner) => partner.id === partnerId)?.username ??
    ''

  async function save(event: FormEvent) {
    event.preventDefault()
    if (!valid) {
      setProblem(
        repeated
          ? t('quiz.questions.form.repeated')
          : tooLong || optionTooLong
            ? t('quiz.questions.form.tooLong')
            : t('quiz.questions.form.incomplete'),
      )
      return
    }
    setBusy(true)
    setProblem(null)
    if (editing) {
      const failure = await updateQuizQuestion(editing.id, body, filled)
      setBusy(false)
      if (failure) return setProblem(failure.message)
      return onSaved(t('quiz.questions.form.changed'))
    }
    const { data, failure } = await createQuizQuestion({ partnerId, body, options: filled })
    setBusy(false)
    if (failure) return setProblem(failure.message)
    onSaved(
      data > 0
        ? `${t('quiz.questions.form.saved')} ${t('quiz.questions.remaining', { count: data })}`
        : `${t('quiz.questions.form.saved')} ${t('quiz.questions.limitReached')}`,
    )
  }

  return (
    <Card className="grid gap-5 motion-safe:animate-rise">
      <form noValidate onSubmit={(event) => void save(event)} className="grid gap-5">
        <h2 className="font-display text-2xl font-semibold">
          {editing ? t('quiz.questions.form.editTitle') : t('quiz.questions.form.title')}
        </h2>

        {editing ? (
          <p>{t('quiz.questions.form.forPartner', { username: editing.partner.username })}</p>
        ) : (
          <div>
            <label htmlFor={`${id}-partner`} className="block font-semibold">
              {t('quiz.questions.form.partner')}
            </label>
            <select
              id={`${id}-partner`}
              value={partnerId}
              onChange={(event) => setPartnerId(event.target.value)}
              className="mt-1.5 h-13 w-full min-w-0 rounded-control border-[1.5px] border-field bg-ivory px-4 text-base text-ink transition hover:border-crimson/70 focus:border-crimson focus:bg-ivory-tint"
            >
              {partners.map((partner) => (
                <option key={partner.id} value={partner.id}>
                  {partner.username} · {t(`quiz.contexts.${partner.context}`)}
                </option>
              ))}
            </select>
            <p className="mt-1 text-sm text-ink-muted">{t('quiz.questions.form.partnerHint')}</p>
          </div>
        )}

        <div>
          <label htmlFor={`${id}-body`} className="block font-semibold">
            {t('quiz.questions.form.question')}
          </label>
          <textarea
            id={`${id}-body`}
            value={body}
            rows={3}
            aria-describedby={`${id}-body-count`}
            aria-invalid={tooLong ? true : undefined}
            onChange={(event) => setBody(event.target.value)}
            className="mt-1.5 w-full min-w-0 rounded-control border-[1.5px] border-field bg-ivory px-4 py-3 text-base text-ink transition hover:border-crimson/70 focus:border-crimson focus:bg-ivory-tint"
          />
          <p
            id={`${id}-body-count`}
            aria-live="polite"
            className={cn('mt-1 text-sm', tooLong ? 'font-semibold text-heart' : 'text-ink-muted')}
          >
            {t('quiz.questions.form.count', {
              count: formatNumber(length),
              max: formatNumber(allowance.maxLength),
            })}
          </p>
        </div>

        <fieldset className="grid gap-3">
          <legend className="font-semibold">{t('quiz.questions.form.options')}</legend>
          <p className="text-sm text-ink-muted">
            {t('quiz.questions.form.optionsHint', { max: formatNumber(allowance.optionMaxLength) })}
          </p>
          {options.map((option, index) => (
            <div key={index} className="flex items-end gap-2">
              <div className="min-w-0 flex-1">
                <label htmlFor={`${id}-option-${index}`} className="block text-sm font-semibold">
                  {t('quiz.questions.form.option', { number: index + 1 })}
                </label>
                <input
                  id={`${id}-option-${index}`}
                  value={option}
                  onChange={(event) =>
                    setOptions((current) =>
                      current.map((each, at) => (at === index ? event.target.value : each)),
                    )
                  }
                  aria-invalid={lengthOf(option) > allowance.optionMaxLength ? true : undefined}
                  className="mt-1 h-12 w-full min-w-0 rounded-control border-[1.5px] border-field bg-ivory px-4 text-base text-ink transition hover:border-crimson/70 focus:border-crimson focus:bg-ivory-tint"
                />
              </div>
              {options.length > MIN_OPTIONS && index === options.length - 1 && (
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label={t('quiz.questions.form.removeOption')}
                  onClick={() => setOptions((current) => current.slice(0, -1))}
                >
                  <X aria-hidden className="size-4" />
                </Button>
              )}
            </div>
          ))}
          {options.length < MAX_OPTIONS && (
            <Button
              variant="quiet"
              size="sm"
              className="justify-self-start sm:-ml-4"
              onClick={() => setOptions((current) => [...current, ''])}
            >
              <Plus aria-hidden className="size-4" />
              {t('quiz.questions.form.addOption')}
            </Button>
          )}
        </fieldset>

        <p className="flex items-start gap-2 rounded-control bg-ivory-tint px-3 py-2 text-sm ring-1 ring-ivory-edge">
          <ShieldAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-crimson" />
          <span>{t('quiz.questions.authorNotice')}</span>
        </p>

        {previewing && complete && (
          <Preview body={body.trim()} options={filled} partnerName={partnerName} />
        )}

        {problem && <Alert>{problem}</Alert>}

        <div className="flex flex-wrap gap-3">
          <Button type="submit" loading={busy}>
            {editing ? t('quiz.questions.form.saveChanges') : t('quiz.questions.form.save')}
          </Button>
          <Button
            variant="secondary"
            disabled={!complete}
            aria-pressed={previewing}
            onClick={() => setPreviewing((value) => !value)}
          >
            <Eye aria-hidden className="size-4.5" />
            {previewing ? t('quiz.questions.form.hidePreview') : t('quiz.questions.form.preview')}
          </Button>
          <Button variant="secondary" disabled={busy} onClick={onCancel}>
            {t('quiz.questions.form.cancel')}
          </Button>
        </div>
      </form>
    </Card>
  )
}

/** The question as both players will see it in the quiz: like any other. */
function Preview({
  body,
  options,
  partnerName,
}: {
  body: string
  options: string[]
  partnerName: string
}) {
  const { t } = useTranslation()
  return (
    <section
      aria-label={t('quiz.questions.form.previewLabel')}
      className="grid gap-3 rounded-card bg-white p-4 ring-1 ring-ivory-edge sm:p-5"
    >
      <p className="text-sm font-semibold text-ink-muted">
        {t('quiz.questions.form.previewFor', { username: partnerName })}
      </p>
      <h3 className="font-display text-xl leading-snug font-semibold text-balance wrap-anywhere">
        {body}
      </h3>
      <ul className="grid gap-2">
        {options.map((option, index) => (
          <li
            key={index}
            className="flex min-h-12 items-center gap-3 rounded-control bg-ivory-tint px-4 py-2 font-semibold wrap-anywhere ring-1 ring-ivory-edge"
          >
            <span aria-hidden className="size-5 shrink-0 rounded-full ring-1 ring-ink-muted/40" />
            {option}
          </li>
        ))}
      </ul>
    </section>
  )
}

function QuestionItem({
  question,
  onEdit,
  onDeleted,
}: {
  question: MyQuizQuestion
  onEdit?: () => void
  onDeleted?: () => void
}) {
  const { t } = useTranslation()
  const [problem, setProblem] = useState<string | null>(null)
  return (
    <li>
      <Card className="grid h-full content-start gap-3 p-4 sm:p-5">
        <p className="text-sm font-semibold text-ink-muted">
          {t('quiz.questions.forPartner', { username: question.partner.username })}
        </p>
        <p className="font-display text-lg leading-snug font-semibold wrap-anywhere">
          {question.body}
        </p>
        <ul className="grid gap-1 text-[0.9375rem]">
          {question.options.map((option, index) => (
            <li key={index} className="wrap-anywhere">
              • {option}
            </li>
          ))}
        </ul>
        <p className="text-sm text-ink-muted">
          {question.status === 'used' && question.usedAt
            ? t('quiz.questions.askedOn', { date: formatDate(question.usedAt) })
            : question.expiresAt
              ? t('quiz.questions.expiresOn', { date: formatDate(question.expiresAt) })
              : null}
        </p>
        {problem && <Alert>{problem}</Alert>}
        {onEdit && onDeleted && (
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="secondary" size="sm" onClick={onEdit}>
              <PencilLine aria-hidden className="size-4" />
              {t('quiz.questions.edit')}
            </Button>
            <ConfirmButton
              label={t('quiz.questions.delete')}
              question={t('quiz.questions.deleteQuestion')}
              warning={t('quiz.questions.deleteWarning')}
              confirmLabel={t('quiz.questions.deleteConfirm')}
              keepLabel={t('quiz.questions.deleteKeep')}
              onConfirm={async () => {
                setProblem(null)
                const failure = await deleteQuizQuestion(question.id)
                if (failure) return setProblem(failure.message)
                onDeleted()
              }}
            />
          </div>
        )}
      </Card>
    </li>
  )
}

function Preference({ receive, onChanged }: { receive: boolean; onChanged: () => void }) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  async function change(on: boolean) {
    setBusy(true)
    setProblem(null)
    const failure = await setQuizQuestionPreference(on)
    setBusy(false)
    if (failure) return setProblem(failure.message)
    onChanged()
  }

  return (
    <Card className="grid gap-3">
      <h2 className="font-display text-xl font-semibold">{t('quiz.questions.preference.title')}</h2>
      <Checkbox
        label={t('quiz.questions.preference.label')}
        checked={receive}
        disabled={busy}
        onChange={(event) => void change(event.target.checked)}
      />
      <p className="text-sm text-ink-muted">{t('quiz.questions.preference.hint')}</p>
      {problem && <Alert>{problem}</Alert>}
    </Card>
  )
}
