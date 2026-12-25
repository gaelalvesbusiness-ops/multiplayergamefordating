import { ArrowLeft, Flag } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useExperienceAction } from '@/components/experiences/experienceActions'
import { AnswerInvitation, LeaveExperience } from '@/components/experiences/ExperienceOption'
import { themeStyle } from '@/components/experiences/themeStyles'
import { InteractionOption } from '@/components/interactions/InteractionOptions'
import { ExperiencePicker } from '@/components/interactions/MessagePicker'
import { TalkHistory } from '@/components/interactions/TalkHistory'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { AvatarPicture } from '@/components/profile/AvatarPicture'
import { portraitFrame } from '@/components/profile/portraitStyles'
import { ReportForm } from '@/components/safety/ReportForm'
import { Alert } from '@/components/ui/Alert'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmButton } from '@/components/ui/ConfirmButton'
import { SuccessNotice } from '@/components/ui/SuccessNotice'
import { useArea } from '@/hooks/useArea'
import { useAuth } from '@/hooks/useAuth'
import { useDiscovery } from '@/hooks/useDiscovery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { isNoLongerAllowed, useExperiences } from '@/hooks/useExperiences'
import { useFeatures } from '@/hooks/useFeatures'
import { currentInteraction, useInteractions } from '@/hooks/useInteractions'
import { useNow } from '@/hooks/useNow'
import { useProfile } from '@/hooks/useProfile'
import { useExperienceMessages } from '@/hooks/useTalkMessages'
import { useTranslation } from '@/hooks/useTranslation'
import { useVisible } from '@/hooks/useVisible'
import { findAvatar } from '@/lib/avatars'
import { cn } from '@/lib/cn'
import { formatTimeUntil } from '@/lib/dates'
import { paths } from '@/routes/paths'
import type { Match } from '@/services/discovery'
import {
  isOpenExperience,
  markExperienceRead,
  themeLabel,
  withdrawConsent,
  type Experience,
  type ExperienceTheme,
} from '@/services/experiences'
import { isOpen } from '@/services/interactions'
import { blockPlayer, EXPERIENCE_REPORT_REASONS } from '@/services/safety'
import type { MatchesNotice } from './MatchesPage'

/**
 * A themed experience in the 18+ area. Everything here is read from the database, so after a
 * refresh or a reconnection it's just as it was: the experience, its messages, and whether it's
 * still on.
 */
export function ExperiencePage() {
  const { t } = useTranslation()
  const { experienceId } = useParams()
  const area = useArea()
  const ready = area.state.status === 'ready' && area.state.info.status === 'ready'
  const experiences = useExperiences(ready)
  const { matches } = useDiscovery()
  useDocumentTitle(t('area.title'))
  const experience =
    experiences.state.status === 'ready'
      ? experiences.state.experiences.find((found) => found.id === experienceId)
      : undefined
  // The experience this page has shown. If it then drops out of the list, it has ended: one with
  // someone who can no longer be in the area isn't listed, so as not to say why.
  const [shown, setShown] = useState<string | null>(null)
  if (experience && shown !== experience.id) setShown(experience.id)

  let content
  if (area.state.status === 'loading' || (ready && experiences.state.status === 'loading')) {
    return <LoadingScreen />
  } else if (area.state.status === 'failed') {
    content = (
      <LoadFailure
        message={t('area.loadFailed', { reason: area.state.message })}
        onRetry={() => void area.refresh()}
      />
    )
  } else if (
    !ready ||
    (experiences.state.status === 'failed' && isNoLongerAllowed(experiences.state.code))
  ) {
    content = <Gone text={t('area.experience.unavailable')} />
  } else if (experiences.state.status === 'failed') {
    content = (
      <LoadFailure
        message={t('area.experiences.loadFailed', { reason: experiences.state.message })}
        onRetry={() => void experiences.refresh()}
      />
    )
  } else {
    const match =
      experience && matches.status === 'ready'
        ? matches.matches.find((found) => found.id === experience.matchId)
        : undefined
    const theme =
      experience && area.state.status === 'ready'
        ? area.state.themes.find((found) => found.id === experience.themeId)
        : undefined
    content = experience ? (
      <ExperienceView
        key={experience.id}
        experience={experience}
        match={match ?? null}
        theme={theme ?? null}
      />
    ) : (
      <Gone text={t(shown === experienceId ? 'area.experience.over' : 'area.experience.gone')} />
    )
  }

  return (
    <div className="pt-4 md:pt-8">
      <Link
        to={paths.area}
        className="inline-flex min-h-11 items-center gap-2 font-semibold text-velvet-100 hover:text-white"
      >
        <ArrowLeft aria-hidden className="size-5" />
        {t('area.experience.back')}
      </Link>
      <div className="mt-4">{content}</div>
    </div>
  )
}

