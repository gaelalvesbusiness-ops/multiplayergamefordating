import { ArrowLeft, CloudOff, Hourglass, Mail, PartyPopper, RotateCw } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { AvatarPicture } from '@/components/profile/AvatarPicture'
import { portraitFrame } from '@/components/profile/portraitStyles'
import { CoupleTogether } from '@/components/truthOrDare/CoupleTogether'
import { LevelControl } from '@/components/truthOrDare/LevelControl'
import { LevelSetup } from '@/components/truthOrDare/LevelSetup'
import { PlaceChoice } from '@/components/truthOrDare/PlaceChoice'
import { SpinningWheel, type WheelResult } from '@/components/truthOrDare/SpinningWheel'
import { TruthOrDareMedallion } from '@/components/truthOrDare/TruthOrDareMedallion'
import { TruthOrDareUnavailable } from '@/components/truthOrDare/TruthOrDareUnavailable'
import { TurnHistory } from '@/components/truthOrDare/TurnHistory'
import { TurnResult } from '@/components/truthOrDare/TurnResult'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { GamePhotos, PhotoConsent } from '@/components/viewOncePhotos'
import { ConfirmButton } from '@/components/ui/ConfirmButton'
import { TextLink } from '@/components/ui/TextLink'
import { SEGMENT_CONTENT } from '@/content/truthOrDare'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useOnline } from '@/hooks/useOnline'
import { useFeatures } from '@/hooks/useFeatures'
import { gameVersion, useTruthOrDare } from '@/hooks/useTruthOrDare'
import { useTruthOrDareGame } from '@/hooks/useTruthOrDareGame'
import { useTruthOrDareMode } from '@/hooks/useTruthOrDareMode'
import { useTranslation } from '@/hooks/useTranslation'
import { findAvatar } from '@/lib/avatars'
import { formatDeadline } from '@/lib/dates'
import { paths, truthOrDarePath } from '@/routes/paths'
import {
  acceptTruthOrDare,
  closeTruthOrDare,
  inviteToTruthOrDare,
  isTruthOrDareOver,
  isTurnOver,
  spinTruthOrDare,
  type GameMode,
  type TruthOrDareGame,
  type TruthOrDareTurn,
} from '@/services/truthOrDare'

/** One game: its invitation, the players' levels, the wheel and each turn, then its summary. */
export function TruthOrDareGamePage() {
  const { t } = useTranslation()
  useDocumentTitle(t('truthOrDare.name'))
  const { gameId = '' } = useParams()
  const hub = useTruthOrDare()
  const { game, loadingGame, turns, reload } = useTruthOrDareGame(gameId)
  const online = useOnline()

  // After the player's own change. The turns follow the game: useTruthOrDareGame reads them again
  // once the games show it changed.
  const refresh = hub.refreshAfterChange

  let content
  if (hub.state.status === 'off') content = <TruthOrDareUnavailable />
  else if (loadingGame) content = <LoadingScreen />
  else if (hub.state.status === 'failed' && !game) {
    content = (
      <LoadFailure
        message={t('truthOrDare.game.loadFailed', { reason: hub.state.message })}
        onRetry={() => void hub.refresh()}
      />
    )
  } else if (!game) content = <NotFound />
  else if (game.status === 'invited') content = <Invitation game={game} onChange={refresh} />
  else if (game.status === 'declined' || game.status === 'cancelled' || game.status === 'expired') {
    content = <Closed game={game} />
  } else if (game.status === 'setup') {
    content = <Setup key={game.id} game={game} onChange={refresh} />
  } else if (turns.status === 'loading') content = <LoadingScreen />
  else if (turns.status === 'failed') {
    content =
      turns.code === 'truth_or_dare_not_found' ? (
        <NotFound />
      ) : (
        <LoadFailure
          message={t('truthOrDare.game.loadFailed', { reason: turns.message })}
          onRetry={() => void reload()}
        />
      )
  } else if (game.status === 'active') {
    content = <ActiveGame key={game.id} game={game} turns={turns.turns} onChange={refresh} />
  } else {
    content = <Finished game={game} turns={turns.turns} />
  }

  return (
    <div className="mx-auto grid max-w-3xl gap-5">
      <div>
        <TextLink to={paths.truthOrDare} className="gap-1.5 text-velvet-100">
          <ArrowLeft aria-hidden className="size-4" />
          {t('truthOrDare.game.back')}
        </TextLink>
      </div>
      {!online && game && !isTruthOrDareOver(game.status) && (
        <p className="flex items-start gap-2 rounded-card bg-velvet-950/60 px-4 py-3 text-velvet-100 ring-1 ring-champagne/25">
          <CloudOff aria-hidden className="mt-0.5 size-5 shrink-0 text-champagne" />
          <span>{t('truthOrDare.game.offline')}</span>
        </p>
      )}
      {content}
    </div>
  )
}

