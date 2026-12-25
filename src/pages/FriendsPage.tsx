import {
  ChevronDown,
  DoorOpen,
  Flag,
  LoaderPinwheel,
  Mail,
  Send,
  Shuffle,
  UsersRound,
} from 'lucide-react'
import { useId, useState } from 'react'
import { CoupleFriendButton } from '@/components/couples/CoupleOption'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { PasteInvitationLink } from '@/components/games/PasteInvitationLink'
import { PageHeader } from '@/components/PageHeader'
import { PlaceholderSection } from '@/components/PlaceholderSection'
import { AvatarPicture } from '@/components/profile/AvatarPicture'
import { portraitFrame } from '@/components/profile/portraitStyles'
import { ReportForm } from '@/components/safety/ReportForm'
import { Alert } from '@/components/ui/Alert'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmButton } from '@/components/ui/ConfirmButton'
import { LinkCard } from '@/components/ui/LinkCard'
import { SuccessNotice } from '@/components/ui/SuccessNotice'
import { couplesOf, useCouple } from '@/hooks/useCouple'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useFriends } from '@/hooks/useFriends'
import { useGames } from '@/hooks/useGames'
import { useQuiz } from '@/hooks/useQuiz'
import { useTruthOrDare } from '@/hooks/useTruthOrDare'
import { useTranslation } from '@/hooks/useTranslation'
import { findAvatar } from '@/lib/avatars'
import { cn } from '@/lib/cn'
import { coupleEndedBy } from '@/lib/coupleEndings'
import { formatDate } from '@/lib/dates'
import {
  newQuizPath,
  newTruthOrDarePath,
  paths,
  quizPath,
  roomPath,
  truthOrDarePath,
} from '@/routes/paths'
import { removeFriend, type Friend } from '@/services/friends'
import { isQuizOver } from '@/services/quiz'
import { isTruthOrDareOver } from '@/services/truthOrDare'
import { blockPlayer } from '@/services/safety'

export function FriendsPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('nav.friends.label'))
  const { state } = useGames()
  const friends = useFriends()
  // Counted so that a repeat of the same message is announced again.
  const [notice, setNotice] = useState<{ count: number; text: string } | null>(null)
  const pending =
    state.status === 'ready'
      ? state.invitations.filter(({ status }) => status === 'pending').length
      : 0

  function showNotice(text: string) {
    setNotice((current) => ({ count: (current?.count ?? 0) + 1, text }))
  }

  /** A friend has been removed or blocked: off the list at once. The notice takes focus. */
  function gone(friendId: string, text: string) {
    friends.forget(friendId)
    showNotice(text)
    void friends.refresh()
  }

  let list
  if (friends.state.status === 'loading') {
    list = <LoadingScreen />
  } else if (friends.state.status === 'failed') {
    list = (
      <LoadFailure
        message={t('games.friends.loadFailed', { reason: friends.state.message })}
        onRetry={() => void friends.refresh()}
      />
    )
  } else if (friends.state.status === 'ready') {
    list =
      friends.state.friends.length === 0 ? (
        <NoFriends />
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {friends.state.friends.map((friend) => (
            <FriendCard key={friend.id} friend={friend} onGone={gone} onNotice={showNotice} />
          ))}
        </ul>
      )
  }

  return (
    <>
      <PageHeader title={t('nav.friends.label')} description={t('games.friends.description')} />
      <div className="mt-6 grid gap-8">
        {notice && <SuccessNotice key={notice.count}>{notice.text}</SuccessNotice>}

        <section aria-labelledby="invitations-heading" className="max-w-xl">
          <h2 id="invitations-heading" className="font-display text-2xl font-semibold text-white">
            {t('games.invitations.title')}
          </h2>
          <p className="mt-1 text-velvet-200">{t('games.friends.invitationsDescription')}</p>
          <div className="mt-4">
            <LinkCard
              to={paths.invitations}
              title={pending > 0 ? t('games.friends.yourInvitations') : t('games.inviteSomeone')}
              description={
                pending > 0
                  ? t('games.friends.pendingCount', { count: pending })
                  : t('games.friends.sendLink')
              }
              icon={Mail}
              accent="text-heart"
            />
          </div>
          <div className="mt-4">
            <PasteInvitationLink kind="room" />
          </div>
        </section>

        {/* Before the database keeps friends (add_friends.sql), as it was. */}
        {friends.state.status === 'unavailable' ? (
          <PlaceholderSection
            title={t('games.friends.yourFriends')}
            description={t('games.friends.yourFriendsDescription')}
          />
        ) : (
          <section aria-labelledby="friends-heading">
            <h2 id="friends-heading" className="font-display text-2xl font-semibold text-white">
              {t('games.friends.yourFriends')}
            </h2>
            <p className="mt-1 text-velvet-200">{t('games.friends.listDescription')}</p>
            <div className="mt-4">{list}</div>
          </section>
        )}
      </div>
    </>
  )
}

