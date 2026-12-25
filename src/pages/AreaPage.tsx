import { ArrowLeft, BadgeCheck, LockKeyhole, ShieldCheck } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { closedText } from '@/components/experiences/experienceActions'
import { themeStyle } from '@/components/experiences/themeStyles'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { PageHeader } from '@/components/PageHeader'
import { AvatarPicture } from '@/components/profile/AvatarPicture'
import { portraitFrame } from '@/components/profile/portraitStyles'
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
import { findAvatar } from '@/lib/avatars'
import { cn } from '@/lib/cn'
import { formatDate, formatTimeUntil } from '@/lib/dates'
import { experiencePath, inviteToExperiencePath, paths } from '@/routes/paths'
import {
  getOptions,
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
const STEPS = ['choose', 'invite', 'agree'] as const
/**
 * How many matches the invite list checks. Each check counts towards the player's reading
 * allowance (60 a minute), so the list stays well inside it, even when read again.
 */
const MOST_CHECKED = 10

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
        <Outside
          info={info}
          leave={leave}
          onEntered={() => {
            // "You left the 18+ area" no longer applies.
            setNotice(null)
            void refresh()
          }}
        />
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
        <h2 id={id} className="font-display text-2xl font-semibold">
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
        <h2 id={id} className="flex items-center gap-2 font-display text-xl font-semibold">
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
        <h2 id={id} className="font-display text-2xl font-semibold">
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

/**
 * For a player who has entered: how experiences work, their experiences, the matches they can
 * invite, and their preferences.
 */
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
        <HowItWorks />
        <ExperienceList themes={themes} />
        <InviteList info={info} themes={themes} />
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

/** The three steps from choosing themes to an experience. */
function HowItWorks() {
  const { t } = useTranslation()
  const id = useId()
  return (
    <section aria-labelledby={id}>
      <Card className="grid gap-4">
        <h2 id={id} className="font-display text-2xl font-semibold">
          {t('area.howItWorks.title')}
        </h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step} className="flex gap-3 sm:flex-col">
              <span
                aria-hidden
                className="grid size-9 shrink-0 place-items-center rounded-full bg-wine font-display font-semibold text-champagne ring-1 ring-champagne/30"
              >
                {index + 1}
              </span>
              <span className="grid content-start gap-1">
                <span className="font-semibold">{t(`area.howItWorks.steps.${step}.title`)}</span>
                <span className="text-sm text-ink-muted">
                  {t(`area.howItWorks.steps.${step}.text`)}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </Card>
    </section>
  )
}

/** What the invite list found: the themes each match can be invited to. */
interface Checked {
  /** The matches and preferences it was read for, with the round. */
  key: string
  options: Record<string, string[]>
  problem: string | null
}

/**
 * The matches the player can invite now, and to which themes: what each match's page would
 * offer. Like there, it never says why a match can't be invited, so nobody's preferences show.
 * Matches with an experience open are left out: they're under "Your experiences".
 */
