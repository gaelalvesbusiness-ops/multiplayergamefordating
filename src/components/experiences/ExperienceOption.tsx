import { Gem } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { Alert } from '@/components/ui/Alert'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmButton } from '@/components/ui/ConfirmButton'
import { useArea } from '@/hooks/useArea'
import { experienceWith, useExperiences } from '@/hooks/useExperiences'
import { useFeatures } from '@/hooks/useFeatures'
import { useNow } from '@/hooks/useNow'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { formatTimeUntil } from '@/lib/dates'
import { EXPERIENCE_ANCHOR, experiencePath } from '@/routes/paths'
import type { Match } from '@/services/discovery'
import {
  acceptExperience,
  getOptions,
  isOpenExperience,
  requestExperience,
  themeLabel,
  withdrawConsent,
  type Experience,
  type ExperienceTheme,
} from '@/services/experiences'
import { ConsentNotice } from './ConsentNotice'
import { closedText, useExperienceAction } from './experienceActions'
import { themeStyle } from './themeStyles'

/** How long the card is kept in place, at most, when the page opens at it. */
const SETTLE_MS = 3000

/**
 * Inviting a match to a themed experience in the 18+ area, answering their invitation, or going
 * back to the one that's on. Only for players who can enter the area; nothing is shown otherwise.
 */
export function ExperienceOption({ match }: { match: Match }) {
  const { features } = useFeatures()
  const area = useArea(features?.adultArea === true)
  const ready = area.state.status === 'ready' && area.state.info.status === 'ready'
  if (!features?.adultArea || !ready || area.state.status !== 'ready') return null
  return <Option match={match} themes={area.state.themes} />
}

function Option({ match, themes }: { match: Match; themes: ExperienceTheme[] }) {
  const { t, language } = useTranslation()
  const navigate = useNavigate()
  const { hash } = useLocation()
  const now = useNow()
  const titleId = useId()
  const card = useRef<HTMLDivElement>(null)
  const { state } = useExperiences(true)
  const { busy, problem, setProblem, run } = useExperienceAction()
  const [options, setOptions] = useState<string[] | null>(null)
  const [chosen, setChosen] = useState<string | null>(null)
  const [agreed, setAgreed] = useState(false)
  const [missing, setMissing] = useState(false)
  const username = match.player.username

  const experience = experienceWith(state, match.id)
  const isExpired = experience?.status === 'pending' && Date.parse(experience.expiresAt) <= now
  const open = experience && isOpenExperience(experience) && !isExpired ? experience : null
  const last = experience && !open ? experience : null
  const themeOf = (id: string) => themes.find((found) => found.id === id)
  const nameOf = (id: string) => {
    const theme = themeOf(id)
    return theme ? themeLabel(theme, language).name : t('area.experiences.unknownTheme')
  }

  // The themes both have chosen, read again whenever there's nothing open.
  const needOptions = state.status === 'ready' && !open
  const lastKey = `${last?.id ?? ''}:${last?.status ?? ''}`
  useEffect(() => {
    if (!needOptions) return
    let stale = false
    void getOptions(match.id).then(({ data, failure }) => {
      if (stale) return
      if (failure) setProblem(failure.message)
      setOptions(data ?? [])
    })
    return () => {
      stale = true
    }
  }, [needOptions, match.id, lastKey, setProblem])

  // Coming from "Invite" in the 18+ area. This card may appear after the page, so the browser
  // can't find it by itself, and what's above it may still be loading and push it down: it's
  // kept in place until the page settles, or the player scrolls or taps themselves.
  useEffect(() => {
    const target = card.current
    if (hash !== `#${EXPERIENCE_ANCHOR}` || !target) return
    const place = () => target.scrollIntoView({ block: 'start' })
    const events = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const
    const observer = new ResizeObserver(place)
    const stop = () => {
      observer.disconnect()
      window.clearTimeout(timer)
      for (const name of events) window.removeEventListener(name, stop)
    }
    const timer = window.setTimeout(stop, SETTLE_MS)
    for (const name of events) window.addEventListener(name, stop, { passive: true })
    place()
    observer.observe(document.body)
    return stop
  }, [hash])

  const choice = chosen && options?.includes(chosen) ? chosen : (options?.[0] ?? null)

  async function invite() {
    if (!choice) return
    if (!agreed) return setMissing(true)
    let started: string | null = null
    const done = await run('invite', async () => {
      const { data, failure } = await requestExperience(match.id, choice, language)
      if (data?.status === 'accepted') started = data.id
      return failure
    })
    if (done) setAgreed(false)
    if (started) void navigate(experiencePath(started))
  }

  let statusText: string | null = null
  let body
  if (state.status === 'loading') {
    body = null
  } else if (state.status === 'failed') {
    body = <Alert>{t('area.experiences.loadFailed', { reason: state.message })}</Alert>
  } else if (open?.status === 'pending' && open.isMine) {
    statusText = t('area.option.waiting', {
      username,
      time: formatTimeUntil(open.expiresAt, now),
    })
    body = (
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          size="sm"
          loading={busy === 'withdraw'}
          disabled={busy !== null}
          onClick={() => void run('withdraw', () => withdrawConsent(open.id))}
        >
          {t('area.option.withdrawRequest')}
        </Button>
      </div>
    )
  } else if (open?.status === 'pending') {
    statusText = t('area.option.incoming', { username, theme: nameOf(open.themeId) })
    body = <AnswerInvitation experience={open} username={username} />
  } else if (open) {
    statusText = t('area.option.started', { theme: nameOf(open.themeId) })
    body = (
      <div className="flex flex-wrap items-center gap-2">
        <ButtonLink to={experiencePath(open.id)} size="sm">
          {t('area.option.enter')}
        </ButtonLink>
        <div className="basis-full">
          <LeaveExperience experience={open} />
        </div>
      </div>
    )
  } else {
    statusText = last && closedText(t, last, isExpired, username)
    body =
      options === null ? null : options.length === 0 ? (
        <p className="text-sm text-ink-muted">{t('area.option.none', { username })}</p>
      ) : (
        <form
          noValidate
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            void invite()
          }}
        >
          <fieldset className="grid gap-2">
            <legend className="mb-1 font-semibold">{t('area.option.choose')}</legend>
            {options.map((id) => {
              const theme = themeOf(id)
              const label = theme ? themeLabel(theme, language) : null
              const { icon: Icon } = themeStyle(theme?.style)
              return (
                <label
                  key={id}
                  className="flex min-h-11 cursor-pointer items-start gap-3 rounded-control border-[1.5px] border-field px-3 py-2 transition hover:border-crimson/70 has-checked:border-crimson has-checked:bg-crimson/6"
                >
                  <input
                    type="radio"
                    name={`${titleId}-theme`}
                    value={id}
                    checked={choice === id}
                    onChange={() => setChosen(id)}
                    className="mt-0.5 size-5 shrink-0 cursor-pointer accent-crimson"
                  />
                  <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-crimson" />
                  <span className="grid gap-0.5">
                    <span className="font-semibold">{label?.name ?? id}</span>
                    {label?.description && (
                      <span className="text-sm text-ink-muted">{label.description}</span>
                    )}
                  </span>
                </label>
              )
            })}
          </fieldset>
          <ConsentNotice
            username={username}
            agreed={agreed}
            missing={missing}
            onAgreedChange={(value) => {
              setAgreed(value)
              setMissing(false)
            }}
          />
          <div>
            <Button type="submit" size="sm" loading={busy === 'invite'} disabled={busy !== null}>
              {t('area.option.invite', { username })}
            </Button>
          </div>
        </form>
      )
  }

  return (
    <Card
      ref={card}
      id={EXPERIENCE_ANCHOR}
      role="group"
      aria-labelledby={titleId}
      aria-busy={state.status === 'loading'}
      className="grid scroll-mt-4 content-start gap-4"
    >
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-wine text-champagne ring-1 ring-champagne/30">
          <Gem aria-hidden className="size-5" />
        </span>
        <div className="min-w-0">
          <h3 id={titleId} className="font-display text-xl font-semibold">
            {t('area.option.name')}
          </h3>
          <p className="text-sm text-ink-muted">{t('area.option.description')}</p>
        </div>
      </div>

      {/* Read out when it changes, such as when the other player answers. */}
      <div aria-live="polite" className="empty:hidden">
        {statusText && <p className="font-semibold wrap-anywhere">{statusText}</p>}
      </div>

      {problem && <Alert>{problem}</Alert>}
      {body}
    </Card>
  )
}

