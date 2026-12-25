import { ArrowLeft, Flag } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { MatchGone } from '@/components/discovery/MatchGone'
import { FlirtPanel } from '@/components/interactions/FlirtPanel'
import { InteractionOption } from '@/components/interactions/InteractionOptions'
import { MessagePicker } from '@/components/interactions/MessagePicker'
import { TalkHistory } from '@/components/interactions/TalkHistory'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { AvatarPicture } from '@/components/profile/AvatarPicture'
import { portraitFrame } from '@/components/profile/portraitStyles'
import { ReportForm } from '@/components/safety/ReportForm'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmButton } from '@/components/ui/ConfirmButton'
import { SuccessNotice } from '@/components/ui/SuccessNotice'
import { useDiscovery } from '@/hooks/useDiscovery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useFeatures } from '@/hooks/useFeatures'
import { useFitToScreen } from '@/hooks/useFitToScreen'
import { currentInteraction, useInteractions } from '@/hooks/useInteractions'
import { useNow } from '@/hooks/useNow'
import { useOnline } from '@/hooks/useOnline'
import { useTalkMessages } from '@/hooks/useTalkMessages'
import { useTranslation } from '@/hooks/useTranslation'
import { useVisible } from '@/hooks/useVisible'
import { findAvatar } from '@/lib/avatars'
import { cn } from '@/lib/cn'
import type { PredefinedMessageId, TalkKind } from '@/lib/messageCatalog'
import { prefersLessMotion } from '@/lib/motion'
import { matchPath, paths } from '@/routes/paths'
import type { Match } from '@/services/discovery'
import { endInteraction, isOpen, markRead } from '@/services/interactions'
import { blockPlayer } from '@/services/safety'
import type { MatchesNotice } from './MatchesPage'

/** A match's predefined conversation. */
export function ConversationPage() {
  return <TalkPage kind="conversation" />
}

/** A match's flirting. */
export function GesturesPage() {
  return <TalkPage kind="social" />
}

/** How long flirts wait after the database said they came too fast. */
const TOO_FAST_WAIT = 10_000

function TalkPage({ kind }: { kind: TalkKind }) {
  const { t } = useTranslation()
  const { matchId } = useParams()
  const { state, matches } = useDiscovery()
  const match =
    matches.status === 'ready' ? matches.matches.find((found) => found.id === matchId) : undefined
  useDocumentTitle(
    match
      ? t(`interactions.talk.titles.${kind}`, { username: match.player.username })
      : t('matches.title'),
  )

  const loading =
    state.status === 'loading' || (state.status === 'ready' && matches.status === 'loading')
  if (loading) return <LoadingScreen />

  return (
    <div className={kind === 'social' ? 'pt-1 md:pt-8' : 'pt-4 md:pt-8'}>
      <Link
        to={match ? matchPath(match.id) : paths.matches}
        className="inline-flex min-h-11 items-center gap-2 font-semibold text-velvet-100 hover:text-white"
      >
        <ArrowLeft aria-hidden className="size-5" />
        {match
          ? t('interactions.talk.back', { username: match.player.username })
          : t('matches.back')}
      </Link>
      <div className={kind === 'social' ? 'mt-2 md:mt-4' : 'mt-4'}>
        {match ? <Talk key={`${match.id}:${kind}`} match={match} kind={kind} /> : <MatchGone />}
      </div>
    </div>
  )
}

