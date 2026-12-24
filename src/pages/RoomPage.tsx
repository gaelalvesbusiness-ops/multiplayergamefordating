import { useEffect, useState } from 'react'
import { useOutletContext, useParams } from 'react-router'
import { CardTable } from '@/components/cardGame/CardTable'
import { ConnectionNotice } from '@/components/cardGame/ConnectionNotice'
import { GameOver } from '@/components/cardGame/GameOver'
import { GettingReady } from '@/components/cardGame/GettingReady'
import { CoupleOptionCard } from '@/components/couples/CoupleOption'
import { RoomCard } from '@/components/cardGame/RoomCard'
import { SeductionResults } from '@/components/seductionCards/SeductionResults'
import { SeductionTable } from '@/components/seductionCards/SeductionTable'
import { TicTacToeRoom } from '@/components/ticTacToe/TicTacToeRoom'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { MessageScreen } from '@/components/MessageScreen'
import { PageHeader } from '@/components/PageHeader'
import { QuizOption } from '@/components/quiz/QuizOption'
import { TruthOrDareOption } from '@/components/truthOrDare/TruthOrDareOption'
import { ButtonLink } from '@/components/ui/Button'
import { useAuth } from '@/hooks/useAuth'
import { useCardGame } from '@/hooks/useCardGame'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useFriend } from '@/hooks/useFriend'
import { useFriends } from '@/hooks/useFriends'
import { useGames } from '@/hooks/useGames'
import { useTranslation } from '@/hooks/useTranslation'
import type { MessageKey } from '@/i18n/types'
import { formatDateTime } from '@/lib/dates'
import { paths } from '@/routes/paths'
import type { CardGame } from '@/services/cardGame'
import type { Failure } from '@/services/failures'
import type { Profile } from '@/services/profiles'
import type { Room } from '@/services/rooms'

/** A private room for two, and the game they play in it. */
export function RoomPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('cardGame.room.title'))
  const { roomId } = useParams()

  // The key starts afresh in a different room.
  return <RoomLoader key={roomId} roomId={roomId ?? ''} />
}

function RoomLoader({ roomId }: { roomId: string }) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const { state, refresh } = useGames()
  const [lookedAgain, setLookedAgain] = useState(false)
  const [wasHere, setWasHere] = useState(false)

  const room = state.status === 'ready' ? state.rooms.find(({ id }) => id === roomId) : undefined
  const isMissing = state.status === 'ready' && !room
  if (room && !wasHere) setWasHere(true)

  // It may have only just opened, so check again before giving up.
  useEffect(() => {
    if (isMissing) void refresh().then(() => setLookedAgain(true))
  }, [isMissing, refresh])

  if (state.status === 'failed') {
    return (
      <RoomFailure
        message={t('cardGame.room.openFailed', { reason: state.message })}
        onRetry={() => void refresh()}
      />
    )
  }
  if (!user || state.status === 'loading' || (isMissing && !lookedAgain)) {
    return <LoadingScreen />
  }

  // Rooms disappear if either player deletes their account.
  if (!room) return wasHere ? <ClosedRoom closedAt={null} /> : <RoomNotFound />
  // A Tic-tac-toe room says how its game ended, open or closed.
  if (room.game === 'tic_tac_toe') return <TicTacToeRoom room={room} userId={user.id} />
  if (room.status === 'closed') return <ClosedRoom closedAt={room.closedAt} />
  return <OpenRoom room={room} userId={user.id} />
}

