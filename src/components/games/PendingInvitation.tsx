import { useState } from 'react'
import { Alert } from '@/components/ui/Alert'
import { Card } from '@/components/ui/Card'
import { ConfirmButton } from '@/components/ui/ConfirmButton'
import { useTranslation } from '@/hooks/useTranslation'
import { rich } from '@/i18n/rich'
import { formatDateTime, formatTimeUntil } from '@/lib/dates'
import { getSentInvitation } from '@/lib/invitationLink'
import { cancelInvitation, type Invitation } from '@/services/invitations'
import { InvitationBadge } from './InvitationBadge'
import { ShareLink } from './ShareLink'

interface PendingInvitationProps {
  invitation: Invitation
  /** The current time, in milliseconds. */
  now: number
  onCancelled: () => void
}

/** An invitation that's waiting for an answer, with its link if this is the tab that made it. */
export function PendingInvitation({ invitation, now, onCancelled }: PendingInvitationProps) {
  const { t } = useTranslation()
  const [problem, setProblem] = useState<string | null>(null)
  const token = getSentInvitation(invitation.id)

  async function cancel() {
    const failure = await cancelInvitation(invitation.id)
    if (failure) setProblem(failure.message)
    else onCancelled()
  }

  const expires = t('games.pending.expires', {
    timeLeft: formatTimeUntil(invitation.expiresAt, now),
    date: formatDateTime(invitation.expiresAt),
  })

  return (
    <Card className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <InvitationBadge status={invitation.status} />
        <p className="text-sm text-ink-muted">
          {rich(expires, { strong: (text) => <strong>{text}</strong> })}
        </p>
      </div>

      {token ? (
        <ShareLink token={token} />
      ) : (
        <p className="text-ink-muted">{t('games.pending.linkHidden')}</p>
      )}

      {problem && <Alert>{problem}</Alert>}
      <ConfirmButton
        label={t('games.pending.cancel')}
        question={t('games.pending.cancelQuestion')}
        confirmLabel={t('games.pending.confirmCancel')}
        keepLabel={t('games.pending.keep')}
        onConfirm={cancel}
      />
    </Card>
  )
}
