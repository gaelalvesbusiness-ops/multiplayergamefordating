import { useEffect, useRef, useState } from 'react'
import { useOutletContext } from 'react-router'
import { ConnectionNotice } from '@/components/cardGame/ConnectionNotice'
import { TurnSeat } from '@/components/cardGame/TurnSeat'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { PageHeader } from '@/components/PageHeader'
import { Alert } from '@/components/ui/Alert'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmButton } from '@/components/ui/ConfirmButton'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useFriend } from '@/hooks/useFriend'
import { useGames } from '@/hooks/useGames'
import { useTicTacToeGame } from '@/hooks/useTicTacToeGame'
import { useTranslation, type Translation } from '@/hooks/useTranslation'
import { nextMark, other, type Mark } from '@/lib/ticTacToe'
import { paths } from '@/routes/paths'
import type { Failure } from '@/services/failures'
import type { Profile } from '@/services/profiles'
import { closeRoom, type Room } from '@/services/rooms'
import {
  isOver,
  joinTicTacToe,
  markOf,
  playTicTacToe,
  requestRematch,
  type TicTacToeGame,
} from '@/services/ticTacToe'
import { TicTacToeBoard } from './TicTacToeBoard'
import { TicTacToeResult, type ResultKind } from './TicTacToeResult'

/** Refusals that only mean the board had moved on: the latest is shown, without a message. */
const OUT_OF_DATE = new Set(['move_out_of_date', 'not_your_turn', 'square_taken', 'game_over'])

/**
 * Tic-tac-toe between two matches, in their private room. The database is the referee: every
 * move is sent to it, and the board, whose turn it is and who won are always its own.
 */
export function TicTacToeRoom({ room, userId }: { room: Room; userId: string }) {
  const { t } = useTranslation()
  const isOpen = room.status === 'active'
  const { state, presence, isConnected, refresh } = useTicTacToeGame(room.id, userId, isOpen)
  const friend = useFriend(room.id, presence === 'here')
  const game = state.status === 'ready' ? state.game : null
  const myTurn = game?.status === 'active' && nextMark(game.board) === markOf(game, userId)
  // The round the room opened on. A later one began while the player was here, after a rematch.
  const [firstGameId, setFirstGameId] = useState<string | null>(null)
  if (game && firstGameId === null) setFirstGameId(game.id)
  useDocumentTitle(
    game?.status === 'active'
      ? myTurn
        ? t('ticTacToe.yourTurn')
        : t('ticTacToe.theirTurn', { username: friend?.username ?? t('ticTacToe.partner') })
      : t('ticTacToe.room.title'),
  )

  if (state.status === 'loading') return <LoadingScreen />
  if (state.status === 'failed') {
    return (
      <>
        <PageHeader title={t('ticTacToe.room.title')} description={t('ticTacToe.name')} />
        <div className="mt-6">
          <LoadFailure
            message={t('ticTacToe.room.loadFailed', { reason: state.message })}
            onRetry={() => void refresh()}
          />
        </div>
      </>
    )
  }

  return (
    <div className="mx-auto max-w-lg">
      <ConnectionNotice isConnected={isConnected} />
      {game ? (
        <Game
          // A new round starts afresh.
          key={game.id}
          room={room}
          game={game}
          userId={userId}
          friend={friend}
          friendIsHere={presence === 'here' ? true : presence === 'away' ? false : undefined}
          refresh={refresh}
          isNewRound={firstGameId !== null && game.id !== firstGameId}
        />
      ) : (
        <Card className="mt-6">
          <p>{t('ticTacToe.room.noGame')}</p>
        </Card>
      )}
    </div>
  )
}

interface GameProps {
  room: Room
  game: TicTacToeGame
  userId: string
  friend: Profile | null
  friendIsHere: boolean | undefined
  refresh: () => Promise<void>
  /** A rematch has just begun, so the board takes the focus the result's buttons had. */
  isNewRound: boolean
}

