import { useEffect, useRef, useState, type ReactNode } from 'react'
import { PageHeader } from '@/components/PageHeader'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useGameAction } from '@/hooks/useGameAction'
import { useTranslation } from '@/hooks/useTranslation'
import type { MessageKey } from '@/i18n/types'
import { burstFrom } from '@/lib/effects'
import { completeTurn, drawCard, type CardGame } from '@/services/cardGame'
import type { Failure } from '@/services/failures'
import type { FriendPresence } from '@/services/live'
import type { Profile } from '@/services/profiles'
import { CardDeck } from './CardDeck'
import { CardFace } from './CardFace'
import { TurnProgress } from './TurnProgress'
import { TurnSeat } from './TurnSeat'

interface CardTableProps {
  /** An active game. */
  game: CardGame
  isYourTurn: boolean
  you: Profile
  friend: Profile | null
  presence: FriendPresence
  catchUp: (failure: Failure | null) => Promise<unknown>
  /** What to show beside the game on wide screens, and below it on narrow ones. */
  children: ReactNode
}

const friendStatus: Record<FriendPresence, MessageKey> = {
  connecting: 'cardGame.presence.connecting',
  unavailable: 'cardGame.presence.unavailable',
  away: 'cardGame.presence.away',
  here: 'cardGame.presence.here',
}

/** The game while it's being played. */
export function CardTable({
  game,
  isYourTurn,
  you,
  friend,
  presence,
  catchUp,
  children,
}: CardTableProps) {
  const { t } = useTranslation()
  const { card } = game
  const friendName = friend?.username ?? null
  const moment = `${game.completedTurns} ${card?.id ?? ''}`
  const { busy, problem, run } = useGameAction(catchUp, moment)
  const [hasPlayed, setHasPlayed] = useState(false)

  // When the turn comes round to this player, hearts fly from their seat.
  const yourSeat = useRef<HTMLDivElement>(null)
  const wasYourTurn = useRef(isYourTurn)
  useEffect(() => {
    if (isYourTurn && !wasYourTurn.current)
      burstFrom(yourSeat.current, { count: 10, distance: 90, startRadius: 24 })
    wasYourTurn.current = isYourTurn
  }, [isYourTurn])

  function play() {
    setHasPlayed(true)
    void run(card ? completeTurn(game) : drawCard(game))
  }

  return (
    <>
      <div aria-live="polite">
        <PageHeader
          title={t(isYourTurn ? 'cardGame.table.yourTurn' : 'cardGame.table.partnersTurn')}
          description={t(describeTurn(game, isYourTurn))}
        />
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] sm:grid-rows-[auto_1fr] md:gap-x-8">
        <div className="grid grid-cols-2 gap-3 sm:col-start-2 sm:grid-cols-1">
          <TurnSeat
            ref={yourSeat}
            player={you}
            label={t('cardGame.players.you')}
            status={t('cardGame.players.you')}
            isTheirTurn={isYourTurn}
          />
          <TurnSeat
            player={friend}
            label={t('cardGame.players.partner')}
            status={t(friendStatus[presence])}
            isTheirTurn={!isYourTurn}
          />
        </div>

        <div className="grid content-start gap-5 sm:col-start-1 sm:row-span-2 sm:row-start-1">
          <TurnProgress game={game} />

          <div aria-live="polite" className="grid min-h-[clamp(13rem,38dvh,24rem)]">
            {card ? (
              <CardFace key={card.id} card={card} />
            ) : (
              <CardDeck
                cardsLeft={(game.deckSize ?? 0) - game.completedTurns}
                beckon={isYourTurn}
              />
            )}
          </div>

          {problem && (
            <Card>
              <Alert>{problem}</Alert>
            </Card>
          )}

          {isYourTurn ? (
            <Button fullWidth loading={busy} onClick={play}>
              {t(card ? 'cardGame.table.done' : 'cardGame.table.draw')}
            </Button>
          ) : (
            <Waiting takeFocus={hasPlayed}>
              {friendName === null
                ? t('cardGame.table.waitingForPartner')
                : t('cardGame.table.waitingFor', { name: friendName })}
            </Waiting>
          )}
        </div>

        <div className="sm:col-start-2">{children}</div>
      </div>
    </>
  )
}

function describeTurn({ card }: CardGame, isYourTurn: boolean): MessageKey {
  if (!card)
    return isYourTurn ? 'cardGame.table.describe.draw' : 'cardGame.table.describe.partnerDraws'

  return card.category === 'question'
    ? isYourTurn
      ? 'cardGame.table.describe.question'
      : 'cardGame.table.describe.partnerQuestion'
    : isYourTurn
      ? 'cardGame.table.describe.challenge'
      : 'cardGame.table.describe.partnerChallenge'
}

/** Takes the place of the button, and its focus if the player has just pressed it. */
function Waiting({ takeFocus, children }: { takeFocus: boolean; children: ReactNode }) {
  const ref = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (takeFocus) ref.current?.focus({ preventScroll: true })
  }, [takeFocus])

  return (
    <p
      ref={ref}
      tabIndex={-1}
      className="flex min-h-13 items-center justify-center gap-2 rounded-full border-2 border-dashed border-white/20 bg-white/5 px-5 py-2 text-center font-semibold wrap-anywhere text-white outline-none"
    >
      <span>{children}</span>
      {/* Like someone typing. */}
      <span aria-hidden className="inline-flex shrink-0 gap-1">
        {[0, 160, 320].map((delay) => (
          <span
            key={delay}
            style={{ animationDelay: `${delay}ms` }}
            className="size-1.5 rounded-full bg-flame motion-safe:animate-dot"
          />
        ))}
      </span>
    </p>
  )
}