function NoFriends() {
  const { t } = useTranslation()
  return (
    <Card className="grid max-w-xl justify-items-start gap-4 motion-safe:animate-rise">
      <span className="grid size-12 place-items-center rounded-full bg-wine text-champagne ring-1 ring-champagne/30">
        <UsersRound aria-hidden className="size-6" />
      </span>
      <div>
        <h3 className="font-display text-2xl font-semibold">{t('games.friends.empty.title')}</h3>
        <p className="mt-1 text-ink-muted">{t('games.friends.empty.text')}</p>
      </div>
      <ButtonLink to={paths.invitations}>{t('games.inviteSomeone')}</ButtonLink>
    </Card>
  )
}

interface FriendCardProps {
  friend: Friend
  /** They've been removed or blocked, with what to tell the player. */
  onGone: (friendId: string, notice: string) => void
  onNotice: (notice: string) => void
}

function FriendCard({ friend, onGone, onNotice }: FriendCardProps) {
  const { t } = useTranslation()
  const optionsId = useId()
  const [open, setOpen] = useState(false)
  const [reporting, setReporting] = useState(false)
  // Counts the times the report form was closed without sending. Each time, the Report button is
  // made again, so it takes focus back.
  const [reportsCancelled, setReportsCancelled] = useState(0)
  const [problem, setProblem] = useState<string | null>(null)
  const { username } = friend
  const quiz = useQuiz()
  // Entre Nós, once it's switched on: the quiz they have open, or a new one.
  const openQuiz =
    quiz.state.status === 'ready'
      ? quiz.state.quizzes.find(
          (found) => found.partner.id === friend.id && !isQuizOver(found.status),
        )
      : undefined
  const truthOrDare = useTruthOrDare()
  // Verdade ou Desafio, once it's switched on: the game they have open, or a new one.
  const openGame =
    truthOrDare.state.status === 'ready'
      ? truthOrDare.state.games.find(
          (found) => found.partner.id === friend.id && !isTruthOrDareOver(found.status),
        )
      : undefined

  // Modo Casal with them ends too: said before it's confirmed.
  const couple = useCouple()
  const endsCouple = (ending: 'friendship' | 'block') =>
    coupleEndedBy(couplesOf(couple.state), friend.id, ending)
      ? t(`couples.warning.${ending}`, { username })
      : null

  async function remove() {
    setProblem(null)
    const failure = await removeFriend(friend.id)
    if (failure) return setProblem(failure.message)
    onGone(friend.id, t('games.friends.remove.done', { username }))
  }

  async function block() {
    setProblem(null)
    const failure = await blockPlayer(friend.id)
    if (failure) return setProblem(failure.message)
    onGone(friend.id, t('games.friends.block.done', { username }))
  }

  return (
    <li className="grid content-start gap-4">
      <Card className="grid gap-4 p-4 sm:p-5">
        <div className="flex gap-4">
          <div className={`${portraitFrame} w-16 shrink-0 self-start sm:w-20`}>
            <AvatarPicture avatar={findAvatar(friend.avatarId)} playerId={friend.id} />
          </div>
          <div className="grid min-w-0 flex-1 content-start gap-1">
            <h3 className="font-display text-xl font-semibold wrap-anywhere">{username}</h3>
            <p className="text-sm text-ink-muted">
              {t('games.friends.lastPlayed', { date: formatDate(friend.lastPlayedAt) })}
            </p>
            <p className="text-sm text-ink-muted">
              {t('games.friends.since', { date: formatDate(friend.friendsSince) })}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          {friend.roomId ? (
            <ButtonLink
              to={roomPath(friend.roomId)}
              size="sm"
              aria-label={t('games.friends.openRoomName', { username })}
            >
              <DoorOpen aria-hidden className="size-4" />
              {t('games.friends.openRoom')}
            </ButtonLink>
          ) : (
            <ButtonLink
              to={paths.invitations}
              variant="secondary"
              size="sm"
              aria-label={t('games.friends.inviteAgainName', { username })}
            >
              <Send aria-hidden className="size-4" />
              {t('games.friends.inviteAgain')}
            </ButtonLink>
          )}
          {quiz.state.status === 'ready' && (
            <ButtonLink
              to={openQuiz ? quizPath(openQuiz.id) : newQuizPath(friend.id)}
              variant="secondary"
              size="sm"
              aria-label={openQuiz ? undefined : t('quiz.option.startName', { username })}
            >
              <Shuffle aria-hidden className="size-4" />
              {openQuiz ? t('quiz.option.open') : t('quiz.name')}
            </ButtonLink>
          )}
          {truthOrDare.state.status === 'ready' && (
            <ButtonLink
              to={openGame ? truthOrDarePath(openGame.id) : newTruthOrDarePath(friend.id)}
              variant="secondary"
              size="sm"
              aria-label={openGame ? undefined : t('truthOrDare.option.startName', { username })}
            >
              <LoaderPinwheel aria-hidden className="size-4" />
              {openGame ? t('truthOrDare.option.open') : t('truthOrDare.name')}
            </ButtonLink>
          )}
          <CoupleFriendButton partnerId={friend.id} username={username} />
          <Button
            variant="quiet"
            size="sm"
            aria-expanded={open}
            aria-controls={optionsId}
            aria-label={t('games.friends.optionsName', { username })}
            onClick={() => {
              setOpen(!open)
              setReporting(false)
              setReportsCancelled(0)
              setProblem(null)
            }}
          >
            {t('games.friends.options')}
            <ChevronDown
              aria-hidden
              className={cn('size-4 transition-transform', open && 'rotate-180')}
            />
          </Button>
        </div>
        <div
          id={optionsId}
          hidden={!open || reporting}
          className="grid justify-items-start gap-4 border-t border-velvet-100 pt-4"
        >
          {problem && <Alert>{problem}</Alert>}
          <ConfirmButton
            label={t('games.friends.remove.label')}
            question={t('games.friends.remove.question', { username })}
            warning={endsCouple('friendship')}
            confirmLabel={t('games.friends.remove.confirm')}
            keepLabel={t('games.friends.remove.keep')}
            onConfirm={remove}
          />
          <ConfirmButton
            label={t('games.friends.block.label')}
            question={t('games.friends.block.question', { username })}
            warning={endsCouple('block')}
            confirmLabel={t('games.friends.block.confirm')}
            keepLabel={t('games.friends.block.keep')}
            onConfirm={block}
          />
          <Button
            key={reportsCancelled}
            variant="quiet"
            size="sm"
            autoFocus={reportsCancelled > 0}
            onClick={() => setReporting(true)}
            className="sm:-ml-4 sm:justify-self-start"
          >
            <Flag aria-hidden className="size-4" />
            {t('games.friends.report')}
          </Button>
        </div>
      </Card>
      {open && reporting && (
        <ReportForm
          player={{ id: friend.id, username }}
          context="profile"
          onCancel={() => {
            setReporting(false)
            setReportsCancelled((count) => count + 1)
          }}
          onDone={({ blocked }) => {
            if (blocked) return onGone(friend.id, t('safety.report.sentAndBlocked', { username }))
            setReporting(false)
            setOpen(false)
            onNotice(t('safety.report.sent'))
          }}
        />
      )}
    </li>
  )
}
