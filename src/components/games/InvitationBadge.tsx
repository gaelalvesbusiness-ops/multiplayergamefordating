import { Ban, Check, Clock, TimerOff, X } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { useTranslation } from '@/hooks/useTranslation'
import type { InvitationStatus } from '@/services/invitations'

const badges = {
  pending: { label: 'games.badge.pending', tone: 'waiting', icon: Clock },
  accepted: { label: 'games.badge.accepted', tone: 'good', icon: Check },
  declined: { label: 'games.badge.declined', tone: 'bad', icon: X },
  cancelled: { label: 'games.badge.cancelled', tone: 'neutral', icon: Ban },
  expired: { label: 'games.badge.expired', tone: 'neutral', icon: TimerOff },
} as const

export function InvitationBadge({ status }: { status: InvitationStatus }) {
  const { t } = useTranslation()
  const { label, tone, icon } = badges[status]

  return (
    <Badge tone={tone} icon={icon}>
      {t(label)}
    </Badge>
  )
}
