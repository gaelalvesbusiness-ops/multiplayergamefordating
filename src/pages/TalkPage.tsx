import { ArrowLeft, Flag } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { MatchGone } from '@/components/discovery/MatchGone'
import { InteractionOption } from '@/components/interactions/InteractionOptions'
import { GesturePicker, MessagePicker } from '@/components/interactions/MessagePicker'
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
import { currentInteraction, useInteractions } from '@/hooks/useInteractions'
import { useTalkMessages } from '@/hooks/useTalkMessages'
import { useTranslation } from '@/hooks/useTranslation'
import { findAvatar } from '@/lib/avatars'
import type { TalkKind } from '@/lib/messageCatalog'
import { matchPath, paths } from '@/routes/paths'
import type { Match } from '@/services/discovery'
import { endInteraction, isOpen, markRead } from '@/services/interactions'
import { blockPlayer } from '@/services/safety'
import type { MatchesNotice } from './MatchesPage'

/** A match's predefined conversation. */
export function ConversationPage() {
  return <TalkPage kind="conversation" />
}

/** A match's friendly gestures. */
export function GesturesPage() {
  return <TalkPage kind="social" />
}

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
    <div className="pt-4 md:pt-8">
      <Link
        to={match ? matchPath(match.id) : paths.matches}
        className="inline-flex min-h-11 items-center gap-2 font-semibold text-velvet-100 hover:text-white"
      >
        <ArrowLeft aria-hidden className="size-5" />
        {match
          ? t('interactions.talk.back', { username: match.player.username })
          : t('matches.back')}
      </Link>
      <div className="mt-4">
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
  const safetyId = useId()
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
      <Card className="grid gap-5">
        {kind === 'conversation' ? (
          <MessagePicker
            lastFromThem={lastFromThem}
            sentSince={sentSince}
            onSend={(messageId) => void send(interaction.id, messageId)}
          />
        ) : (
          <GesturePicker onSend={(messageId) => void send(interaction.id, messageId)} />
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
      />
    )
  }

  return (
    <div className="grid gap-6">
      {reported && <SuccessNotice>{t('safety.report.sent')}</SuccessNotice>}

      <div className="flex items-center gap-4">
        <div className={`${portraitFrame} w-16 shrink-0 sm:w-20`}>
          <AvatarPicture avatar={findAvatar(player.avatarId)} />
        </div>
        <div className="min-w-0">
          <h1 className="font-display text-3xl leading-tight font-extrabold tracking-tight wrap-anywhere text-white sm:text-4xl">
            {t(`interactions.talk.titles.${kind}`, { username: player.username })}
          </h1>
          <p aria-live="polite" className="mt-1 text-velvet-200">
            {state.status === 'ready' &&
              (talking
                ? t(`interactions.kinds.${kind}.accepted`)
                : t(`interactions.talk.notTalking.${kind}`))}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start">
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
          className="h-[min(48dvh,30rem)] sm:h-[min(55dvh,32rem)] lg:h-[min(70dvh,40rem)]"
        />

        <div className="grid gap-6">
          {composer}

          {/* The games can be asked for from here too, as on the match's screen. */}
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
                <h2 id={safetyId} className="font-display text-xl font-bold">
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

/** Whether the page is in view, rather than in a hidden tab or a backgrounded app. */
function useVisible(): boolean {
  const [visible, setVisible] = useState(() => !document.hidden)
  useEffect(() => {
    const update = () => setVisible(!document.hidden)
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])
  return visible
}
