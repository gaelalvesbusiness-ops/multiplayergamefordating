import { Heart } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { AvatarPicture } from '@/components/profile/AvatarPicture'
import { portraitFrame } from '@/components/profile/portraitStyles'
import { Button, ButtonLink } from '@/components/ui/Button'
import { useAuth } from '@/hooks/useAuth'
import { useDiscovery } from '@/hooks/useDiscovery'
import { useProfile } from '@/hooks/useProfile'
import { useTranslation } from '@/hooks/useTranslation'
import { findAvatar } from '@/lib/avatars'
import { cn } from '@/lib/cn'
import { heartsRise } from '@/lib/effects'
import { matchPath, paths } from '@/routes/paths'
import type { Match } from '@/services/discovery'

/**
 * Celebrates a new match, on whichever screen the player is on. During a game it waits until they
 * leave the room, and on the matches screen the match simply appears, marked as new. It never
 * opens a room or starts anything by itself.
 */
export function MatchCelebration() {
  const { newMatch, otherNewMatches, dismissNewMatch } = useDiscovery()
  const { pathname } = useLocation()
  const dialog = useRef<HTMLDialogElement>(null)

  const elsewhere = pathname.startsWith('/rooms/') || pathname === paths.matches
  const match = elsewhere ? null : newMatch
  const matchId = match?.id ?? null

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (matchId && !element.open) {
      element.showModal()
      // Opening it focuses its first link. Start on the gentler choice instead.
      element.querySelector<HTMLElement>('[data-start-here]')?.focus()
      heartsRise(18)
    } else if (!matchId && element.open) {
      element.close()
    }
  }, [matchId])

  return (
    <dialog
      ref={dialog}
      aria-labelledby="match-celebration-title"
      // Escape, or the Close button: either way, the match has been seen.
      onClose={dismissNewMatch}
      className="m-auto w-[min(26rem,calc(100%-2.5rem))] overflow-visible bg-transparent p-0 text-ink backdrop:bg-velvet-950/75 backdrop:backdrop-blur-sm"
    >
      {match && (
        <Celebration
          match={match}
          others={otherNewMatches}
          onClose={() => dialog.current?.close()}
        />
      )}
    </dialog>
  )
}

function Celebration({
  match,
  others,
  onClose,
}: {
  match: Match
  others: number
  onClose: () => void
}) {
  const { t } = useTranslation()
  const { user } = useAuth()

  return (
    <div
      data-surface="ivory"
      className="grid gap-5 rounded-card bg-ivory p-6 text-center shadow-card ring-1 ring-white/70 motion-safe:animate-pop"
    >
      <div className="flex items-center justify-center">
        {user && <OwnPortrait userId={user.id} />}
        <span className="relative z-10 -mx-4 grid size-14 shrink-0 place-items-center rounded-full passion-gradient shadow-glow ring-4 ring-ivory">
          <Heart aria-hidden className="size-7 fill-white text-white motion-safe:animate-pop" />
        </span>
        <Portrait avatarId={match.player.avatarId} className="rotate-6" />
      </div>
      <div>
        <h2
          id="match-celebration-title"
          className="font-display text-3xl font-extrabold tracking-tight text-crimson"
        >
          {t('matches.celebration.title')}
        </h2>
        <p className="mt-2 text-lg wrap-anywhere">
          {t('matches.celebration.text', { username: match.player.username })}
        </p>
        {others > 0 && (
          <p className="mt-1 text-sm text-ink-muted">
            {t('matches.celebration.more', { count: others })}
          </p>
        )}
      </div>
      <div className="grid gap-2">
        <ButtonLink to={matchPath(match.id)} onClick={onClose}>
          {t('matches.celebration.view')}
        </ButtonLink>
        <Button variant="secondary" data-start-here onClick={onClose}>
          {t('matches.celebration.close')}
        </Button>
      </div>
    </div>
  )
}

function OwnPortrait({ userId }: { userId: string }) {
  const { state } = useProfile(userId)
  return (
    <Portrait
      avatarId={state.status === 'ready' ? state.profile.avatarId : null}
      className="-rotate-6"
    />
  )
}

function Portrait({ avatarId, className }: { avatarId: string | null; className?: string }) {
  return (
    <div className={cn(portraitFrame, 'w-28 shrink-0 sm:w-32', className)}>
      <AvatarPicture avatar={findAvatar(avatarId)} />
    </div>
  )
}
