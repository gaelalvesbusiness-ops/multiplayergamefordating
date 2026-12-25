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
import { matchPath, paths } from '@/routes/paths'
import type { Match } from '@/services/discovery'

/**
 * Announces a new match, on whichever screen the player is on. During a game it waits until they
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
      className="m-auto w-[min(26rem,calc(100%-2.5rem))] overflow-visible bg-transparent p-0 text-ink backdrop:bg-velvet-950/80 backdrop:backdrop-blur-sm"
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
      className="grid gap-5 rounded-card bg-ivory p-6 text-center shadow-card ring-1 ring-champagne/40 motion-safe:animate-rise"
    >
      <div className="flex items-center justify-center">
        {user && <OwnPortrait userId={user.id} />}
        <span
          aria-hidden
          className="relative z-10 -mx-4 grid size-12 shrink-0 place-items-center rounded-full bg-wine font-romance text-2xl text-champagne italic shadow-card ring-4 ring-ivory"
        >
          &amp;
        </span>
        <Portrait
          avatarId={match.player.avatarId}
          playerId={match.player.id}
          className="rotate-3"
        />
      </div>
      <div>
        <h2
          id="match-celebration-title"
          className="font-display text-3xl font-semibold tracking-tight text-wine"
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
      playerId={userId}
      className="-rotate-3"
    />
  )
}

function Portrait({
  avatarId,
  playerId,
  className,
}: {
  avatarId: string | null
  playerId: string
  className?: string
}) {
  return (
    <div className={cn(portraitFrame, 'w-28 shrink-0 sm:w-32', className)}>
      <AvatarPicture avatar={findAvatar(avatarId)} playerId={playerId} />
    </div>
  )
}