function Talk({ match, kind }: { match: Match; kind: TalkKind }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const discovery = useDiscovery()
  const interactions = useInteractions()
  const { state, refresh, setViewing } = interactions
  const { features } = useFeatures()
  const { history, pending, earlier, retryLoad, loadEarlier, send } = useTalkMessages(
    match.id,
    kind,
  )
  const { player } = match
  const flirting = kind === 'social'
  const safetyId = useId()
  const gamesId = useId()
  const online = useOnline()
  const now = useNow()
  // How many times in a row the database has said flirts came too fast (0: it hasn't). The flirts
  // wait a few seconds after each.
  const [tooFast, setTooFast] = useState(0)
  useEffect(() => {
    if (tooFast === 0) return
    const timer = setTimeout(() => setTooFast(0), TOO_FAST_WAIT)
    return () => clearTimeout(timer)
  }, [tooFast])
  // On a phone the flirts stay at the bottom of the screen, above the navigation, and the history
  // fills what's left above them.
  const historyBox = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const historyHeight = useFitToScreen(historyBox, panel, { enabled: flirting })
  const [reporting, setReporting] = useState(false)
  const [reportCancelled, setReportCancelled] = useState(false)
  const [reported, setReported] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  // The interaction the player ended here: focus goes to the Ask button that takes the place of
  // the messages. Not when the other player ends one.
  const [endedHere, setEndedHere] = useState<string | null>(null)

  const interaction = currentInteraction(state, match.id, kind)
  const talking = interaction?.status === 'accepted'
  const ticTacToe = currentInteraction(state, match.id, 'tic_tac_toe')

  // Messages here aren't announced elsewhere while the player is looking at them.
  useEffect(() => {
    setViewing({ matchId: match.id, kind })
    return () => setViewing(null)
  }, [match.id, kind, setViewing])

  // Being here, with the page in view, is reading them.
  const visible = useVisible()
  const unread =
    state.status === 'ready'
      ? state.interactions
          .filter((found) => found.matchId === match.id && found.kind === kind)
          .reduce((total, found) => total + found.unreadCount, 0)
      : 0
  useEffect(() => {
    if (unread === 0 || !visible) return
    let stale = false
    void markRead(match.id, kind).then((failure) => {
      if (!failure && !stale) void refresh()
    })
    return () => {
      stale = true
    }
  }, [unread, visible, match.id, kind, refresh])

  /** The match has ended: back to the list, saying so. */
  function ended(notice: string) {
    discovery.forgetMatch(match.id)
    void discovery.refresh()
    void navigate(paths.matches, { replace: true, state: { notice } satisfies MatchesNotice })
  }

  async function block() {
    setProblem(null)
    const failure = await blockPlayer(player.id)
    if (failure) return setProblem(failure.message)
    ended(t('matches.block.done', { username: player.username }))
  }

  const messages = history.status === 'ready' ? history.messages : []
  const lastIndex = messages.findLastIndex((message) => !message.isMine)
  const lastFromThem = messages[lastIndex]?.messageId ?? null
  const sentSince = messages.slice(lastIndex + 1).flatMap((message) => message.messageId ?? [])

  async function sendFlirt(messageId: PredefinedMessageId) {
    if (!interaction) return
    const failure = await send(interaction.id, messageId)
    if (failure?.code === 'too_many_messages') setTooFast((times) => times + 1)
  }

  /** Goes to the invitations to play, below, as the flirt "Convidar para jogar" does. */
  function goToGames() {
    const games = document.getElementById(gamesId)
    if (!games) return
    games.scrollIntoView({ block: 'center', behavior: prefersLessMotion() ? 'auto' : 'smooth' })
    games.querySelector<HTMLElement>('button, a[href]')?.focus({ preventScroll: true })
  }

  // Why nothing can be sent here, when not flirting: still waiting for a yes, or it's over.
  const requestOver =
    interaction !== null &&
    (interaction.status === 'pending'
      ? Date.parse(interaction.expiresAt) <= now
      : interaction.status !== 'accepted')
  const flirtNote = !flirting
    ? null
    : requestOver
      ? t('interactions.flirt.closed')
      : interaction?.status === 'pending' && interaction.isMine
        ? t('interactions.flirt.waiting')
        : null

  let composer
  if (state.status === 'failed') {
    composer = (
      <LoadFailure
        message={t('interactions.loadFailed', { reason: state.message })}
        onRetry={() => void refresh()}
      />
    )
  } else if (talking) {
    composer = (
      <Card className={flirting ? 'grid gap-5 p-4 sm:p-6' : 'grid gap-5'}>
        {kind === 'conversation' ? (
          <MessagePicker
            lastFromThem={lastFromThem}
            sentSince={sentSince}
            onSend={(messageId) => void send(interaction.id, messageId)}
          />
        ) : (
          <FlirtPanel
            onSend={(messageId) => void sendFlirt(messageId)}
            onInviteToPlay={goToGames}
            unavailable={!online ? 'offline' : tooFast > 0 ? 'too_fast' : null}
          />
        )}
      </Card>
    )
  } else {
    // Not talking now: asking, answering or waiting, as on the match's screen.
    composer = (
      <InteractionOption
        match={match}
        kind={kind}
        loading={state.status !== 'ready'}
        interaction={interaction}
        autoFocus={endedHere !== null && interaction?.id === endedHere}
        note={flirtNote}
        compact={flirting}
      />
    )
  }

  return (
    <div className={cn('grid', flirting ? 'gap-3 sm:gap-6' : 'gap-6')}>
      {reported && <SuccessNotice>{t('safety.report.sent')}</SuccessNotice>}

      <div className={cn('flex items-center', flirting ? 'gap-3 sm:gap-4' : 'gap-4')}>
        <div
          className={cn(
            portraitFrame,
            flirting ? 'w-12 shrink-0 sm:w-20' : 'w-16 shrink-0 sm:w-20',
          )}
        >
          <AvatarPicture avatar={findAvatar(player.avatarId)} playerId={player.id} />
        </div>
        <div className="min-w-0">
          <h1
            className={cn(
              'font-display leading-tight font-semibold tracking-tight wrap-anywhere text-white',
              flirting ? 'text-xl min-[23rem]:text-2xl sm:text-4xl' : 'text-3xl sm:text-4xl',
            )}
          >
            {t(`interactions.talk.titles.${kind}`, { username: player.username })}
          </h1>
          <p
            aria-live="polite"
            className={cn('mt-1 text-velvet-200', flirting && 'text-sm sm:text-base')}
          >
            {state.status === 'ready' &&
              (talking
                ? t(`interactions.kinds.${kind}.accepted`)
                : t(`interactions.talk.notTalking.${kind}`))}
          </p>
        </div>
      </div>

      {/* One column on a phone, the history first; beside each other on a wide screen. A column of
          flex items, not a grid, so the flirts can stay at the bottom of the screen as it scrolls. */}
      <div
        className={cn(
          'flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start',
          flirting ? 'gap-4 lg:gap-6' : 'gap-6',
        )}
      >
        <div
          ref={historyBox}
          style={historyHeight === undefined ? undefined : { height: historyHeight }}
          className={cn(
            'flex min-h-0 flex-col lg:row-span-3',
            flirting
              ? 'h-[min(48dvh,30rem)] lg:h-[min(70dvh,40rem)]'
              : 'h-[min(48dvh,30rem)] sm:h-[min(55dvh,32rem)] lg:h-[min(70dvh,40rem)]',
          )}
        >
          <TalkHistory
            kind={kind}
            username={player.username}
            history={history}
            pending={pending}
            earlier={earlier}
            talking={talking}
            onRetryLoad={retryLoad}
            onLoadEarlier={loadEarlier}
            onResend={
              talking
                ? (message) => void send(interaction.id, message.messageId, message.clientId)
                : undefined
            }
            className="h-full"
          />
        </div>

        <div
          ref={panel}
          className={cn(
            'lg:col-start-2',
            flirting &&
              'sticky bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-10 sm:bottom-4 lg:static keyboard-open:bottom-2',
          )}
        >
          {composer}
        </div>

        {/* The games can be asked for from here too, as on the match's screen. */}
        <div id={gamesId} className="grid gap-6 lg:col-start-2">
          {state.status !== 'failed' && (
            <InteractionOption
              match={match}
              kind="game"
              loading={state.status !== 'ready'}
              interaction={currentInteraction(state, match.id, 'game')}
            />
          )}
          {state.status !== 'failed' &&
            (features?.ticTacToe || (ticTacToe && isOpen(ticTacToe))) && (
              <InteractionOption
                match={match}
                kind="tic_tac_toe"
                loading={state.status !== 'ready'}
                interaction={ticTacToe}
              />
            )}
        </div>

        <div className="lg:col-start-2">
          {reporting ? (
            <ReportForm
              player={{ id: player.id, username: player.username }}
              context="conversation"
              onCancel={() => {
                setReporting(false)
                setReportCancelled(true)
              }}
              onDone={({ blocked }) => {
                setReporting(false)
                setReportCancelled(false)
                if (blocked) {
                  ended(t('safety.report.sentAndBlocked', { username: player.username }))
                } else {
                  setReported(true)
                }
              }}
            />
          ) : (
            <section aria-labelledby={safetyId}>
              <Card className="grid justify-items-start gap-4">
                <h2 id={safetyId} className="font-display text-xl font-semibold">
                  {t('interactions.talk.safety')}
                </h2>
                {problem && <Alert>{problem}</Alert>}
                {talking && (
                  <ConfirmButton
                    label={t(`interactions.kinds.${kind}.end`)}
                    question={t(`interactions.kinds.${kind}.endQuestion`)}
                    confirmLabel={t('interactions.actions.confirmEnd')}
                    keepLabel={t('interactions.actions.keep')}
                    onConfirm={async () => {
                      setProblem(null)
                      const failure = await endInteraction(interaction.id)
                      if (failure) setProblem(failure.message)
                      else setEndedHere(interaction.id)
                      await refresh()
                    }}
                  />
                )}
                <ConfirmButton
                  label={t('matches.block.label')}
                  question={t('matches.block.question', { username: player.username })}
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
              </Card>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
