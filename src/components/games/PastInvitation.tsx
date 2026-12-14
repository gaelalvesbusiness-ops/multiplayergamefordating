import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useTranslation } from '@/hooks/useTranslation'
import { formatDateTime } from '@/lib/dates'
import { roomPath } from '@/routes/paths'
import type { Invitation } from '@/services/invitations'
import type { Room } from '@/services/rooms'
import { InvitationBadge } from './InvitationBadge'

interface PastInvitationProps {
  invitation: Invitation
  /** The room it led to, if it was accepted. */
  room?: Room
}

/** An invitation that's been answered, cancelled or left too long. */
export function PastInvitation({ invitation, room }: PastInvitationProps) {
  const { t } = useTranslation()
  const date = formatDateTime(invitation.createdAt)

  return (
    <Card className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <div className="grid justify-items-start gap-2">
        <InvitationBadge status={invitation.status} />
        <p className="text-sm text-ink-muted">
          {room?.status === 'closed'
            ? t('games.past.createdRoomClosed', { date })
            : t('games.past.created', { date })}
        </p>
      </div>
      {room?.status === 'active' && (
        <ButtonLink to={roomPath(room.id)} size="sm">
          {t('games.past.openRoom')}
        </ButtonLink>
      )}
    </Card>
  )
}