function Gone({ text }: { text: string }) {
  const { t } = useTranslation()
  return (
    <Card className="grid max-w-xl justify-items-start gap-4">
      {/* The page's heading: it's all the page says. */}
      <h1 className="font-semibold">{text}</h1>
      <ButtonLink to={paths.area} size="sm">
        {t('area.experience.back')}
      </ButtonLink>
    </Card>
  )
}

function ExperienceView({
  experience,
  match,
  theme,
}: {
  experience: Experience
  /** Null once the match has ended. */
  match: Match | null
  /** Null if this app doesn't know it. */
  theme: ExperienceTheme | null
}) {
  const { t, language } = useTranslation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const discovery = useDiscovery()
  const interactions = useInteractions()
  const { features } = useFeatures()
  const { refresh } = useExperiences(true)
  const { busy, problem: actionProblem, run } = useExperienceAction()
  const me = useProfile(user?.id ?? '')
  const now = useNow()
  const safetyId = useId()
  const playId = useId()
  const { history, pending, earlier, retryLoad, loadEarlier, send } = useExperienceMessages(
    experience.id,
  )
  const [reporting, setReporting] = useState(false)
  const [reportCancelled, setReportCancelled] = useState(false)
  const [reported, setReported] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  const username = match?.player.username ?? t('area.experiences.unknownPlayer')
  const themeName = theme ? themeLabel(theme, language).name : t('area.experiences.unknownTheme')
  const { icon: Icon, banner } = themeStyle(theme?.style)
  const expired = experience.status === 'pending' && Date.parse(experience.expiresAt) <= now
  const open = isOpenExperience(experience) && !expired
  const on = open && experience.status === 'accepted'
  useDocumentTitle(t('area.experience.title', { theme: themeName, username }))

  // Being here, with the page in view, is reading its messages.
  const visible = useVisible()
  const unread = experience.unreadCount
  useEffect(() => {
    if (unread === 0 || !visible) return
    let stale = false
    void markExperienceRead(experience.id).then((failure) => {
      if (!failure && !stale) void refresh()
    })
    return () => {
      stale = true
    }
  }, [unread, visible, experience.id, refresh])

  /** The match has ended: back to the list, saying so. */
  function ended(notice: string) {
    if (match) discovery.forgetMatch(match.id)
    void discovery.refresh()
    void navigate(paths.matches, { replace: true, state: { notice } satisfies MatchesNotice })
  }

  async function block() {
    if (!match) return
    setProblem(null)
    const failure = await blockPlayer(match.player.id)
    if (failure) return setProblem(failure.message)
    ended(t('matches.block.done', { username }))
  }

  let statusText: string
  if (on) statusText = t('area.experience.on')
  else if (open && experience.isMine) statusText = t('area.experience.pending', { username })
  else if (open) statusText = t('area.experience.incoming', { username })
  else statusText = t('area.experience.over')

  let composer = null
  if (on) {
    composer = (
      <Card>
        <ExperiencePicker
          categories={theme?.categories ?? []}
          onSend={(messageId) => void send(experience.id, messageId)}
        />
      </Card>
    )
  } else if (open && !experience.isMine) {
    composer = (
      <Card>
        <AnswerInvitation experience={experience} username={username} />
      </Card>
    )
  } else if (open) {
    composer = (
      <Card className="grid justify-items-start gap-3">
        <p className="font-semibold">
          {t('area.option.waiting', {
            username,
            time: formatTimeUntil(experience.expiresAt, now),
          })}
        </p>
        {actionProblem && <Alert>{actionProblem}</Alert>}
        <Button
          variant="secondary"
          size="sm"
          loading={busy === 'withdraw'}
          disabled={busy !== null}
          onClick={() => void run('withdraw', () => withdrawConsent(experience.id))}
        >
          {t('area.option.withdrawRequest')}
        </Button>
      </Card>
    )
  }

  // The games the theme offers, asked for and played as anywhere else, while it's on.
  const state = interactions.state
  const offersCards = theme?.activities.includes('cards') ?? false
  const ticTacToe = match ? currentInteraction(state, match.id, 'tic_tac_toe') : null
  const offersTicTacToe =
    (theme?.activities.includes('tic_tac_toe') ?? false) &&
    (features?.ticTacToe === true || (ticTacToe !== null && isOpen(ticTacToe)))
  const games =
    on && match && state.status !== 'failed' && (offersCards || offersTicTacToe) ? (
      <section aria-labelledby={playId} className="grid gap-3">
        <h2 id={playId} className="font-display text-xl font-semibold text-white">
          {t('area.experience.play')}
        </h2>
        {offersCards && (
          <InteractionOption
            match={match}
            kind="game"
            loading={state.status !== 'ready'}
            interaction={currentInteraction(state, match.id, 'game')}
          />
        )}
        {offersTicTacToe && (
          <InteractionOption
            match={match}
            kind="tic_tac_toe"
            loading={state.status !== 'ready'}
            interaction={ticTacToe}
          />
        )}
      </section>
    ) : null

  const myAvatar = me.state.status === 'ready' ? me.state.profile.avatarId : null

  return (
    <div className="grid gap-6">
      {reported && <SuccessNotice>{t('safety.report.sent')}</SuccessNotice>}

      <div className={cn('overflow-hidden rounded-card p-4 text-white shadow-card sm:p-6', banner)}>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex shrink-0 -space-x-4">
            <div className={`${portraitFrame} w-16 sm:w-20`}>
              <AvatarPicture avatar={findAvatar(myAvatar)} playerId={user?.id} />
            </div>
            <div className={`${portraitFrame} w-16 sm:w-20`}>
              <AvatarPicture
                avatar={findAvatar(match?.player.avatarId ?? null)}
                playerId={match?.player.id}
              />
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 text-sm font-semibold text-champagne">
              <Icon aria-hidden className="size-4 shrink-0" />
              {t('area.title')}
            </p>
            <h1 className="mt-1 font-display text-3xl leading-tight font-semibold tracking-tight wrap-anywhere sm:text-4xl">
              {t('area.experience.title', { theme: themeName, username })}
            </h1>
            {theme && (
              <p className="mt-1 text-white/85">{themeLabel(theme, language).description}</p>
            )}
          </div>
        </div>
        <p aria-live="polite" className="mt-4 font-semibold">
          {statusText}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start">
        <TalkHistory
          kind="experience"
          username={username}
          history={history}
          pending={pending}
          earlier={earlier}
          talking={on}
          onRetryLoad={retryLoad}
          onLoadEarlier={loadEarlier}
          onResend={
            on
              ? (message) => void send(experience.id, message.messageId, message.clientId)
              : undefined
          }
          className="h-[min(48dvh,30rem)] sm:h-[min(55dvh,32rem)] lg:h-[min(70dvh,40rem)]"
        />

        <div className="grid gap-6">
          {composer}
          {games}

          {reporting && match ? (
            <ReportForm
              player={{ id: match.player.id, username }}
              context="experience"
              reasons={EXPERIENCE_REPORT_REASONS}
              onCancel={() => {
                setReporting(false)
                setReportCancelled(true)
              }}
              onDone={({ blocked }) => {
                setReporting(false)
                setReportCancelled(false)
                if (blocked) ended(t('safety.report.sentAndBlocked', { username }))
                else setReported(true)
              }}
            />
          ) : (
            <section aria-labelledby={safetyId}>
              <Card className="grid justify-items-start gap-4">
                <h2 id={safetyId} className="font-display text-xl font-semibold">
                  {t('area.experience.safety')}
                </h2>
                {problem && <Alert>{problem}</Alert>}
                {on && <LeaveExperience experience={experience} />}
                {match && (
                  <>
                    <ConfirmButton
                      label={t('matches.block.label')}
                      question={t('matches.block.question', { username })}
                      confirmLabel={t('matches.block.confirm')}
                      keepLabel={t('matches.block.keep')}
                      onConfirm={block}
                    />
                    <Button
                      variant="quiet"
                      size="sm"
                      autoFocus={reportCancelled}
                      onClick={() => setReporting(true)}
                      className="sm:-ml-4 sm:justify-self-start"
                    >
                      <Flag aria-hidden className="size-4" />
                      {t('matches.report')}
                    </Button>
                  </>
                )}
              </Card>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