/** Before the first spin: each player's level, and where they're playing from. */
function Setup({ game, onChange }: { game: TruthOrDareGame; onChange: () => Promise<void> }) {
  const { features } = useFeatures()
  const { mode, reload } = useTruthOrDareMode(
    game.id,
    gameVersion(game),
    features ? features.gameResponses : null,
  )
  const changed = async () => {
    await onChange()
    reload()
  }
  return (
    <div className="grid gap-5">
      <GameHeader game={game} />
      <LevelSetup game={game} onChange={onChange} />
      <PlaceChoice game={game} mode={mode} onChange={changed} />
      <CoupleTogether game={game} onChange={changed} />
      <PhotoConsent game={game} onChange={onChange} />
      <PlayNote mode={mode} className="text-velvet-200" />
      <LeaveGame game={game} onLeft={onChange} />
    </div>
  )
}

/**
 * How the game is played: at a distance, answers are written here; together, or with answers off,
 * they're said aloud.
 */
function PlayNote({ mode, className }: { mode: GameMode | null; className: string }) {
  const { t } = useTranslation()
  let note: string
  if (mode?.responsesOn) {
    note = mode.inPerson ? t('responses.inPersonNote') : t('responses.playAnywhere')
  } else note = t('truthOrDare.game.outLoud')
  return <p className={className}>{note}</p>
}

function NotFound() {
  const { t } = useTranslation()
  return (
    <Card className="grid max-w-xl gap-2">
      <h1 className="font-display text-2xl font-semibold">
        {t('truthOrDare.game.notFound.title')}
      </h1>
      <p className="text-ink-muted">{t('truthOrDare.game.notFound.text')}</p>
    </Card>
  )
}

/** The other player, and where the game is: on the dark background, above the wheel. */
function GameHeader({ game }: { game: TruthOrDareGame }) {
  const { t } = useTranslation()
  const { username } = game.partner
  return (
    <div className="flex items-center gap-4">
      <div className={`${portraitFrame} w-14 shrink-0 sm:w-16`}>
        <AvatarPicture avatar={findAvatar(game.partner.avatarId)} playerId={game.partner.id} />
      </div>
      <div className="grid min-w-0 flex-1 gap-0.5">
        <p className="text-sm font-semibold text-velvet-200">
          {t('truthOrDare.hub.with', { username })} · {t(`truthOrDare.contexts.${game.context}`)}
        </p>
        <h1 className="font-display text-2xl leading-tight font-semibold text-white sm:text-3xl">
          {t('truthOrDare.name')}
        </h1>
        {game.status === 'active' && (
          <p className="text-velvet-100">
            {t('truthOrDare.game.turnOf', { turn: game.turnNumber, total: game.turnCount })} ·{' '}
            <span className="font-semibold text-champagne">
              {game.myTurn
                ? t('truthOrDare.game.yourTurn')
                : t('truthOrDare.game.theirTurn', { username })}
            </span>
          </p>
        )}
      </div>
    </div>
  )
}

/**
 * The game being played. The wheel spins on this screen only for a spin it saw coming: one made
 * here, or one the other player made while the turn waited on screen. A spin that was already
 * there (on opening the game, after reconnecting) is shown where the wheel stopped.
 */
