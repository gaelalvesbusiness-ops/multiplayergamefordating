import { BookOpen, Check, Hourglass, Play, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Alert } from '@/components/ui/Alert'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmButton } from '@/components/ui/ConfirmButton'
import { ACTIVITY_FOCUSES, FOCUS_CONTENT, type ActivityFocus } from '@/content/coupleActivities'
import { useCouple } from '@/hooks/useCouple'
import type { Loadable } from '@/hooks/useCoupleDetails'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { paths } from '@/routes/paths'
import {
  joinCoupleActivities,
  leaveCoupleActivities,
  setCoupleFocuses,
  startCoupleSession,
  type Couple,
  type CoupleSession,
} from '@/services/couples'
import { CoupleSection } from './CoupleBits'

const POINTS = ['together', 'level', 'skip', 'intimate'] as const

/**
 * Couples challenges on the dashboard: agreeing to them (both must), each partner's private
 * themes, and starting or going back to a session. Withdrawing is always here, and so is the way
 * to the activity catalogue.
 */
export function CoupleChallengesPanel({
  couple,
  sessions,
  onNotice,
}: {
  couple: Couple
  sessions: Loadable<CoupleSession[]>
  onNotice: (text: string) => void
}) {
  const { t } = useTranslation()
  const username = couple.partner?.username ?? ''

  return (
    <CoupleSection
      id="couple-challenges"
      title={t('couples.activities.name')}
      description={t('couples.activities.description')}
    >
      {couple.myActivities ? (
        <Card className="grid gap-5">
          {!couple.partnerActivities ? (
            <p role="status" className="flex items-center gap-2 font-semibold text-crimson">
              <Hourglass aria-hidden className="size-4.5" />
              {t('couples.activities.waitingPartner', { username })}
            </p>
          ) : (
            <StartSession couple={couple} sessions={sessions} />
          )}
          <Focuses couple={couple} />
          <div className="border-t border-ivory-edge pt-4">
            <LeaveChallenges couple={couple} onNotice={onNotice} />
          </div>
        </Card>
      ) : (
        <Agree couple={couple} />
      )}
      <ButtonLink
        variant="secondary"
        size="sm"
        to={paths.coupleCatalogue}
        className="justify-self-start"
      >
        <BookOpen aria-hidden className="size-4.5" />
        {t('couples.catalogue.open')}
      </ButtonLink>
    </CoupleSection>
  )
}

function Agree({ couple }: { couple: Couple }) {
  const { t, language } = useTranslation()
  const hub = useCouple()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  async function agree() {
    setBusy(true)
    setProblem(null)
    const { failure } = await joinCoupleActivities(couple.id, language)
    if (failure) setProblem(failure.message)
    await hub.refresh()
    setBusy(false)
  }

  return (
    <Card className="grid gap-4">
      <h3 className="font-display text-xl font-semibold">{t('couples.activities.agreeHeading')}</h3>
      <ul className="grid gap-2">
        {POINTS.map((point) => (
          <li key={point} className="flex items-start gap-2">
            <Check aria-hidden className="mt-0.5 size-4.5 shrink-0 text-crimson" />
            {t(`couples.activities.points.${point}`)}
          </li>
        ))}
      </ul>
      {couple.partnerActivities && couple.partner && (
        <p className="text-sm font-semibold text-club">
          {t('couples.activities.partnerAgreed', { username: couple.partner.username })}
        </p>
      )}
      {problem && <Alert>{problem}</Alert>}
      <Button className="justify-self-start" loading={busy} onClick={() => void agree()}>
        {t('couples.activities.agree')}
      </Button>
    </Card>
  )
}

