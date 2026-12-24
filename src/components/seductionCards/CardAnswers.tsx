import { MessageSquareText } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { useTranslation } from '@/hooks/useTranslation'
import type { CardGame } from '@/services/cardGame'
import type { Failure } from '@/services/failures'
import { sendCardGameResponse, type GameResponse } from '@/services/gameResponses'
import type { Profile } from '@/services/profiles'
import { ResponseComposer, ResponseList, type Answer, type ResponsePlayer } from '../responses'

/** The two players as their answers show them. */
function answerPlayers(
  game: CardGame,
  userId: string,
  you: Profile,
  friend: Profile | null,
  names: { you: string; partner: string },
): { me: ResponsePlayer; partner: ResponsePlayer } {
  const partnerId = game.playerOneId === userId ? game.playerTwoId : game.playerOneId
  return {
    me: { id: userId, username: you.username ?? names.you, avatarId: you.avatarId },
    partner: {
      id: partnerId ?? '',
      username: friend?.username ?? names.partner,
      avatarId: friend?.avatarId ?? null,
    },
  }
}

/**
 * The answers to the card on screen, for players far apart (client feedback, 24 December 2026):
 * whoever does the card can write what it asks, and the other player sees it at once. The answer
 * is optional and changes nothing in the game: the card is done, or skipped, and scored as
 * before, by the same buttons.
 */
export function CardAnswers({
  game,
  userId,
  you,
  friend,
  youDo,
  partnerDoes,
  catchUp,
}: {
  game: CardGame
  userId: string
  you: Profile
  friend: Profile | null
  /** This player does the card (alone or with the other). */
  youDo: boolean
  /** The other player does it (alone or with this player). */
  partnerDoes: boolean
  catchUp: (failure: Failure | null) => Promise<unknown>
}) {
  const { t } = useTranslation()
  const { turn } = game
  if (!turn?.option) return null
  const { me, partner } = answerPlayers(game, userId, you, friend, {
    you: t('responses.you'),
    partner: t('cardGame.players.partner'),
  })
  const mineSent = turn.responses.some(({ byMe }) => byMe)
  const theirsSent = turn.responses.some(({ byMe }) => !byMe)
  const missingMine = youDo && !mineSent
  const missingTheirs = partnerDoes && !theirsSent
  const turnNumber = game.completedTurns + 1
  const draftKey = `${game.id}:${turnNumber}:${turn.cardId ?? ''}:${turn.option}`

  async function send(answer: Answer, clientId: string) {
    const { failure } = await sendCardGameResponse(game.id, turnNumber, answer.body, clientId)
    await catchUp(null)
    return failure
  }

  return (
    <Card className="grid gap-4">
      <div className="grid gap-1">
        <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-wine">
          <MessageSquareText aria-hidden className="size-5 shrink-0 text-crimson" />
          {t('responses.card.heading')}
        </h2>
        <p className="text-sm text-ink-muted">{t('responses.card.hint')}</p>
      </div>

      <ResponseList
        responses={turn.responses}
        me={me}
        partner={partner}
        onChange={() => catchUp(null).then(() => undefined)}
      />

      {/* The answer is optional here, so waiting for one is said softly. */}
      {missingTheirs && (
        <p role="status" className="text-sm text-ink-muted">
          {t('responses.card.waitingPartner', { username: partner.username })}
        </p>
      )}

      {missingMine && (
        <ResponseComposer
          key={draftKey}
          draftKey={draftKey}
          maxLength={game.responseLimit}
          onSend={send}
        />
      )}
    </Card>
  )
}

/** The answers to the card just played, under how it ended, so neither misses them. */
export function LastCardAnswers({
  game,
  userId,
  you,
  friend,
  responses,
  catchUp,
}: {
  game: CardGame
  userId: string
  you: Profile
  friend: Profile | null
  responses: GameResponse[]
  catchUp: (failure: Failure | null) => Promise<unknown>
}) {
  const { t } = useTranslation()
  if (!responses.some(({ hidden }) => !hidden)) return null
  const { me, partner } = answerPlayers(game, userId, you, friend, {
    you: t('responses.you'),
    partner: t('cardGame.players.partner'),
  })
  return (
    <Card className="grid gap-3">
      <h2 className="font-display text-lg font-semibold text-wine">
        {t('responses.card.lastHeading')}
      </h2>
      <ResponseList
        responses={responses}
        me={me}
        partner={partner}
        onChange={() => catchUp(null).then(() => undefined)}
      />
    </Card>
  )
}
