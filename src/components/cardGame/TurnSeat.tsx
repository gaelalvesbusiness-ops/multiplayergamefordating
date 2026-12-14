import type { Ref } from 'react'
import { useTranslation } from '@/hooks/useTranslation'
import { findAvatar } from '@/lib/avatars'
import { cn } from '@/lib/cn'
import type { Profile } from '@/services/profiles'

interface TurnSeatProps {
  /** Null until they've loaded. */
  player: Profile | null
  /** Who this is, such as "You". Also stands in for their username until it loads. */
  label: string
  status: string
  isTheirTurn: boolean
  ref?: Ref<HTMLDivElement>
}

/** A player's place in a game. Smaller than Seat, to leave room for the cards. */
export function TurnSeat({ player, label, status, isTheirTurn, ref }: TurnSeatProps) {
  const { t } = useTranslation()
  const avatar = findAvatar(player?.avatarId ?? null)

  return (
    <div
      ref={ref}
      className={cn(
        'flex items-center gap-2.5 rounded-card p-2 transition duration-500 sm:gap-3 sm:p-2.5',
        isTheirTurn
          ? 'bg-ivory text-ink shadow-glow-lg ring-3 ring-flame'
          : 'bg-white/8 ring-1 ring-white/10 backdrop-blur-md',
      )}
    >
      <span className="relative shrink-0">
        {/* A ring that keeps spreading out from whoever's turn it is. */}
        {isTheirTurn && (
          <span aria-hidden className="absolute inset-0 rounded-full motion-safe:animate-halo" />
        )}
        {avatar ? (
          <img
            src={avatar.src}
            alt={t(avatar.description)}
            className={cn(
              'relative block size-10 rounded-full ring-2 sm:size-12',
              isTheirTurn ? 'ring-flame' : 'ring-white/40',
            )}
          />
        ) : (
          <span aria-hidden className="relative block size-10 rounded-full card-back sm:size-12" />
        )}
      </span>
      <div className="min-w-0">
        <p
          className={cn(
            'line-clamp-2 font-display text-sm leading-tight font-bold wrap-anywhere sm:text-base',
            !isTheirTurn && 'text-white',
          )}
        >
          {player?.username ?? label}
        </p>
        <p className={cn('text-sm', isTheirTurn ? 'text-ink-muted' : 'text-velvet-200')}>
          {status}
        </p>
      </div>
    </div>
  )
}