function StartSession({
  couple,
  sessions,
}: {
  couple: Couple
  sessions: Loadable<CoupleSession[]>
}) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const open =
    sessions.status === 'ready'
      ? sessions.value.find(({ status }) => status !== 'ended')
      : undefined

  async function start() {
    setBusy(true)
    setProblem(null)
    const { failure } = await startCoupleSession(couple.id)
    setBusy(false)
    if (failure) return setProblem(failure.message)
    void navigate(paths.coupleChallenges)
  }

  return (
    <div className="grid gap-3">
      {problem && <Alert>{problem}</Alert>}
      {open ? (
        <ButtonLink to={paths.coupleChallenges} className="justify-self-start">
          <Play aria-hidden className="size-5" />
          {t('couples.activities.continue')}
        </ButtonLink>
      ) : (
        <Button className="justify-self-start" loading={busy} onClick={() => void start()}>
          <Sparkles aria-hidden className="size-5" />
          {t('couples.activities.start')}
        </Button>
      )}
    </div>
  )
}

/** The themes this player is open to. The partner never sees them: only what both tick comes up. */
function Focuses({ couple }: { couple: Couple }) {
  const { t, language } = useTranslation()
  const hub = useCouple()
  const [chosen, setChosen] = useState<ActivityFocus[]>(() =>
    ACTIVITY_FOCUSES.filter((focus) => couple.myFocuses.includes(focus)),
  )
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const changed =
    chosen.length !== couple.myFocuses.length ||
    chosen.some((focus) => !couple.myFocuses.includes(focus))

  function toggle(focus: ActivityFocus) {
    setSaved(false)
    setProblem(null)
    setChosen((current) =>
      current.includes(focus) ? current.filter((one) => one !== focus) : [...current, focus],
    )
  }

  async function save() {
    if (chosen.length === 0) return setProblem(t('couples.activities.focusesNeedOne'))
    setBusy(true)
    setProblem(null)
    const { failure } = await setCoupleFocuses(couple.id, chosen)
    setBusy(false)
    if (failure) return setProblem(failure.message)
    setSaved(true)
    await hub.refresh()
  }

  return (
    <fieldset className="grid gap-3">
      <legend className="font-display text-lg font-semibold">
        {t('couples.activities.focusesHeading')}
      </legend>
      <p className="-mt-1 text-sm text-ink-muted">
        {t('couples.activities.focusesText', { username: couple.partner?.username ?? '' })}
      </p>
      <div className="flex flex-wrap gap-2">
        {ACTIVITY_FOCUSES.map((focus) => {
          const on = chosen.includes(focus)
          return (
            <label
              key={focus}
              className={cn(
                'inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-semibold ring-1 transition has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-crimson',
                on
                  ? 'bg-wine text-white ring-wine'
                  : 'bg-ivory-tint text-ink ring-ivory-edge hover:ring-crimson/40',
              )}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={on}
                onChange={() => toggle(focus)}
              />
              {on && <Check aria-hidden className="size-4" />}
              {FOCUS_CONTENT[focus].name[language]}
            </label>
          )
        })}
      </div>
      {problem && <Alert>{problem}</Alert>}
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          size="sm"
          loading={busy}
          disabled={!changed}
          onClick={() => void save()}
        >
          {t('couples.activities.focusesSave')}
        </Button>
        {saved && !changed && (
          <p role="status" className="text-sm font-semibold text-club">
            {t('couples.activities.focusesSaved')}
          </p>
        )}
      </div>
    </fieldset>
  )
}

function LeaveChallenges({
  couple,
  onNotice,
}: {
  couple: Couple
  onNotice: (text: string) => void
}) {
  const { t } = useTranslation()
  const hub = useCouple()
  const [problem, setProblem] = useState<string | null>(null)
  return (
    <div className="grid justify-items-start gap-3">
      {problem && <Alert>{problem}</Alert>}
      <ConfirmButton
        label={t('couples.activities.leave.label')}
        question={t('couples.activities.leave.question')}
        confirmLabel={t('couples.activities.leave.confirm')}
        keepLabel={t('couples.activities.leave.keep')}
        onConfirm={async () => {
          setProblem(null)
          const { failure } = await leaveCoupleActivities(couple.id)
          if (failure) return setProblem(failure.message)
          onNotice(t('couples.activities.leave.done'))
          await hub.refresh()
        }}
      />
    </div>
  )
}
