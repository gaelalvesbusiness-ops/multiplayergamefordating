import { ArrowLeft, BadgeCheck, LockKeyhole, ShieldCheck } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { closedText } from '@/components/experiences/experienceActions'
import { themeStyle } from '@/components/experiences/themeStyles'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { PageHeader } from '@/components/PageHeader'
import { Alert } from '@/components/ui/Alert'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Checkbox } from '@/components/ui/Checkbox'
import { ConfirmButton } from '@/components/ui/ConfirmButton'
import { SuccessNotice } from '@/components/ui/SuccessNotice'
import { useArea } from '@/hooks/useArea'
import { useDiscovery } from '@/hooks/useDiscovery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useExperiences } from '@/hooks/useExperiences'
import { useInteractions } from '@/hooks/useInteractions'
import { useNow } from '@/hooks/useNow'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { formatDate, formatTimeUntil } from '@/lib/dates'
import { experiencePath, paths } from '@/routes/paths'
import {
  giveAreaAgreement,
  GUIDELINES_VERSION,
  isOpenExperience,
  leaveArea,
  setPreferences,
  themeLabel,
  type AreaInfo,
  type Experience,
  type ExperienceTheme,
} from '@/services/experiences'

const ELIGIBILITY = ['adult', 'agreed', 'standing'] as const
const GUIDELINES = ['adults', 'consent', 'stop', 'kind', 'pressure', 'report'] as const
const PRIVACY = ['preferences', 'ageCheck', 'consent', 'retention', 'leaving'] as const

/**
 * The 18+ area's entry: who can enter and where the player stands, its guidelines and how their
 * information is kept, and, once they've entered, their preferences and experiences. Nothing of
 * the area itself, not even its themes, is shown before the player can enter.
 */
export function AreaPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('area.title'))
  const { state, refresh } = useArea()
  const interactions = useInteractions()
  const [notice, setNotice] = useState<string | null>(null)

  let content: ReactNode
  if (state.status === 'loading') {
    content = <LoadingScreen />
  } else if (state.status === 'failed') {
    content = (
      <LoadFailure
        message={t('area.loadFailed', { reason: state.message })}
        onRetry={() => void refresh()}
      />
    )
  } else {
    const { info, themes } = state
    const hasAgreed = info.agreement === 'given' || info.agreement === 'renew'
    const leave = hasAgreed ? (
      <LeaveArea
        onLeft={() => {
          setNotice(t('area.leave.done'))
          void refresh()
          void interactions.refresh()
        }}
      />
    ) : null

    content =
      info.status === 'ready' ? (
        <Inside info={info} themes={themes} leave={leave} />
      ) : (
        <Outside info={info} leave={leave} onEntered={() => void refresh()} />
      )
  }

  return (
    <div>
      <div className="pt-4 md:pt-8">
        <Link
          to={paths.matches}
          className="inline-flex min-h-11 items-center gap-2 font-semibold text-velvet-100 hover:text-white"
        >
          <ArrowLeft aria-hidden className="size-5" />
          {t('area.back')}
        </Link>
      </div>
      <PageHeader title={t('area.title')} description={t('area.intro')} />
      <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-velvet-800 px-3 py-1 text-sm font-semibold text-velvet-100 ring-1 ring-velvet-600">
        <LockKeyhole aria-hidden className="size-4 text-champagne" />
        {t('area.tagline')}
      </p>
      <div className="mt-6 grid gap-6">
        {notice && <SuccessNotice>{notice}</SuccessNotice>}
        {content}
      </div>
    </div>
  )
}