function ActiveGame({
  game,
  turns,
  onChange,
}: {
  game: TruthOrDareGame
  turns: TruthOrDareTurn[]
  onChange: () => Promise<void>
}) {
  const { t, language } = useTranslation()
  const username = game.partner.username
  const [spun, setSpun] = useState<TruthOrDareTurn | null>(null)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [settled, setSettled] = useState<string | null>(null)
  const { features } = useFeatures()
  const {
    mode,
    ready: modeReady,
    reload: reloadMode,
  } = useTruthOrDareMode(game.id, gameVersion(game), features ? features.gameResponses : null)
  const changed = async () => {
    await onChange()
    reloadMode()
  }

  // The turn this screen saw waiting for its spin: its spin, when it comes, turns the wheel here.
  const waiting = game.turnStatus === null ? game.turnNumber : null
  const [seen, setSeen] = useState<number | null>(waiting)
  if (waiting !== null && seen !== waiting) setSeen(waiting)

  const current =
    turns.find((turn) => turn.turnNumber === game.turnNumber) ??
    (spun?.turnNumber === game.turnNumber ? spun : undefined)
  // The wheel shows the current turn's spin, or stays where the last one stopped.
  const onWheel = current ?? turns.at(-1)
  const result: WheelResult | null = onWheel
    ? {
        key: `${game.id}:${onWheel.turnNumber}`,
        segment: onWheel.segment,
        landing: onWheel.landing,
      }
    : null
  const spinning = result !== null && onWheel?.turnNumber === seen && settled !== result.key
  const showResult = current && !isTurnOver(current.status) && !spinning

  async function spin() {
    setBusy(true)
    setProblem(null)
    const { data, failure } = await spinTruthOrDare(game.id, game.turnNumber)
    setBusy(false)
    if (failure) {
      setProblem(failure.message)
    } else if (data.segment) {
      setSpun({
        turnNumber: data.turnNumber,
        byMe: true,
        segment: data.segment,
        landing: data.landing,
        chosenKind: null,
        promptId: data.promptId,
        activityId: data.activityId,
        level: game.level ?? 1,
        status: data.status,
        resolvedByMe: false,
        spunAt: new Date().toISOString(),
        resolvedAt: null,
        responses: [],
      })
    }
    await onChange()
  }

  let status: string
  if (spinning) status = t('truthOrDare.wheel.spinning')
  else if (current && onWheel) {
    status = t('truthOrDare.wheel.landed', {
      segment: SEGMENT_CONTENT[onWheel.segment].name[language],
    })
  } else if (game.myTurn) status = t('truthOrDare.wheel.yourTurn')
  else status = t('truthOrDare.wheel.waitingSpin', { username })

  return (
    <div className="grid gap-6">
      <GameHeader game={game} />
      <LevelControl game={game} onChange={onChange} />
      <PlaceChoice game={game} mode={mode} onChange={changed} />
      <CoupleTogether game={game} onChange={changed} />
      <PhotoConsent game={game} onChange={onChange} />

      <section className="grid gap-5">
        <SpinningWheel
          segments={game.segments}
          result={result}
          spin={result !== null && onWheel?.turnNumber === seen}
          onSettled={setSettled}
        />
        <p aria-live="polite" className="text-center font-display text-xl font-semibold text-white">
          {status}
        </p>
        {game.myTurn && game.turnStatus === null && !current && (
          <div className="grid justify-items-center gap-3">
            {problem && <Alert>{problem}</Alert>}
            <Button loading={busy} onClick={() => void spin()} className="min-w-56">
              <RotateCw aria-hidden className="size-5" />
              {t('truthOrDare.wheel.spin')}
            </Button>
          </div>
        )}
      </section>

      {showResult && current && (
        <TurnResult
          key={current.turnNumber}
          game={game}
          turn={current}
          mode={mode}
          modeReady={modeReady}
          onChange={onChange}
        />
      )}

      <GamePhotos game={game} />
      <PlayNote mode={mode} className="text-sm text-velvet-200" />
      <TurnHistory game={game} turns={turns} title={t('truthOrDare.game.history.heading')} />
      <LeaveGame game={game} onLeft={onChange} />
    </div>
  )
}

