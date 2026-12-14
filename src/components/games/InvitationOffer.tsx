import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { MessageScreen } from '@/components/MessageScreen'
import { PageHeader } from '@/components/PageHeader'
import { Alert } from '@/components/ui/Alert'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useGames } from '@/hooks/useGames'
import { useTranslation } from '@/hooks/useTranslation'
import type { MessageKey } from '@/i18n/types'
import { formatTimeUntil } from '@/lib/dates'
import { forgetReceivedInvitation } from '@/lib/invitationLink'
import { paths, roomPath } from '@/routes/paths'
import type { Failure } from '@/services/failures'
import {
  acceptInvitation,
  checkInvitation,
  declineInvitation,
  type ReceivedInvitation,
} from '@/services/invitations'

type Offer =
  | { status: 'loading' }
  | { status: 'failed'; message: string }
  | { status: 'ready'; invitation: ReceivedInvitation; checkedAt: number }
  | { status: 'over'; reason: Ending }

/** Why there's nothing to answer any more. */
type Ending = 'youDeclined' | 'own' | 'missing' | 'accepted' | 'declined' | 'cancelled' | 'expired'

const endings: Record<Ending, { title: MessageKey; description: MessageKey }> = {
  youDeclined: {
    title: 'games.offer.endings.youDeclined.title',
    description: 'games.offer.endings.youDeclined.description',
  },
  own: {
    title: 'games.offer.endings.own.title',
    description: 'games.offer.endings.own.description',
  },
  missing: {
    title: 'games.offer.endings.missing.title',
    description: 'games.offer.endings.missing.description',
  },
  accepted: {
    title: 'games.offer.endings.accepted.title',
    description: 'games.offer.endings.accepted.description',
  },
  declined: {
    title: 'games.offer.endings.declined.title',
    description: 'games.offer.endings.declined.description',
  },
  cancelled: {
    title: 'games.offer.endings.cancelled.title',
    description: 'games.offer.endings.cancelled.description',
  },
  expired: {
    title: 'games.offer.endings.expired.title',
    description: 'games.offer.endings.expired.description',
  },
}

/** Shows a player an invitation, and lets them accept or decline it. */
export function InvitationOffer({ token }: { token: string }) {
  const { t } = useTranslation()
  const [offer, setOffer] = useState<Offer>({ status: 'loading' })
  const [attempt, setAttempt] = useState(1)

  useEffect(() => {
    let outdated = false

    void checkInvitation(token).then(({ data, failure }) => {
      if (outdated) return
      const next = failure ? toFailed(failure) : toOffer(data)
      // Keep it only while there's still something to answer, or to try again.
      const isAnswered = next.status === 'ready' && next.invitation.roomId !== null
      if (next.status === 'over' || isAnswered) forgetReceivedInvitation()
      setOffer(next)
    })

    return () => {
      outdated = true
    }
  }, [token, attempt])

  function checkAgain() {
    setOffer({ status: 'loading' })
    setAttempt(attempt + 1)
  }

  if (offer.status === 'loading') return <LoadingScreen />

  if (offer.status === 'failed') {
    return (
      <div className="mx-auto max-w-md pt-6">
        <LoadFailure
          message={t('games.offer.loadFailed', { reason: offer.message })}
          onRetry={checkAgain}
        />
      </div>
    )
  }

  if (offer.status === 'over') {
    const isOwn = offer.reason === 'own'
    const ending = endings[offer.reason]
    return (
      <MessageScreen
        title={t(ending.title)}
        description={t(ending.description)}
        actions={
          <ButtonLink to={isOwn ? paths.invitations : paths.play}>
            {isOwn ? t('games.offer.seeInvitations') : t('games.offer.goToPlay')}
          </ButtonLink>
        }
      />
    )
  }

  const { roomId, expiresAt } = offer.invitation

  // They've accepted already, or it's their own and a friend has.
  if (roomId) return <Navigate to={roomPath(roomId)} replace />

  return (
    <Answer
      token={token}
      timeLeft={formatTimeUntil(expiresAt, offer.checkedAt)}
      onDeclined={() => setOffer({ status: 'over', reason: 'youDeclined' })}
      // Something changed while they were deciding.
      onUnavailable={checkAgain}
    />
  )
}

interface AnswerProps {
  token: string
  timeLeft: string
  onDeclined: () => void
  onUnavailable: () => void
}

function Answer({ token, timeLeft, onDeclined, onUnavailable }: AnswerProps) {
  const { t } = useTranslation()
  const { refresh } = useGames()
  const navigate = useNavigate()
  const [sending, setSending] = useState<'accept' | 'decline' | null>(null)
  const [problem, setProblem] = useState<string | null>(null)

  function showFailure(failure: Failure) {
    if (failure.code.startsWith('invitation_')) onUnavailable()
    else {
      setProblem(failure.message)
      setSending(null)
    }
  }

  async function accept() {
    setSending('accept')
    setProblem(null)
    const { data: roomId, failure } = await acceptInvitation(token)
    if (failure) return showFailure(failure)

    forgetReceivedInvitation()
    await refresh()
    await navigate(roomPath(roomId), { replace: true })
  }

  async function decline() {
    setSending('decline')
    setProblem(null)
    const failure = await declineInvitation(token)
    if (failure) return showFailure(failure)

    forgetReceivedInvitation()
    onDeclined()
  }

  return (
    <div className="mx-auto max-w-md">
      <PageHeader title={t('games.received.title')} description={t('games.received.description')} />
      <Card className="mt-6 grid gap-5">
        <div>
          <p>{t('games.offer.intro')}</p>
          <p className="mt-2 text-ink-muted">{t('games.offer.expires', { timeLeft })}</p>
        </div>
        {problem && <Alert>{problem}</Alert>}
        <div className="grid gap-4">
          <Button
            fullWidth
            loading={sending === 'accept'}
            disabled={sending !== null}
            onClick={() => void accept()}
          >
            {sending === 'accept' ? t('games.offer.opening') : t('games.offer.accept')}
          </Button>
          <Button
            variant="secondary"
            fullWidth
            loading={sending === 'decline'}
            disabled={sending !== null}
            onClick={() => void decline()}
          >
            {sending === 'decline' ? t('games.offer.declining') : t('games.offer.decline')}
          </Button>
        </div>
      </Card>
    </div>
  )
}

function toFailed({ message }: Failure): Offer {
  return { status: 'failed', message }
}

function toOffer(invitation: ReceivedInvitation | null): Offer {
  if (!invitation) return { status: 'over', reason: 'missing' }

  const canAnswer = invitation.status === 'pending' && !invitation.isOwn
  if (canAnswer || invitation.roomId) {
    return { status: 'ready', invitation, checkedAt: Date.now() }
  }

  return {
    status: 'over',
    reason: invitation.status === 'pending' ? 'own' : invitation.status,
  }
}