function InviteList({ info, themes }: { info: AreaInfo; themes: ExperienceTheme[] }) {
  const { t, language } = useTranslation()
  const { matches } = useDiscovery()
  const { state } = useExperiences(true)
  const now = useNow()
  const id = useId()
  const [checked, setChecked] = useState<Checked | null>(null)
  const [round, setRound] = useState(0)

  const isOpen = info.openToInvitations && info.themes.length > 0
  const all = matches.status === 'ready' ? matches.matches : []
  const ids = all
    .slice(0, MOST_CHECKED)
    .map((match) => match.id)
    .join(',')
  // Read again when the player's preferences change, or they ask.
  const key = `${ids}|${String(info.openToInvitations)}|${info.themes.join(',')}|${round}`

  useEffect(() => {
    if (!isOpen || !ids) return
    let stale = false
    void Promise.all(
      ids.split(',').map(async (matchId) => [matchId, await getOptions(matchId)] as const),
    ).then((results) => {
      if (stale) return
      const options: Record<string, string[]> = {}
      let problem: string | null = null
      for (const [matchId, { data, failure }] of results) {
        options[matchId] = data ?? []
        problem ??= failure?.message ?? null
      }
      setChecked({ key, options, problem })
    })
    return () => {
      stale = true
    }
  }, [isOpen, ids, key])

  // One experience at a time in a match. An invitation that has run out no longer counts.
  const busy = new Set(
    state.status === 'ready'
      ? state.experiences
          .filter(
            (experience) =>
              isOpenExperience(experience) &&
              !(experience.status === 'pending' && Date.parse(experience.expiresAt) <= now),
          )
          .map((experience) => experience.matchId)
      : [],
  )
  const current = checked?.key === key ? checked : null
  const nameOf = (themeId: string) => {
    const theme = themes.find((found) => found.id === themeId)
    return theme ? themeLabel(theme, language).name : t('area.experiences.unknownTheme')
  }

  let content: ReactNode
  if (matches.status === 'loading') {
    content = <p className="text-ink-muted">{t('common.loading')}</p>
  } else if (matches.status === 'failed') {
    content = <Alert>{t('area.invites.loadFailed', { reason: matches.message })}</Alert>
  } else if (all.length === 0) {
    content = <p className="text-ink-muted">{t('area.invites.noMatches')}</p>
  } else if (!isOpen) {
    content = <p className="text-ink-muted">{t('area.invites.notOpen')}</p>
  } else if (!current) {
    content = <p className="text-ink-muted">{t('area.invites.checking')}</p>
  } else {
    const invitable = all.filter(
      (match) => (current.options[match.id]?.length ?? 0) > 0 && !busy.has(match.id),
    )
    content = (
      <>
        {current.problem && (
          <Alert>{t('area.invites.checkFailed', { reason: current.problem })}</Alert>
        )}
        {invitable.length === 0 ? (
          <p className="text-ink-muted">{t('area.invites.none')}</p>
        ) : (
          <ul className="grid gap-3">
            {invitable.map((match) => (
              <li
                key={match.id}
                className="flex flex-wrap items-center gap-3 rounded-card bg-ivory-tint p-3 ring-1 ring-ivory-edge"
              >
                <div className={cn(portraitFrame, 'w-14 shrink-0')}>
                  <AvatarPicture
                    avatar={findAvatar(match.player.avatarId)}
                    playerId={match.player.id}
                  />
                </div>
                <div className="grid min-w-0 flex-1 basis-40 gap-1.5">
                  <span className="font-semibold wrap-anywhere">{match.player.username}</span>
                  <ul aria-label={t('area.invites.themes')} className="flex flex-wrap gap-1.5">
                    {(current.options[match.id] ?? []).map((themeId) => {
                      const theme = themes.find((found) => found.id === themeId)
                      const { icon: Icon, banner } = themeStyle(theme?.style)
                      return (
                        <li
                          key={themeId}
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold text-white',
                            banner,
                          )}
                        >
                          <Icon aria-hidden className="size-3.5 shrink-0 text-champagne" />
                          {nameOf(themeId)}
                        </li>
                      )
                    })}
                  </ul>
                </div>
                <ButtonLink
                  to={inviteToExperiencePath(match.id)}
                  size="sm"
                  aria-label={t('area.option.invite', { username: match.player.username })}
                >
                  {t('area.invites.invite')}
                </ButtonLink>
              </li>
            ))}
          </ul>
        )}
      </>
    )
  }

  const canCheck = matches.status === 'ready' && all.length > 0 && isOpen
  return (
    <section aria-labelledby={id} aria-busy={canCheck && !current}>
      <Card className="grid gap-4">
        <div>
          <h2 id={id} className="font-display text-2xl font-semibold">
            {t('area.invites.title')}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">{t('area.invites.description')}</p>
        </div>
        {content}
        {canCheck && all.length > MOST_CHECKED && (
          <p className="text-sm text-ink-muted">
            {t('area.invites.more', { count: MOST_CHECKED })}
          </p>
        )}
        {canCheck && (
          <Button
            variant="secondary"
            size="sm"
            loading={!current}
            disabled={!current}
            className="justify-self-start"
            onClick={() => setRound((value) => value + 1)}
          >
            {t('area.invites.checkAgain')}
          </Button>
        )}
      </Card>
    </section>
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
                  <span className="rounded-full bg-crimson px-2.5 py-0.5 text-xs font-bold text-white">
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
        <h2 id={id} className="font-display text-2xl font-semibold">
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
          <h2 id={id} className="font-display text-2xl font-semibold">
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
                        <span className="font-display text-lg leading-tight font-semibold">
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