function OpenRoom({ room, userId }: { room: Room; userId: string }) {
  const { t } = useTranslation()
  const you = useOutletContext<Profile>()
  const { refresh: refreshRooms } = useGames()
  const { state, presence, isConnected, refresh } = useCardGame(room.id, userId)
  const friend = useFriend(room.id, presence === 'here')
  const [sawGameOver, setSawGameOver] = useState(false)

  const game = state.status === 'ready' ? state.game : null
  const isYourTurn = game?.currentPlayerId === userId
  useDocumentTitle(t(getTitle(game, isYourTurn)))
  if (game?.status === 'completed' && !sawGameOver) setSawGameOver(true)

  // If something goes wrong, the room may have closed.
  function catchUp(failure: Failure | null) {
    return failure ? Promise.all([refresh(), refreshRooms()]) : refresh()
  }

  if (state.status === 'loading') return <LoadingScreen />
  if (state.status === 'failed') {
    return (
      <RoomFailure
        message={t('cardGame.room.loadFailed', { reason: state.message })}
        onRetry={() => void refresh()}
      />
    )
  }

  const roomCard = (
    <RoomCard
      // Forgets any question it's asking once a different game begins or ends.
      key={`${game?.id} ${game?.status}`}
      room={room}
      game={game}
      catchUp={catchUp}
      onClosed={refreshRooms}
    />
  )

  if (game?.status === 'active' && game.deck === 'seduction') {
    return (
      <div className="mx-auto max-w-lg sm:max-w-4xl">
        <ConnectionNotice isConnected={isConnected} />
        <SeductionTable
          key={game.id}
          game={game}
          userId={userId}
          you={you}
          friend={friend}
          presence={presence}
          catchUp={catchUp}
        >
          {roomCard}
        </SeductionTable>
      </div>
    )
  }

  if (game?.status === 'active') {
    return (
      <div className="mx-auto max-w-lg sm:max-w-4xl">
        <ConnectionNotice isConnected={isConnected} />
        <CardTable
          key={game.id}
          game={game}
          isYourTurn={isYourTurn}
          you={you}
          friend={friend}
          presence={presence}
          catchUp={catchUp}
        >
          {roomCard}
        </CardTable>
      </div>
    )
  }

  const isWaiting = game?.status === 'waiting'
  const isPlayerOne = room.playerOneId === userId

  return (
    <div className="mx-auto max-w-lg">
      <ConnectionNotice isConnected={isConnected} />
      {game?.status === 'completed' && game.deck === 'seduction' ? (
        <SeductionResults
          key={game.id}
          game={game}
          userId={userId}
          you={you}
          friend={friend}
          catchUp={catchUp}
        />
      ) : game?.status === 'completed' ? (
        <GameOver roomId={room.id} game={game} catchUp={catchUp} />
      ) : (
        <GettingReady
          roomId={room.id}
          game={game}
          userId={userId}
          you={you}
          friend={friend}
          presence={presence}
          youAreReady={isWaiting && (isPlayerOne ? game.playerOneReady : game.playerTwoReady)}
          friendIsReady={isWaiting && (isPlayerOne ? game.playerTwoReady : game.playerOneReady)}
          takeFocus={sawGameOver}
          catchUp={catchUp}
        />
      )}
      <div className="mt-6">{roomCard}</div>
      {/* A room from an invitation link: Entre Nós and Verdade ou Desafio, once they're on. */}
      {room.invitationId && (
        <div className="mt-6 grid gap-6">
          <QuizOption roomId={room.id} />
          <TruthOrDareOption roomId={room.id} />
          <RoomCoupleOption roomId={room.id} />
        </div>
      )}
    </div>
  )
}

/** Modo Casal with the other player: a room from an invitation link makes the two friends. */
function RoomCoupleOption({ roomId }: { roomId: string }) {
  const { state } = useFriends()
  const friend =
    state.status === 'ready' ? state.friends.find((found) => found.roomId === roomId) : undefined
  if (!friend) return null
  return <CoupleOptionCard partnerId={friend.id} username={friend.username} />
}

function getTitle(game: CardGame | null, isYourTurn: boolean): MessageKey {
  if (game?.status === 'active') {
    return isYourTurn ? 'cardGame.table.yourTurn' : 'cardGame.table.partnersTurn'
  }
  return game?.status === 'completed' ? 'cardGame.gameOver.title' : 'cardGame.room.title'
}

function RoomFailure(props: { message: string; onRetry: () => void }) {
  const { t } = useTranslation()

  return (
    <>
      <PageHeader
        title={t('cardGame.room.title')}
        description={t('cardGame.room.somethingWentWrong')}
      />
      <div className="mt-6">
        <LoadFailure {...props} />
      </div>
    </>
  )
}

function ClosedRoom({ closedAt }: { closedAt: string | null }) {
  const { t } = useTranslation()
  useDocumentTitle(t('cardGame.room.title'))

  return (
    <MessageScreen
      title={t('cardGame.room.closed.title')}
      description={
        closedAt
          ? t('cardGame.room.closed.closedAt', { date: formatDateTime(closedAt) })
          : t('cardGame.room.closed.description')
      }
      actions={
        <>
          <ButtonLink to={paths.invitations}>{t('cardGame.room.closed.invite')}</ButtonLink>
          <ButtonLink to={paths.play} variant="secondary">
            {t('cardGame.room.backToPlay')}
          </ButtonLink>
        </>
      }
    />
  )
}

/** Says the same thing whether or not the room exists, so it doesn't give away other players' rooms. */
function RoomNotFound() {
  const { t } = useTranslation()
  useDocumentTitle(t('cardGame.room.title'))

  return (
    <MessageScreen
      title={t('cardGame.room.notFound.title')}
      description={t('cardGame.room.notFound.description')}
      actions={<ButtonLink to={paths.play}>{t('cardGame.room.backToPlay')}</ButtonLink>}
    />
  )
}
