import { ArrowLeft, Check, Hourglass, Lock, SkipForward, Sparkles, Undo2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { ActivityIllustration, ActivityMarks } from '@/components/couples/ActivityCardExtras'
import { CoupleMedallion, CoupleUnavailable } from '@/components/couples/CoupleBits'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Checkbox } from '@/components/ui/Checkbox'
import { ConfirmButton } from '@/components/ui/ConfirmButton'
import { TextLink } from '@/components/ui/TextLink'
import {
  ACTIVITY_LEVEL_CONTENT,
  ACTIVITY_LEVELS,
  FOCUS_CONTENT,
  findActivity,
  HIGHEST_ACTIVITY_LEVEL,
  isActivityLevel,
  PACK_IDS,
  type ActivityLevel,
} from '@/content/coupleActivities'
import { partnerOf, useCouple } from '@/hooks/useCouple'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useFeatures } from '@/hooks/useFeatures'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { formatDate } from '@/lib/dates'
import { paths } from '@/routes/paths'
import {
  areActivitiesOpen,
  drawCoupleActivity,
  endCoupleSession,
  getCoupleSessions,
  joinCoupleSession,
  resolveCoupleActivity,
  startCoupleSession,
  type Couple,
  type CoupleSession,
} from '@/services/couples'

/**
 * A session of couples challenges: each partner joins, choosing privately how far to go and
 * saying they're together; then the server draws activities one at a time, the same card for
 * both, which either can complete or skip; either can end it.
 */
export function CoupleSessionPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('couples.activities.name'))
  const hub = useCouple()
  const { features } = useFeatures()
  const couple = partnerOf(hub.state)

  let content
  if (hub.state.status === 'loading') content = <LoadingScreen />
  else if (hub.state.status === 'off' || features?.coupleActivities === false) {
    content = <CoupleUnavailable />
  } else if (hub.state.status === 'failed') {
    content = (
      <LoadFailure
        message={t('couples.loadFailed', { reason: hub.state.message })}
        onRetry={() => void hub.refresh()}
      />
    )
  } else if (!couple || !areActivitiesOpen(couple)) {
    content = (
      <Card className="grid max-w-xl justify-items-start gap-4">
        <CoupleMedallion />
        <div>
          <h1 className="font-display text-2xl font-semibold">
            {t('couples.session.notOpen.title')}
          </h1>
          <p className="mt-1 text-ink-muted">{t('couples.session.notOpen.text')}</p>
        </div>
      </Card>
    )
  } else {
    content = <Sessions key={couple.id} couple={couple} />
  }

  return (
    <div className="mx-auto grid max-w-2xl gap-5">
      <div>
        <TextLink to={paths.couple} className="gap-1.5 text-velvet-100">
          <ArrowLeft aria-hidden className="size-4" />
          {t('couples.session.back')}
        </TextLink>
      </div>
      {content}
    </div>
  )
}

type SessionsState =
  | { status: 'loading' }
  | { status: 'failed'; message: string }
  | { status: 'ready'; sessions: CoupleSession[] }

/** The couple's sessions, read again with every live update and regular check. */
function useSessions(coupleId: string) {
  const { changes } = useCouple()
  const [state, setState] = useState<SessionsState>({ status: 'loading' })
  const latestRequest = useRef(0)

  const reload = useCallback(async () => {
    const request = ++latestRequest.current
    const { data, failure } = await getCoupleSessions(coupleId)
    if (request !== latestRequest.current) return
    setState((current) => {
      if (!failure) return { status: 'ready', sessions: data }
      // Anything already showing is better than an error.
      return current.status === 'ready' ? current : { status: 'failed', message: failure.message }
    })
  }, [coupleId])

  useEffect(() => {
    void reload()
  }, [reload, changes])

  return { state, reload }
}