/**
 * Accepting an invitation, with the consent notice, or declining it. Declining says nothing to
 * the other player about why.
 */
export function AnswerInvitation({
  experience,
  username,
  className,
}: {
  experience: Experience
  username: string
  className?: string
}) {
  const { t, language } = useTranslation()
  const navigate = useNavigate()
  const { busy, problem, run } = useExperienceAction()
  const [agreed, setAgreed] = useState(false)
  const [missing, setMissing] = useState(false)

  async function accept() {
    if (!agreed) return setMissing(true)
    let started = false
    await run('accept', async () => {
      const { data, failure } = await acceptExperience(experience.id, language)
      started = data === 'accepted'
      return failure
    })
    if (started) void navigate(experiencePath(experience.id))
  }

  return (
    <div className={cn('grid gap-4', className)}>
      <ConsentNotice
        username={username}
        agreed={agreed}
        missing={missing}
        onAgreedChange={(value) => {
          setAgreed(value)
          setMissing(false)
        }}
      />
      {problem && <Alert>{problem}</Alert>}
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          loading={busy === 'accept'}
          disabled={busy !== null}
          onClick={() => void accept()}
        >
          {t('area.option.accept')}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          loading={busy === 'decline'}
          disabled={busy !== null}
          onClick={() => void run('decline', () => withdrawConsent(experience.id))}
        >
          {t('area.option.decline')}
        </Button>
      </div>
    </div>
  )
}

/** Leaving an experience that's on: it ends for both straight away. */
export function LeaveExperience({
  experience,
  onLeft,
}: {
  experience: Experience
  onLeft?: () => void
}) {
  const { t } = useTranslation()
  const { problem, run } = useExperienceAction()

  return (
    <div className="grid gap-2">
      {problem && <Alert>{problem}</Alert>}
      <ConfirmButton
        label={t('area.option.leave')}
        question={t('area.option.leaveQuestion')}
        confirmLabel={t('area.option.confirmLeave')}
        keepLabel={t('area.option.keep')}
        onConfirm={async () => {
          if (await run('leave', () => withdrawConsent(experience.id))) onLeft?.()
        }}
      />
    </div>
  )
}
