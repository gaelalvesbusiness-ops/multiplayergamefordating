import { HeartHandshake } from 'lucide-react'
import { useEffect, useState } from 'react'
import { AvatarPicture } from '@/components/profile/AvatarPicture'
import { portraitFrame } from '@/components/profile/portraitStyles'
import { useAuth } from '@/hooks/useAuth'
import { useTranslation } from '@/hooks/useTranslation'
import type { MessageKey } from '@/i18n/types'
import { findAvatar } from '@/lib/avatars'
import { cn } from '@/lib/cn'
import { formatDate } from '@/lib/dates'
import type { Couple, CouplePartner } from '@/services/couples'
import { enterCouple, type FriendPresence } from '@/services/live'

const PRESENCE: Record<FriendPresence, MessageKey> = {
  connecting: 'couples.partner.presence.connecting',
  unavailable: 'couples.partner.presence.unavailable',
  away: 'couples.partner.presence.away',
  here: 'couples.partner.presence.here',
}

/**
 * The partner, at the top of the dashboard: their picture and name, since when, and whether
 * they're in Modo Casal now. That's only shared on the couple's own channel, only while open.
 */
export function PartnerHero({
  couple,
  partner,
  live = false,
}: {
  couple: Couple
  partner: CouplePartner
  /** Whether to show, and listen for, being here now: only once both have confirmed. */
  live?: boolean
}) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const userId = user?.id ?? null
  const [presence, setPresence] = useState<{ key: string; value: FriendPresence } | null>(null)
  const key = `${couple.id}:${userId}`

  useEffect(() => {
    if (!live || !userId) return
    return enterCouple(couple.id, userId, (value) => setPresence({ key, value }))
  }, [live, couple.id, userId, key])

  const shown: FriendPresence = presence?.key === key ? presence.value : 'connecting'

  return (
    <div className="relative overflow-hidden rounded-card bg-velvet-950/60 p-5 ring-1 ring-champagne/25 sm:p-6">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-wine/50 blur-3xl"
      />
      <div className="relative flex items-center gap-5">
        <div className="relative shrink-0">
          <div className={`${portraitFrame} w-24 sm:w-28`}>
            <AvatarPicture avatar={findAvatar(partner.avatarId)} playerId={partner.id} />
          </div>
          <span
            aria-hidden
            className="absolute -right-3 -bottom-3 grid size-10 place-items-center rounded-full bg-wine text-champagne shadow-glow ring-2 ring-velvet-950"
          >
            <HeartHandshake className="size-5" />
          </span>
        </div>
        <div className="grid min-w-0 gap-1.5">
          <p className="text-sm font-semibold tracking-wide text-champagne uppercase">
            {t('couples.name')}
          </p>
          <h1 className="font-display text-3xl leading-tight font-semibold wrap-anywhere text-white sm:text-4xl">
            {partner.username}
          </h1>
          {couple.startedAt && (
            <p className="text-velvet-200">
              {t('couples.partner.since', { date: formatDate(couple.startedAt) })}
            </p>
          )}
          {live && (
            <p role="status" className="flex items-center gap-2 text-sm text-velvet-100">
              <span
                aria-hidden
                className={cn(
                  'size-2.5 shrink-0 rounded-full',
                  shown === 'here' ? 'bg-online ring-4 ring-online/20' : 'bg-velvet-600',
                )}
              />
              {t(PRESENCE[shown])}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
