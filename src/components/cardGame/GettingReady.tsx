import { Check, Clock, Link2 } from 'lucide-react'
import { useState } from 'react'
import { HiddenPlayerCard } from '@/components/games/HiddenPlayerCard'
import { Seat } from '@/components/games/Seat'
import { PageHeader } from '@/components/PageHeader'
import { PlayerCard } from '@/components/profile/PlayerCard'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { DeckChoice, LevelChoice } from '@/components/seductionCards/DeckChoice'
import { SeductionHowToPlay } from '@/components/seductionCards/SeductionHowToPlay'
import { partnerOf } from '@/components/seductionCards/players'
import { CardPhotoConsent } from '@/components/viewOncePhotos'
import { SHOWS_WEB_ONLY_CARDS } from '@/content/seductionCards'
import { useArea } from '@/hooks/useArea'
import { useFeatures } from '@/hooks/useFeatures'
import { useGameAction } from '@/hooks/useGameAction'
import { useTranslation } from '@/hooks/useTranslation'
import type { MessageKey } from '@/i18n/types'
import { cn } from '@/lib/cn'
import {
  databaseHasSeductionCards,
  setCardGameReady,
  setReady,
  type CardGame,
  type CardLevel,
  type Deck,
} from '@/services/cardGame'
import type { Failure } from '@/services/failures'
import type { FriendPresence } from '@/services/live'
import type { Profile } from '@/services/profiles'
import { HowToPlay } from './HowToPlay'

interface GettingReadyProps {
  roomId: string
  /** The room's latest game, if any: a waiting one says which deck, and this player's level. */
  game: CardGame | null
  userId: string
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
  game,
  userId,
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
  const { features } = useFeatures()
  // Cartas da Sedução, once it's switched on: otherwise this is the classic game, as it always was.
  const offersSeduction = features?.seductionCards === true && databaseHasSeductionCards()
  const waiting = game?.status === 'waiting' ? game : null
  const [pickedDeck, setPickedDeck] = useState<Deck | null>(null)
  const [pickedLevel, setPickedLevel] = useState<CardLevel | null>(null)
  // Before the room's first game, the 18+ area says whether Provocante can be chosen.
  const area = useArea(offersSeduction && features?.adultArea === true && !game)
  const areaOpen = area.state.status === 'ready' && area.state.info.status === 'ready'
  const maxLevel: CardLevel = game ? game.maxLevel : areaOpen ? 3 : 2

  const deck: Deck = !offersSeduction
    ? 'classic'
    : youAreReady && waiting
      ? waiting.deck
      : (pickedDeck ?? waiting?.deck ?? 'classic')
  const level: CardLevel = Math.min(
    (youAreReady ? waiting?.myLevel : null) ?? pickedLevel ?? waiting?.myLevel ?? 1,
    maxLevel,
  ) as CardLevel
  const partnerChoseOther = friendIsReady && waiting !== null && waiting.deck !== deck

  function toggleReady() {
    if (!offersSeduction) return run(setReady(roomId, !youAreReady))
    return run(
      setCardGameReady(roomId, {
        deck,
        ready: !youAreReady,
        level: deck === 'seduction' ? level : null,
        webContent: SHOWS_WEB_ONLY_CARDS,
      }),
    )
  }

  // Once both players are in the room, the link between their cards turns gold.
  const together = friend !== null && presence === 'here'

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
          <PlayerCard username={you.username} avatarId={you.avatarId} />
        </Seat>
        <Seat
          isHere={presence === 'here' ? true : presence === 'away' ? false : undefined}
          status={t(friendStatus[presence])}
        >
          {friend ? (
            <PlayerCard username={friend.username} avatarId={friend.avatarId} />
          ) : (
            <HiddenPlayerCard label={t('cardGame.players.partner')} />
          )}
        </Seat>

        {/* Between the two cards, level with their middle (the status line below them is 2.25rem). */}
        <span
          aria-hidden
          className={cn(
            'absolute top-[calc(50%-1.125rem)] left-1/2 z-10 grid size-11 -translate-1/2 place-items-center rounded-full ring-4 ring-velvet-900 transition-colors duration-500 sm:size-14',
            together ? 'bg-champagne text-velvet-950 shadow-card' : 'bg-velvet-800 text-velvet-200',
          )}
        >
          <Link2 className="size-5 sm:size-6" />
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
        {offersSeduction && (
          <DeckChoice
            deck={deck}
            disabled={youAreReady || busy}
            partnerChoseOther={partnerChoseOther && waiting ? waiting.deck : null}
            onChange={setPickedDeck}
          />
        )}
        {offersSeduction && deck === 'seduction' && (
          <LevelChoice
            level={level}
            maxLevel={maxLevel}
            disabled={youAreReady || busy}
            partnerChose={waiting?.deck === 'seduction' && waiting.partnerChoseLevel}
            onChange={setPickedLevel}
          />
        )}
        {problem && <Alert>{problem}</Alert>}
        <Button
          fullWidth
          variant={youAreReady ? 'secondary' : 'primary'}
          loading={busy}
          autoFocus={takeFocus}
          onClick={() => void toggleReady()}
        >
          {t(
            youAreReady
              ? 'cardGame.gettingReady.button.notReady'
              : 'cardGame.gettingReady.button.ready',
          )}
        </Button>
        {deck === 'seduction' ? <SeductionHowToPlay /> : <HowToPlay />}
      </Card>

      {waiting?.deck === 'seduction' && (
        <div className="mt-6">
          <CardPhotoConsent
            game={waiting}
            partner={partnerOf(waiting, userId, friend, t('cardGame.players.partner'))}
            onChange={() => catchUp(null)}
          />
        </div>
      )}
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