/** A completed game, or one that ended before its last turn: its turns, and playing again. */
function Finished({ game, turns }: { game: TruthOrDareGame; turns: TruthOrDareTurn[] }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const hub = useTruthOrDare()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<{ message: string; open?: string } | null>(null)
  const played = turns.filter(({ status }) => isTurnOver(status)).length

  async function replay() {
    setBusy(true)
    setProblem(null)
    const { data, failure } = await inviteToTruthOrDare(game.partner.id, game.turnCount)
    setBusy(false)
    if (!failure) {
      void hub.refresh()
      return void navigate(truthOrDarePath(data.gameId))
    }
    const open =
      failure.code === 'truth_or_dare_already_open' && hub.state.status === 'ready'
        ? hub.state.games.find(
            (other) => other.partner.id === game.partner.id && !isTruthOrDareOver(other.status),
          )
        : undefined
    setProblem({ message: failure.message, open: open?.id })
  }

  return (
    <div className="grid gap-6">
      <GameHeader game={game} />
      <Card className="grid justify-items-start gap-4 motion-safe:animate-rise">
        <span
          aria-hidden
          className="grid size-14 place-items-center rounded-full bg-wine text-champagne ring-1 ring-champagne/40"
        >
          <PartyPopper className="size-7" />
        </span>
        <div>
          <h2 className="font-display text-2xl font-semibold">
            {game.status === 'completed'
              ? t('truthOrDare.game.summary.title')
              : t('truthOrDare.statuses.ended')}
          </h2>
          <p className="mt-1 text-ink-muted">
            {game.status === 'completed'
              ? t('truthOrDare.game.summary.text', { count: played })
              : t('truthOrDare.game.summary.endedText')}
          </p>
        </div>
        {played > 0 && (
          <p className="flex flex-wrap gap-2">
            <span className="rounded-full bg-club/10 px-3 py-1 text-sm font-semibold text-club">
              {t('truthOrDare.game.summary.done', { count: game.doneCount })}
            </span>
            <span className="rounded-full bg-ivory-tint px-3 py-1 text-sm font-semibold text-ink-muted ring-1 ring-ivory-edge">
              {t('truthOrDare.game.summary.passed', { count: game.passedCount })}
            </span>
          </p>
        )}
        {problem && (
          <Alert>
            {problem.message}
            {problem.open && (
              <>
                {' '}
                <TextLink to={truthOrDarePath(problem.open)}>
                  {t('truthOrDare.new.openIt')}
                </TextLink>
              </>
            )}
          </Alert>
        )}
        <Button loading={busy} onClick={() => void replay()}>
          <RotateCw aria-hidden className="size-5" />
          {t('truthOrDare.game.summary.replay')}
        </Button>
      </Card>
      <GamePhotos game={game} />
      <TurnHistory game={game} turns={turns} title={t('truthOrDare.game.history.allTurns')} />
    </div>
  )
}

/** The partner's picture and the game's name, at the top of an invitation. */
function InvitationHeader({ game, title }: { game: TruthOrDareGame; title: string }) {
  const { t } = useTranslation()
  return (
    <div className="flex gap-4">
      <div className={`${portraitFrame} w-16 shrink-0 self-start sm:w-20`}>
        <AvatarPicture avatar={findAvatar(game.partner.avatarId)} playerId={game.partner.id} />
      </div>
      <div className="grid min-w-0 content-start gap-2">
        <p className="flex items-center gap-2 text-sm font-semibold text-crimson">
          <TruthOrDareMedallion size="sm" />
          {t('truthOrDare.name')}
        </p>
        <h1 className="font-display text-2xl leading-tight font-semibold sm:text-3xl">{title}</h1>
        <p className="text-ink-muted">
          {t('truthOrDare.hub.turns', { count: game.turnCount })} ·{' '}
          {t(`truthOrDare.contexts.${game.context}`)}
        </p>
      </div>
    </div>
  )
}