function Game({ room, game, userId, friend, friendIsHere, refresh, isNewRound }: GameProps) {
  const { t } = useTranslation()
  const you = useOutletContext<Profile>()
  const { refresh: refreshRooms } = useGames()
  const [problem, setProblem] = useState<string | null>(null)
  const [pending, setPending] = useState<{ square: number; mark: Mark } | null>(null)
  const [busy, setBusy] = useState(false)
  // The rematch buttons replace each other, so focus moves along with them once one is pressed.
  const [actedOnRematch, setActedOnRematch] = useState(false)
  const joining = useRef(false)

  const myMark = markOf(game, userId) ?? 'x'
  const theirMark = other(myMark)
  const friendName = friend?.username ?? t('ticTacToe.partner')
  const iJoined = myMark === 'x' ? game.xJoined : game.oJoined
  const isOpen = room.status === 'active'
  const turn = nextMark(game.board)
  const myTurn = isOpen && game.status === 'active' && turn === myMark
  const over = isOver(game)

  /** After a refusal, the room may have closed: read both again. */
  async function catchUp(failure: Failure | null) {
    if (failure && !OUT_OF_DATE.has(failure.code)) setProblem(failure.message)
    await (failure ? Promise.all([refresh(), refreshRooms()]) : refresh())
  }

  // Coming in tells the database this player is here. The game starts when both are.
  useEffect(() => {
    if (!isOpen || game.status !== 'waiting' || iJoined || joining.current) return
    joining.current = true
    void joinTicTacToe(game.id).then(async (failure) => {
      if (failure && !OUT_OF_DATE.has(failure.code)) setProblem(failure.message)
      await (failure ? Promise.all([refresh(), refreshRooms()]) : refresh())
      joining.current = false
    })
  }, [isOpen, game.id, game.status, iJoined, refresh, refreshRooms])

  async function playSquare(square: number) {
    setProblem(null)
    setPending({ square, mark: myMark })
    const failure = await playTicTacToe(game.id, square, game.moveCount + 1)
    // A move refused for any other reason wasn't made: stop drawing it now, not once the board
    // has been read again, which can take a while without a connection.
    if (failure && !OUT_OF_DATE.has(failure.code)) setPending(null)
    await catchUp(failure)
    setPending(null)
  }

  async function rematch(wanted: boolean) {
    setActedOnRematch(true)
    setBusy(true)
    setProblem(null)
    await catchUp(await requestRematch(game.id, wanted))
    setBusy(false)
  }

  let status: string
  if (game.status === 'waiting') {
    status = iJoined
      ? t('ticTacToe.room.waitingFor', { username: friendName })
      : t('ticTacToe.room.joining')
  } else if (game.status === 'active') {
    status = myTurn ? t('ticTacToe.yourTurn') : t('ticTacToe.theirTurn', { username: friendName })
  } else {
    status = resultTitle(game, userId, friendName, t)
  }

  const iWantRematch = myMark === 'x' ? game.xWantsRematch : game.oWantsRematch
  const theyWantRematch = myMark === 'x' ? game.oWantsRematch : game.xWantsRematch

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h1 className="font-display text-3xl font-semibold text-white md:text-4xl">
          {t('ticTacToe.room.title')}
        </h1>
        <p className="font-semibold text-velvet-200">
          {t('ticTacToe.room.round', { count: game.round })}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <TurnSeat
          player={you}
          label={t('ticTacToe.you')}
          status={t('ticTacToe.playsWith', { mark: t(`ticTacToe.marks.${myMark}`) })}
          isTheirTurn={myTurn}
        />
        <TurnSeat
          player={friend}
          label={t('ticTacToe.partner')}
          status={
            friendIsHere === false && game.status !== 'active'
              ? t('ticTacToe.waiting')
              : t('ticTacToe.playsWith', { mark: t(`ticTacToe.marks.${theirMark}`) })
          }
          isTheirTurn={game.status === 'active' && turn === theirMark}
        />
      </div>

      <p role="status" className="text-center font-display text-xl font-semibold text-white">
        {status}
      </p>

      {problem && (
        <Card>
          <Alert>{problem}</Alert>
        </Card>
      )}

      <TicTacToeBoard
        board={game.board}
        canPlay={myTurn}
        winningLine={game.winningLine}
        onPlay={(square) => void playSquare(square)}
        pending={pending}
        takeFocus={isNewRound}
      />

      {(game.status === 'completed' || game.status === 'draw') && (
        <TicTacToeResult
          kind={resultKind(game, userId)}
          title={status}
          text={resultText(game, userId, t)}
        >
          {!isOpen ? (
            <ClosedLinks />
          ) : iWantRematch ? (
            <>
              <p role="status" className="basis-full font-semibold">
                {t('ticTacToe.rematch.waiting', { username: friendName })}
              </p>
              <Button
                variant="secondary"
                loading={busy}
                autoFocus={actedOnRematch}
                onClick={() => void rematch(false)}
              >
                {t('ticTacToe.rematch.cancel')}
              </Button>
            </>
          ) : (
            <>
              {theyWantRematch && (
                <p className="basis-full font-semibold">
                  {t('ticTacToe.rematch.theyWant', { username: friendName })}
                </p>
              )}
              <Button loading={busy} autoFocus={actedOnRematch} onClick={() => void rematch(true)}>
                {theyWantRematch ? t('ticTacToe.rematch.accept') : t('ticTacToe.rematch.ask')}
              </Button>
            </>
          )}
          {isOpen && (
            <p className="basis-full text-sm text-ink-muted">{t('ticTacToe.rematch.swap')}</p>
          )}
        </TicTacToeResult>
      )}

      {(game.status === 'completed' || game.status === 'draw') && !isOpen && (
        <p className="text-center text-velvet-200">{t('ticTacToe.result.abandonedText')}</p>
      )}

      {over && game.status !== 'completed' && game.status !== 'draw' && (
        <Card className="grid gap-3 text-center">
          <h2 className="font-display text-2xl font-semibold">{status}</h2>
          <p className="text-ink-muted">{t('ticTacToe.result.abandonedText')}</p>
          {!isOpen && (
            <div className="flex flex-wrap justify-center gap-2">
              <ClosedLinks />
            </div>
          )}
        </Card>
      )}

      {isOpen && (
        <Card className="grid gap-2">
          <ConfirmButton
            label={t('ticTacToe.leave.label')}
            question={t('ticTacToe.leave.question')}
            confirmLabel={t('ticTacToe.leave.confirm')}
            keepLabel={t('ticTacToe.leave.keep')}
            onConfirm={async () => {
              const failure = await closeRoom(room.id)
              if (failure) setProblem(failure.message)
              await refreshRooms()
            }}
          />
        </Card>
      )}
    </div>
  )
}