function Sessions({ couple }: { couple: Couple }) {
  const { t, language } = useTranslation()
  const { state, reload } = useSessions(couple.id)
  // The session this screen showed open: when it ends, its summary stays here.
  const [seen, setSeen] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  const sessions = state.status === 'ready' ? state.sessions : []
  const open = sessions.find(({ status }) => status !== 'ended')
  if (open && seen !== open.id) setSeen(open.id)
  const justEnded = !open ? sessions.find(({ id }) => id === seen) : undefined
  const past = sessions.filter(({ status }) => status === 'ended')

  if (state.status === 'loading') return <LoadingScreen />
  if (state.status === 'failed') {
    return (
      <LoadFailure
        message={t('couples.loadFailed', { reason: state.message })}
        onRetry={() => void reload()}
      />
    )
  }

  async function start() {
    setBusy(true)
    setProblem(null)
    const { failure } = await startCoupleSession(couple.id)
    if (failure) setProblem(failure.message)
    await reload()
    setBusy(false)
  }

  let main
  if (open && !open.myJoined) {
    main = <JoinSession couple={couple} session={open} onChange={reload} />
  } else if (open && open.status === 'waiting') {
    main = <Waiting couple={couple} session={open} onChange={reload} />
  } else if (open) {
    main = <Playing couple={couple} session={open} onChange={reload} />
  } else {
    main = (
      <Card className="grid justify-items-start gap-4 motion-safe:animate-rise">
        <CoupleMedallion size="lg" />
        {justEnded ? (
          <div>
            <h1 className="font-display text-2xl font-semibold">
              {t('couples.session.ended.title')}
            </h1>
            <p className="mt-1 text-ink-muted">
              {t('couples.session.ended.text', { count: justEnded.doneCount })}
            </p>
          </div>
        ) : (
          <div>
            <h1 className="font-display text-2xl font-semibold">{t('couples.activities.name')}</h1>
            <p className="mt-1 text-ink-muted">{t('couples.activities.description')}</p>
          </div>
        )}
        {problem && <Alert>{problem}</Alert>}
        <Button loading={busy} onClick={() => void start()}>
          <Sparkles aria-hidden className="size-5" />
          {justEnded ? t('couples.session.startAgain') : t('couples.activities.start')}
        </Button>
      </Card>
    )
  }

  return (
    <div className="grid gap-8">
      {main}
      {past.length > 0 && (
        <section aria-labelledby="couple-sessions-history" className="grid gap-3">
          <h2
            id="couple-sessions-history"
            className="font-display text-2xl font-semibold text-white"
          >
            {t('couples.session.historyHeading')}
          </h2>
          <Card className="p-0">
            <ul className="divide-y divide-ivory-edge">
              {past.map((session) => (
                <li key={session.id} className="flex items-center gap-3 p-4 sm:px-5">
                  <Check aria-hidden className="size-4.5 shrink-0 text-crimson" />
                  <span className="min-w-0 flex-1">
                    {t('couples.session.historyItem', {
                      count: session.doneCount,
                      date: formatDate(session.endedAt ?? session.createdAt),
                    })}
                  </span>
                  {session.level !== null && isActivityLevel(session.level) && (
                    <span className="text-sm text-ink-muted">
                      {ACTIVITY_LEVEL_CONTENT[session.level].name[language]}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        </section>
      )}
    </div>
  )
}

/** The levels this player can choose here: up to their own limit, in this build. */
function levelsFor(session: CoupleSession) {
  return ACTIVITY_LEVELS.filter((level) => level <= HIGHEST_ACTIVITY_LEVEL).map((level) => ({
    level,
    locked: level > session.myMaxLevel,
  }))
}

/** Joining, or changing the player's level: private, and only when the two are together. */
function LevelForm({
  session,
  onDone,
  onCancel,
  intro,
}: {
  session: CoupleSession
  onDone: () => Promise<void>
  onCancel?: () => void
  intro?: string
}) {
  const { t, language } = useTranslation()
  const choices = levelsFor(session)
  const [level, setLevel] = useState<ActivityLevel>(
    isActivityLevel(session.myLevel) ? session.myLevel : 1,
  )
  const [together, setTogether] = useState(session.myJoined)
  const [missingTogether, setMissingTogether] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!together) return setMissingTogether(true)
    setBusy(true)
    setProblem(null)
    const { failure } = await joinCoupleSession(session.id, level, PACK_IDS)
    setBusy(false)
    if (failure) return setProblem(failure.message)
    await onDone()
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="grid gap-5">
      {intro && <p className="text-ink-muted">{intro}</p>}
      <fieldset className="min-w-0">
        <legend className="mb-3 font-semibold">{t('couples.session.levelLegend')}</legend>
        <div className="grid gap-3">
          {choices.map(({ level: choice, locked }) => (
            <label
              key={choice}
              className={cn(
                'flex items-start gap-3 rounded-card p-4 ring-1 transition has-focus-visible:ring-4 has-focus-visible:ring-champagne',
                locked
                  ? 'cursor-not-allowed bg-ivory-tint text-ink-muted ring-ivory-edge'
                  : 'cursor-pointer bg-white/70',
                !locked &&
                  (level === choice
                    ? 'ring-2 ring-crimson'
                    : 'ring-ivory-edge hover:ring-crimson/40'),
              )}
            >
              <input
                type="radio"
                name="couple-level"
                checked={level === choice}
                disabled={locked}
                onChange={() => setLevel(choice)}
                className="mt-1 size-5 shrink-0 accent-crimson"
              />
              <span className="grid min-w-0 gap-0.5">
                <span className="flex items-center gap-2 font-semibold">
                  <ActivityLevelDots level={choice} />
                  {ACTIVITY_LEVEL_CONTENT[choice].name[language]}
                </span>
                <span className="text-sm text-ink-muted">
                  {ACTIVITY_LEVEL_CONTENT[choice].description[language]}
                </span>
                {locked && (
                  <span className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold">
                    <Lock aria-hidden className="size-3.5" />
                    {t('couples.session.levelLocked')}
                  </span>
                )}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <Checkbox
        label={t('couples.session.together')}
        checked={together}
        onChange={(event) => {
          setTogether(event.target.checked)
          setMissingTogether(false)
        }}
        error={missingTogether ? t('couples.session.togetherRequired') : undefined}
      />
      {problem && <Alert>{problem}</Alert>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" loading={busy}>
          <Check aria-hidden className="size-5" />
          {session.myJoined ? t('couples.session.saveLevel') : t('couples.session.join')}
        </Button>
        {onCancel && (
          <Button variant="secondary" onClick={onCancel}>
            {t('couples.session.cancelChange')}
          </Button>
        )}
      </div>
    </form>
  )
}

function ActivityLevelDots({ level }: { level: ActivityLevel }) {
  return (
    <span aria-hidden className="inline-flex gap-0.5">
      {ACTIVITY_LEVELS.map((mark) => (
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

function JoinSession({
  couple,
  session,
  onChange,
}: {
  couple: Couple
  session: CoupleSession
  onChange: () => Promise<void>
}) {
  const { t } = useTranslation()
  const username = couple.partner?.username ?? ''
  return (
    <Card className="grid gap-5 motion-safe:animate-rise">
      <div className="flex items-start gap-4">
        <CoupleMedallion />
        <div className="grid min-w-0 gap-1">
          <h1 className="font-display text-2xl font-semibold">{t('couples.session.joinTitle')}</h1>
          <p className="text-ink-muted">{t('couples.session.joinText', { username })}</p>
        </div>
      </div>
      {session.partnerJoined && (
        <p className="text-sm font-semibold text-club">
          {t('couples.session.partnerJoined', { username })}
        </p>
      )}
      <LevelForm session={session} onDone={onChange} />
      <EndSession session={session} onEnded={onChange} />
    </Card>
  )
}

/** A level choice that can be opened to change it, during a session. */
function ChangeLevel({
  session,
  onChange,
}: {
  session: CoupleSession
  onChange: () => Promise<void>
}) {
  const { t, language } = useTranslation()
  const [open, setOpen] = useState(false)
  const mine = isActivityLevel(session.myLevel) ? session.myLevel : null

  if (open) {
    return (
      <div className="grid gap-3 rounded-card bg-ivory-tint p-4 ring-1 ring-ivory-edge">
        <LevelForm
          session={session}
          onDone={async () => {
            setOpen(false)
            await onChange()
          }}
          onCancel={() => setOpen(false)}
        />
      </div>
    )
  }
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm text-ink-muted">
      {mine && (
        <span>
          {t('couples.session.yourChoice', { level: ACTIVITY_LEVEL_CONTENT[mine].name[language] })}
        </span>
      )}
      <Button variant="quiet" size="sm" onClick={() => setOpen(true)}>
        {t('couples.session.change')}
      </Button>
    </div>
  )
}

function Waiting({
  couple,
  session,
  onChange,
}: {
  couple: Couple
  session: CoupleSession
  onChange: () => Promise<void>
}) {
  const { t } = useTranslation()
  return (
    <Card className="grid gap-5">
      <div className="flex items-start gap-4">
        <CoupleMedallion />
        <p role="status" className="flex items-center gap-2 self-center font-semibold">
          <Hourglass aria-hidden className="size-5 shrink-0 text-crimson" />
          {t('couples.session.waitingPartner', { username: couple.partner?.username ?? '' })}
        </p>
      </div>
      <ChangeLevel session={session} onChange={onChange} />
      <EndSession session={session} onEnded={onChange} />
    </Card>
  )
}

/** The session under way: the card on screen, or drawing the next. */
function Playing({
  session,
  onChange,
}: {
  couple: Couple
  session: CoupleSession
  onChange: () => Promise<void>
}) {
  const { t, language } = useTranslation()
  const [busy, setBusy] = useState<string | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  // No activity left for these themes at this level: said once a draw finds none.
  const [noMore, setNoMore] = useState<number | null>(null)
  const activity = findActivity(session.cardActivityId)
  const onScreen = session.cardStatus === 'open' && session.cardNumber > 0
  const level = isActivityLevel(session.level) ? session.level : null

  async function run(
    action: string,
    request: () => Promise<{ failure: { code: string; message: string } | null }>,
  ) {
    setBusy(action)
    setProblem(null)
    const { failure } = await request()
    if (failure?.code === 'couple_no_activities') setNoMore(session.cardNumber)
    else if (failure) setProblem(failure.message)
    await onChange()
    setBusy(null)
  }

  const draw = () => void run('draw', () => drawCoupleActivity(session.id, session.cardNumber + 1))
  const resolve = (outcome: 'done' | 'skipped') =>
    void run(outcome, () => resolveCoupleActivity(session.id, session.cardNumber, outcome))

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 text-velvet-100">
        {level && (
          <p className="flex items-center gap-2 font-semibold text-white">
            <span className="rounded-full bg-wine px-3 py-1 text-sm text-champagne ring-1 ring-champagne/40">
              {t('couples.session.playingAt', {
                level: ACTIVITY_LEVEL_CONTENT[level].name[language],
              })}
            </span>
          </p>
        )}
        <p className="text-sm">
          {t('couples.session.counts', {
            done: session.doneCount,
            skipped: session.skippedCount,
          })}
        </p>
      </div>

      {onScreen ? (
        <Card className="grid gap-5 motion-safe:animate-flip">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold tracking-wide text-crimson uppercase">
              {activity ? FOCUS_CONTENT[activity.focus].name[language] : ''}
            </p>
            <p className="text-sm text-ink-muted">
              {t('couples.session.cardOf', { number: session.cardNumber })}
            </p>
          </div>
          {activity && <ActivityIllustration activity={activity} />}
          <div className="grid gap-3">
            <h1 className="font-display text-2xl leading-tight font-semibold sm:text-3xl">
              {activity ? activity.title[language] : '…'}
            </h1>
            <p className="font-romance text-xl leading-snug text-balance text-ink sm:text-2xl">
              {activity ? activity.text[language] : ''}
            </p>
            {activity && <ActivityMarks activity={activity} />}
          </div>
          {problem && <Alert>{problem}</Alert>}
          <div className="flex flex-wrap gap-3">
            <Button
              loading={busy === 'done'}
              disabled={busy !== null}
              onClick={() => resolve('done')}
            >
              <Check aria-hidden className="size-5" />
              {t('couples.session.done')}
            </Button>
            <Button
              variant="secondary"
              loading={busy === 'skipped'}
              disabled={busy !== null}
              onClick={() => resolve('skipped')}
            >
              <SkipForward aria-hidden className="size-4.5" />
              {t('couples.session.skip')}
            </Button>
          </div>
          <p className="text-sm text-ink-muted">{t('couples.session.noPenalty')}</p>
        </Card>
      ) : (
        <Card className="grid justify-items-start gap-4">
          {session.cardStatus === 'withdrawn' && (
            <p role="status" className="flex items-start gap-2">
              <Undo2 aria-hidden className="mt-0.5 size-4.5 shrink-0 text-crimson" />
              {t('couples.session.withdrawn')}
            </p>
          )}
          {(session.cardStatus === 'done' || session.cardStatus === 'skipped') && (
            <p role="status" className="text-sm font-semibold text-club">
              {t(`couples.session.outcomes.${session.cardStatus}`)}
            </p>
          )}
          {noMore === session.cardNumber ? (
            <p role="status" className="text-ink-muted">
              {t('couples.session.noMore')}
            </p>
          ) : (
            <Button loading={busy === 'draw'} onClick={draw}>
              <Sparkles aria-hidden className="size-5" />
              {session.cardNumber === 0 ? t('couples.session.draw') : t('couples.session.next')}
            </Button>
          )}
          {problem && <Alert>{problem}</Alert>}
        </Card>
      )}

      <Card className="grid gap-4 p-4 sm:p-5">
        <ChangeLevel session={session} onChange={onChange} />
        <EndSession session={session} onEnded={onChange} />
      </Card>
    </div>
  )
}

function EndSession({
  session,
  onEnded,
}: {
  session: CoupleSession
  onEnded: () => Promise<void>
}) {
  const { t } = useTranslation()
  const [problem, setProblem] = useState<string | null>(null)
  return (
    <div className="grid justify-items-start gap-3 border-t border-ivory-edge pt-4">
      {problem && <Alert>{problem}</Alert>}
      <ConfirmButton
        label={t('couples.session.end.label')}
        question={t('couples.session.end.question')}
        confirmLabel={t('couples.session.end.confirm')}
        keepLabel={t('couples.session.end.keep')}
        onConfirm={async () => {
          setProblem(null)
          const { failure } = await endCoupleSession(session.id)
          if (failure) return setProblem(failure.message)
          await onEnded()
        }}
      />
    </div>
  )
}