function Invitation({ game, onChange }: { game: TruthOrDareGame; onChange: () => Promise<void> }) {
  const { t } = useTranslation()
  const { features } = useFeatures()
  const [busy, setBusy] = useState<'accept' | 'close' | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const username = game.partner.username

  async function run(action: 'accept' | 'close') {
    setBusy(action)
    setProblem(null)
    const { failure } = await (action === 'accept'
      ? acceptTruthOrDare(game.id)
      : closeTruthOrDare(game.id))
    setBusy(null)
    if (failure) return setProblem(failure.message)
    await onChange()
  }

  if (game.invitedByMe) {
    return (
      <Card className="grid gap-5">
        <InvitationHeader game={game} title={t('truthOrDare.game.waiting.title')} />
        <p className="flex items-start gap-2">
          <Hourglass aria-hidden className="mt-0.5 size-4.5 shrink-0 text-crimson" />
          {t('truthOrDare.game.waiting.text', { username })}
        </p>
        <p className="text-sm font-semibold text-crimson">
          {t('truthOrDare.hub.waitingUntil', { date: formatDeadline(game.expiresAt) })}
        </p>
        {problem && <Alert>{problem}</Alert>}
        <Button
          variant="secondary"
          className="justify-self-start"
          loading={busy === 'close'}
          onClick={() => void run('close')}
        >
          {t('truthOrDare.hub.cancel')}
        </Button>
      </Card>
    )
  }

  return (
    <Card className="grid gap-5">
      <InvitationHeader game={game} title={t('truthOrDare.game.invitation.title', { username })} />
      <p className="flex items-start gap-2">
        <Mail aria-hidden className="mt-0.5 size-4.5 shrink-0 text-crimson" />
        {t('truthOrDare.game.invitation.text')}
      </p>
      <p className="text-ink-muted">
        {features?.gameResponses ? t('responses.playAnywhere') : t('truthOrDare.game.outLoud')}
      </p>
      <p className="text-sm font-semibold text-crimson">
        {t('truthOrDare.hub.answerBy', { date: formatDeadline(game.expiresAt) })}
      </p>
      {problem && <Alert>{problem}</Alert>}
      <div className="flex flex-wrap gap-3">
        <Button
          loading={busy === 'accept'}
          disabled={busy !== null}
          onClick={() => void run('accept')}
        >
          {t('truthOrDare.hub.accept')}
        </Button>
        <Button
          variant="secondary"
          loading={busy === 'close'}
          disabled={busy !== null}
          onClick={() => void run('close')}
        >
          {t('truthOrDare.hub.decline')}
        </Button>
      </div>
    </Card>
  )
}

function Closed({ game }: { game: TruthOrDareGame }) {
  const { t } = useTranslation()
  const text =
    game.status === 'declined'
      ? t('truthOrDare.game.closed.declined')
      : game.status === 'cancelled'
        ? t('truthOrDare.game.closed.cancelled')
        : t('truthOrDare.game.closed.expired')
  return (
    <Card className="grid gap-5">
      <InvitationHeader game={game} title={t(`truthOrDare.statuses.${game.status}`)} />
      <p>{text}</p>
    </Card>
  )
}

/** Leaving is always possible, with no penalty: the game ends for both. */
function LeaveGame({ game, onLeft }: { game: TruthOrDareGame; onLeft: () => Promise<void> }) {
  const { t } = useTranslation()
  const [problem, setProblem] = useState<string | null>(null)
  return (
    <div className="grid justify-items-start gap-3 border-t border-white/10 pt-5 text-velvet-100">
      {problem && <Alert>{problem}</Alert>}
      <ConfirmButton
        label={t('truthOrDare.game.leave.label')}
        question={t('truthOrDare.game.leave.question')}
        confirmLabel={t('truthOrDare.game.leave.confirm')}
        keepLabel={t('truthOrDare.game.leave.keep')}
        onConfirm={async () => {
          setProblem(null)
          const { failure } = await closeTruthOrDare(game.id)
          if (failure) return setProblem(failure.message)
          await onLeft()
        }}
      />
    </div>
  )
}
