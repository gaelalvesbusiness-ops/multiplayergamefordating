import { Check, Clock, Heart } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { HiddenPlayerCard } from '@/components/games/HiddenPlayerCard'
import { Seat } from '@/components/games/Seat'
import { PageHeader } from '@/components/PageHeader'
import { PlayerCard } from '@/components/profile/PlayerCard'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useGameAction } from '@/hooks/useGameAction'
import { useTranslation } from '@/hooks/useTranslation'
import type { MessageKey } from '@/i18n/types'
import { cn } from '@/lib/cn'
import { burstFrom } from '@/lib/effects'
import { setReady } from '@/services/cardGame'
import type { Failure } from '@/services/failures'
import type { FriendPresence } from '@/services/live'
import type { Profile } from '@/services/profiles'
import { HowToPlay } from './HowToPlay'

interface GettingReadyProps {
  roomId: string
  you: Profile
  friend: Profile | null
  presence: FriendPresence
  youAreReady: boolean
  friendIsReady: boolean
  /** Whether to put focus on the button, for when this replaces another screen. */
  takeFocus: boolean
  catchUp: (failure: Failure | null) => Promise<unknown>
}

const descriptions: Record<FriendPresence, MessageKey> = {
  connecting: 'cardGame.gettingReady.description.connecting',
  unavailable: 'cardGame.gettingReady.description.unavailable',
  away: 'cardGame.gettingReady.description.away',
  here: 'cardGame.gettingReady.description.here',
}

const friendStatus: Record<FriendPresence, MessageKey> = {
  connecting: 'cardGame.presence.connecting',
  unavailable: 'cardGame.presence.unavailable',
  away: 'cardGame.presence.notHereYet',
  here: 'cardGame.presence.here',
}

/** Where players meet before a game. It starts once they're both ready. */
export function GettingReady({
  roomId,
  you,
  friend,
  presence,
  youAreReady,
  friendIsReady,
  takeFocus,
  catchUp,
}: GettingReadyProps) {
  const { t } = useTranslation()
  const { busy, problem, run } = useGameAction(catchUp)

  // Once both players are in the room, the heart between them beats and throws off a few hearts.
  const together = friend !== null && presence === 'here'
  const heart = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (together)
      burstFrom(heart.current, {
        count: 12,
        distance: 110,
        sizes: [14, 24],
        startRadius: 24,
        delay: 300,
      })
  }, [together])

  const description = friendIsReady
    ? 'cardGame.gettingReady.partnerWantsToPlay'
    : youAreReady && presence === 'here'
      ? 'cardGame.gettingReady.waitingForPartner'
      : descriptions[presence]

  return (
    <>
      <div aria-live="polite">
        <PageHeader title={t('cardGame.room.title')} description={t(description)} />
      </div>

      <div className="relative mt-6 grid grid-cols-2 gap-4 sm:gap-6">
        <Seat isHere status={t('cardGame.players.you')}>
          <PlayerCard
            username={you.username}
            avatarId={you.avatarId}
            className={cn('transition duration-700', together && 'motion-safe:rotate-2')}
          />
        </Seat>
        <Seat
          isHere={presence === 'here' ? true : presence === 'away' ? false : undefined}
          status={t(friendStatus[presence])}
        >
          {friend ? (
            <PlayerCard
              username={friend.username}
              avatarId={friend.avatarId}
              className={cn('transition duration-700', together && 'motion-safe:-rotate-2')}
            />
          ) : (
            <HiddenPlayerCard label={t('cardGame.players.partner')} />
          )}
        </Seat>

        {/* Between the two cards, level with their middle (the status line below them is 2.25rem). */}
        <span
          ref={heart}
          aria-hidden
          className={cn(
            'absolute top-[calc(50%-1.125rem)] left-1/2 z-10 grid size-12 -translate-1/2 place-items-center rounded-full ring-4 ring-velvet-900 transition duration-500 sm:size-16',
            together ? 'gloss passion-gradient shadow-glow-lg' : 'bg-velvet-800',
          )}
        >
          <Heart
            className={cn(
              'size-6 sm:size-8',
              together
                ? 'fill-white text-white motion-safe:animate-heartbeat'
                : 'text-velvet-200 motion-safe:animate-pulse',
            )}
          />
        </span>
      </div>

      <Card className="mt-8 grid gap-5">
        <ul className="grid gap-2">
          <Readiness name={t('cardGame.players.you')} isReady={youAreReady} />
          <Readiness
            name={friend?.username ?? t('cardGame.players.partner')}
            isReady={friendIsReady}
          />
        </ul>
        {problem && <Alert>{problem}</Alert>}
        <Button
          fullWidth
          variant={youAreReady ? 'secondary' : 'primary'}
          loading={busy}
          autoFocus={takeFocus}
          onClick={() => void run(setReady(roomId, !youAreReady))}
        >
          {t(
            youAreReady
              ? 'cardGame.gettingReady.button.notReady'
              : 'cardGame.gettingReady.button.ready',
          )}
        </Button>
        <HowToPlay />
      </Card>
    </>
  )
}

function Readiness({ name, isReady }: { name: string; isReady: boolean }) {
  const { t } = useTranslation()

  return (
    <li className="flex items-center justify-between gap-4">
      <span className="min-w-0 font-semibold wrap-anywhere">{name}</span>
      <span className="shrink-0">
        {isReady ? (
          <Badge tone="good" icon={Check}>
            {t('cardGame.gettingReady.badge.ready')}
          </Badge>
        ) : (
          <Badge tone="neutral" icon={Clock}>
            {t('cardGame.gettingReady.badge.notReady')}
          </Badge>
        )}
      </span>
    </li>
  )
}