/** Where to go from a closed room: back to the matches, where another game can be asked for. */
function ClosedLinks() {
  const { t } = useTranslation()

  return (
    <>
      <ButtonLink to={paths.matches}>{t('ticTacToe.room.backToMatches')}</ButtonLink>
      <ButtonLink to={paths.play} variant="secondary">
        {t('ticTacToe.room.backToPlay')}
      </ButtonLink>
    </>
  )
}

type T = Translation['t']

function resultKind(game: TicTacToeGame, userId: string): ResultKind {
  if (game.status === 'draw') return 'draw'
  if (game.status !== 'completed') return 'ended'
  return game.winnerId === userId ? 'won' : 'lost'
}

function resultTitle(game: TicTacToeGame, userId: string, friendName: string, t: T): string {
  switch (game.status) {
    case 'completed':
      return game.winnerId === userId
        ? t('ticTacToe.result.won')
        : t('ticTacToe.result.lost', { username: friendName })
    case 'draw':
      return t('ticTacToe.result.draw')
    case 'abandoned':
      return game.endedBy === userId
        ? t('ticTacToe.result.abandonedByMe')
        : game.endedBy
          ? t('ticTacToe.result.abandonedByThem', { username: friendName })
          : t('ticTacToe.result.abandoned')
    default:
      return t('ticTacToe.result.cancelled')
  }
}

function resultText(game: TicTacToeGame, userId: string, t: T): string {
  if (game.status === 'draw') return t('ticTacToe.result.drawText')
  return game.winnerId === userId ? t('ticTacToe.result.wonText') : t('ticTacToe.result.lostText')
}