/** For a player who can't enter: why, and what entering takes. */
function Outside({
  info,
  leave,
  onEntered,
}: {
  info: AreaInfo
  leave: ReactNode
  onEntered: () => void
}) {
  const { t } = useTranslation()
  const status = info.status

  let main: ReactNode
  if (status === 'agreement_needed') {
    main = <AgreementForm info={info} onEntered={onEntered} />
  } else if (status === 'profile_incomplete') {
    main = (
      <StatusCard title={t('area.status.profile_incomplete.title')}>
        <p>{t('area.status.profile_incomplete.text')}</p>
        <ButtonLink to={paths.profile} size="sm" className="justify-self-start">
          {t('area.status.profile_incomplete.action')}
        </ButtonLink>
      </StatusCard>
    )
  } else if (status === 'verification_needed') {
    main = (
      <StatusCard title={t('area.status.verification_needed.title')}>
        <p>{t('area.status.verification_needed.text')}</p>
        <p className="font-semibold">{t('area.status.verification_needed.notYet')}</p>
        <p className="text-sm text-ink-muted">{t('area.status.verification_needed.lapsed')}</p>
      </StatusCard>
    )
  } else if (status === 'restricted') {
    main = (
      <StatusCard title={t('area.status.restricted.title')}>
        <p>{t('area.status.restricted.text')}</p>
      </StatusCard>
    )
  } else {
    main = (
      <StatusCard title={t('area.status.unavailable.title')}>
        <p>{t('area.status.unavailable.text')}</p>
      </StatusCard>
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-start">
      <div className="grid gap-6">{main}</div>
      <div className="grid gap-6">
        <InfoList
          icon={BadgeCheck}
          title={t('area.eligibility.title')}
          items={ELIGIBILITY.map((item) => t(`area.eligibility.items.${item}`))}
        />
        <InfoList
          icon={ShieldCheck}
          title={t('area.privacy.title')}
          items={PRIVACY.map((item) => t(`area.privacy.items.${item}`))}
        />
        {leave}
      </div>
    </div>
  )
}

function StatusCard({ title, children }: { title: string; children: ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={id}>
      <Card className="grid gap-3">
        <h2 id={id} className="font-display text-2xl font-bold">
          {title}
        </h2>
        {children}
      </Card>
    </section>
  )
}

function InfoList({
  icon: Icon,
  title,
  items,
}: {
  icon: typeof ShieldCheck
  title: string
  items: string[]
}) {
  const id = useId()
  return (
    <section aria-labelledby={id}>
      <Card className="grid gap-3">
        <h2 id={id} className="flex items-center gap-2 font-display text-xl font-bold">
          <Icon aria-hidden className="size-5 shrink-0 text-crimson" />
          {title}
        </h2>
        <ul className="grid gap-2 text-sm text-ink-muted">
          {items.map((item) => (
            <li key={item} className="flex gap-2">
              <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-crimson" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </Card>
    </section>
  )
}

function Guidelines({ children }: { children?: ReactNode }) {
  const { t } = useTranslation()
  const id = useId()
  return (
    <section aria-labelledby={id}>
      <Card className="grid gap-4">
        <h2 id={id} className="font-display text-2xl font-bold">
          {t('area.guidelines.title')}
        </h2>
        <ol className="grid list-decimal gap-2 pl-5 marker:font-bold marker:text-crimson">
          {GUIDELINES.map((item) => (
            <li key={item}>{t(`area.guidelines.items.${item}`)}</li>
          ))}
        </ol>
        <p className="text-xs text-ink-muted">
          {t('area.guidelines.version', { version: GUIDELINES_VERSION })}
        </p>
        {children}
      </Card>
    </section>
  )
}

/** The guidelines, and agreeing to them. Agreeing is the only way in once the age is confirmed. */
function AgreementForm({ info, onEntered }: { info: AreaInfo; onEntered: () => void }) {
  const { t, language } = useTranslation()
  const [agreed, setAgreed] = useState(false)
  const [missing, setMissing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  async function enter(event: FormEvent) {
    event.preventDefault()
    if (!agreed) return setMissing(true)
    setBusy(true)
    setProblem(null)
    const failure = await giveAreaAgreement(language)
    setBusy(false)
    if (failure) return setProblem(failure.message)
    onEntered()
  }

  const note =
    info.agreement === 'renew'
      ? t('area.status.agreement_needed.renew')
      : info.agreement === 'withdrawn'
        ? t('area.status.agreement_needed.withdrawn')
        : t('area.status.agreement_needed.text')

  return (
    <div className="grid gap-6">
      <StatusCard title={t('area.status.agreement_needed.title')}>
        <p>{note}</p>
        <Verified info={info} />
      </StatusCard>
      <Guidelines>
        <form noValidate onSubmit={(event) => void enter(event)} className="grid gap-4">
          <Checkbox
            label={t('area.guidelines.agree')}
            checked={agreed}
            error={missing ? t('area.guidelines.agreeNeeded') : undefined}
            onChange={(event) => {
              setAgreed(event.target.checked)
              setMissing(false)
            }}
          />
          {problem && <Alert>{problem}</Alert>}
          <Button type="submit" loading={busy} className="justify-self-start">
            {t('area.guidelines.enter')}
          </Button>
        </form>
      </Guidelines>
    </div>
  )
}

function Verified({ info }: { info: AreaInfo }) {
  const { t } = useTranslation()
  if (!info.verifiedForever && !info.verifiedUntil) return null
  return (
    <p className="flex items-center gap-2 text-sm font-semibold text-club">
      <BadgeCheck aria-hidden className="size-5 shrink-0" />
      {info.verifiedUntil
        ? t('area.verified.until', { date: formatDate(info.verifiedUntil) })
        : t('area.verified.always')}
    </p>
  )
}

/** For a player who has entered: their experiences, their preferences and the themes. */
function Inside({
  info,
  themes,
  leave,
}: {
  info: AreaInfo
  themes: ExperienceTheme[]
  leave: ReactNode
}) {
  const { t } = useTranslation()
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-start">
      <div className="grid gap-6">
        <ExperienceList themes={themes} />
        <PreferencesForm info={info} themes={themes.filter((theme) => theme.isActive)} />
      </div>
      <div className="grid gap-6">
        {(info.verifiedForever || info.verifiedUntil) && (
          <Card>
            <Verified info={info} />
          </Card>
        )}
        <Guidelines />
        <InfoList
          icon={ShieldCheck}
          title={t('area.privacy.title')}
          items={PRIVACY.map((item) => t(`area.privacy.items.${item}`))}
        />
        {leave}
      </div>
    </div>
  )
}

function ExperienceList({ themes }: { themes: ExperienceTheme[] }) {
  const { t, language } = useTranslation()
  const { state } = useExperiences(true)
  const { matches } = useDiscovery()
  const now = useNow()
  const id = useId()

  let content: ReactNode
  if (state.status === 'loading') {
    content = <p className="text-ink-muted">{t('common.loading')}</p>
  } else if (state.status === 'failed') {
    content = <Alert>{t('area.experiences.loadFailed', { reason: state.message })}</Alert>
  } else if (state.experiences.length === 0) {
    content = <p className="text-ink-muted">{t('area.experiences.none')}</p>
  } else {
    content = (
      <ul className="grid gap-3">
        {state.experiences.map((experience) => {
          const theme = themes.find((found) => found.id === experience.themeId)
          const match =
            matches.status === 'ready'
              ? matches.matches.find((found) => found.id === experience.matchId)
              : undefined
          const username = match?.player.username ?? t('area.experiences.unknownPlayer')
          const name = theme ? themeLabel(theme, language).name : t('area.experiences.unknownTheme')
          const { icon: Icon, banner } = themeStyle(theme?.style)
          return (
            <li key={experience.id}>
              <Link
                to={experiencePath(experience.id)}
                className="flex items-center gap-3 rounded-card bg-ivory-tint p-3 text-ink ring-1 ring-ivory-edge transition hover:bg-white hover:ring-blush"
              >
                <span
                  className={cn(
                    'grid size-11 shrink-0 place-items-center rounded-full text-white',
                    banner,
                  )}
                >
                  <Icon aria-hidden className="size-5" />
                </span>
                <span className="grid min-w-0 flex-1 gap-0.5">
                  <span className="font-semibold wrap-anywhere">
                    {t('area.experiences.with', { theme: name, username })}
                  </span>
                  <span className="text-sm text-ink-muted">
                    {statusOf(t, experience, now, username)}
                  </span>
                </span>
                {experience.unreadCount > 0 && (
                  <span className="rounded-full passion-gradient px-2.5 py-0.5 text-xs font-bold text-white shadow-glow">
                    {t('interactions.list.unread', { count: experience.unreadCount })}
                  </span>
                )}
              </Link>
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <section aria-labelledby={id}>
      <Card className="grid gap-4">
        <h2 id={id} className="font-display text-2xl font-bold">
          {t('area.experiences.title')}
        </h2>
        {content}
      </Card>
    </section>
  )
}

function statusOf(
  t: ReturnType<typeof useTranslation>['t'],
  experience: Experience,
  now: number,
  username: string,
): string {
  const expired = experience.status === 'pending' && Date.parse(experience.expiresAt) <= now
  if (isOpenExperience(experience) && !expired) {
    if (experience.status === 'accepted') return t('area.experience.on')
    return experience.isMine
      ? t('area.option.waiting', { username, time: formatTimeUntil(experience.expiresAt, now) })
      : t('area.experience.incoming', { username })
  }
  return closedText(t, experience, expired, username)
}

/** Whether the player can be invited, and to which themes. Only they see this. */
function PreferencesForm({ info, themes }: { info: AreaInfo; themes: ExperienceTheme[] }) {
  const { t, language } = useTranslation()
  const { refresh } = useArea()
  const id = useId()
  const [open, setOpen] = useState(info.openToInvitations)
  const [chosen, setChosen] = useState(() => new Set(info.themes))
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const savedRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (saved) savedRef.current?.focus()
  }, [saved])

  async function save(event: FormEvent) {
    event.preventDefault()
    setSaved(false)
    // Only themes that are still offered.
    const wanted = themes.filter((theme) => chosen.has(theme.id)).map((theme) => theme.id)
    if (open && wanted.length === 0) return setProblem(t('area.preferences.noThemes'))
    setBusy(true)
    setProblem(null)
    const failure = await setPreferences(open, wanted)
    setBusy(false)
    if (failure) return setProblem(failure.message)
    setSaved(true)
    void refresh()
  }

  return (
    <section aria-labelledby={id}>
      <Card className="grid gap-5">
        <div>
          <h2 id={id} className="font-display text-2xl font-bold">
            {t('area.preferences.title')}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">{t('area.preferences.description')}</p>
        </div>
        <form noValidate onSubmit={(event) => void save(event)} className="grid gap-5">
          <div>
            <Checkbox
              label={t('area.preferences.open')}
              checked={open}
              aria-describedby={`${id}-open-hint`}
              onChange={(event) => {
                setOpen(event.target.checked)
                setSaved(false)
              }}
            />
            <p id={`${id}-open-hint`} className="mt-1 text-sm text-ink-muted">
              {t('area.preferences.openHint')}
            </p>
          </div>

          <fieldset className="grid gap-3">
            <legend className="mb-2 font-semibold">{t('area.preferences.themes')}</legend>
            <ul className="grid gap-3 md:grid-cols-2">
              {themes.map((theme) => {
                const label = themeLabel(theme, language)
                const { icon: Icon, banner } = themeStyle(theme.style)
                return (
                  <li key={theme.id}>
                    <div className="flex h-full flex-col overflow-hidden rounded-card bg-ivory-tint ring-2 ring-ivory-edge transition hover:ring-blush has-checked:ring-crimson">
                      <span className={cn('flex items-center gap-3 px-4 py-3 text-white', banner)}>
                        <Icon aria-hidden className="size-6 shrink-0 text-champagne" />
                        <span className="font-display text-lg leading-tight font-bold">
                          {label.name}
                        </span>
                      </span>
                      <span className="grid flex-1 gap-2 px-4 py-3">
                        <span id={`${id}-${theme.id}`} className="text-sm text-ink-muted">
                          {label.description}
                        </span>
                        <span className="flex flex-wrap gap-1.5">
                          {theme.activities.map((activity) => (
                            <span
                              key={activity}
                              className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-ink ring-1 ring-ivory-edge"
                            >
                              {t(`area.themes.activities.${activity}`)}
                            </span>
                          ))}
                        </span>
                        <label className="mt-auto flex min-h-11 cursor-pointer items-center gap-3 font-semibold text-ink">
                          <input
                            type="checkbox"
                            aria-describedby={`${id}-${theme.id}`}
                            checked={chosen.has(theme.id)}
                            onChange={(event) => {
                              const next = new Set(chosen)
                              if (event.target.checked) next.add(theme.id)
                              else next.delete(theme.id)
                              setChosen(next)
                              setSaved(false)
                            }}
                            className="size-6 shrink-0 cursor-pointer accent-crimson"
                          />
                          {label.name}
                        </label>
                      </span>
                    </div>
                  </li>
                )
              })}
            </ul>
          </fieldset>

          {problem && <Alert>{problem}</Alert>}
          {saved && (
            <p
              ref={savedRef}
              tabIndex={-1}
              className="font-semibold text-club outline-none"
              role="status"
            >
              {t('area.preferences.saved')}
            </p>
          )}
          <Button type="submit" loading={busy} className="justify-self-start">
            {t('area.preferences.save')}
          </Button>
        </form>
      </Card>
    </section>
  )
}

function LeaveArea({ onLeft }: { onLeft: () => void }) {
  const { t } = useTranslation()
  const [problem, setProblem] = useState<string | null>(null)
  return (
    <Card className="grid justify-items-start gap-3">
      {problem && <Alert>{problem}</Alert>}
      <ConfirmButton
        label={t('area.leave.label')}
        question={t('area.leave.question')}
        confirmLabel={t('area.leave.confirm')}
        keepLabel={t('area.leave.keep')}
        onConfirm={async () => {
          setProblem(null)
          const failure = await leaveArea()
          if (failure) return setProblem(failure.message)
          onLeft()
        }}
      />
    </Card>
  )
}
