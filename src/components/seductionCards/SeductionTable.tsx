import { ChevronDown, Layers } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Waiting } from '@/components/cardGame/CardTable'
import { PageHeader } from '@/components/PageHeader'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { CardGamePhotos, CardPhotoChallenge, CardPhotoConsent } from '@/components/viewOncePhotos'
import { findSpecialCard, findStandardCard, LEVEL_CONTENT, LEVELS } from '@/content/seductionCards'
import { takesWrittenAnswer } from '@/content/seductionCards/responses'
import { useGameAction } from '@/hooks/useGameAction'
import { useTranslation } from '@/hooks/useTranslation'
import type { MessageKey } from '@/i18n/types'
import { findAvatar } from '@/lib/avatars'
import { cn } from '@/lib/cn'
import {
  chooseCardOption,
  drawSeductionCard,
  lowerCardGameLevel,
  resolveCardTurn,
  type CardGame,
} from '@/services/cardGame'
import type { Failure } from '@/services/failures'
import type { FriendPresence } from '@/services/live'
import type { Profile } from '@/services/profiles'
import { CardAnswers, LastCardAnswers } from './CardAnswers'
import { Flames } from './Flames'
import { doerOf, partnerOf } from './players'
import { SeductionCard, SpecialCardFace } from './SeductionCard'
import { SeductionHowToPlay } from './SeductionHowToPlay'

interface SeductionTableProps {
  /** An active Cartas da Sedução game. */
  game: CardGame
  userId: string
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

/**
 * Cartas da Sedução while it's being played. Everything comes from the server: whose turn it is,
 * the card on screen, who chooses and who does it, the option chosen and the scores. Both players
 * see the same card, and each tap only asks the server, which says what happened; the screen then
 * shows it.
 */
export function SeductionTable({
  game,
  userId,
  you,
  friend,
  presence,
  catchUp,
  children,
}: SeductionTableProps) {
  const { t } = useTranslation()
  const { turn } = game
  const card = findStandardCard(turn?.cardId)
  const special = findSpecialCard(turn?.specialId)
  const isPlayerOne = game.playerOneId === userId
  const isYourTurn = game.currentPlayerId === userId
  const doer = turn ? doerOf(game) : null
  const youDo = turn !== null && (turn.actor === 'both' || doer === userId)
  const partnerDoes = turn !== null && (turn.actor === 'both' || (doer !== null && doer !== userId))
  const youChoose = turn?.chooserId === userId
  const moment = `${game.completedTurns} ${turn?.cardId ?? ''} ${turn?.option ?? ''} ${game.level}`
  const { busy, problem, run } = useGameAction(catchUp, moment)
  const [hasPlayed, setHasPlayed] = useState(false)
  const partner = partnerOf(game, userId, friend, t('cardGame.players.partner'))
  const refresh = () => catchUp(null)

  function act(request: Promise<Failure | null>) {
    setHasPlayed(true)
    void run(request)
  }

  const points = turn?.option && card ? card.options[turn.option].level * turn.multiplier : 0
  const canSkip = turn !== null && (youDo || (youChoose && turn.option === null) || !card)
  // Far apart, what the chosen option asks can be written here (add_game_responses.sql).
  const takesAnswers =
    game.responsesOn &&
    card !== undefined &&
    !!turn?.option &&
    takesWrittenAnswer(card, turn.option)

  let action: ReactNode
  if (!turn) {
    action = isYourTurn ? (
      <Button fullWidth loading={busy} onClick={() => act(drawSeductionCard(game))}>
        <Layers aria-hidden className="size-5" />
        {t('seductionCards.table.draw')}
      </Button>
    ) : (
      <Waiting takeFocus={hasPlayed}>{t('seductionCards.table.describe.partnerDraws')}</Waiting>
    )
  } else if (!card) {
    action = <Alert>{t('seductionCards.table.unknownCard')}</Alert>
  } else if (turn.option === null) {
    action = youChoose ? null : (
      <Waiting takeFocus={hasPlayed}>
        {t(
          youDo
            ? 'seductionCards.table.describe.partnerChoosesForYou'
            : 'seductionCards.table.describe.partnerChooses',
        )}
      </Waiting>
    )
  } else {
    action = youDo ? (
      <Button fullWidth loading={busy} onClick={() => act(resolveCardTurn(game, 'done'))}>
        {t('seductionCards.table.done', {
          points: t('seductionCards.points', { count: points }),
        })}
      </Button>
    ) : (
      <Waiting takeFocus={hasPlayed}>{t('seductionCards.table.describe.partnerDoes')}</Waiting>
    )
  }

  return (
    <>
      <div aria-live="polite">
        <PageHeader
          title={t(
            isYourTurn ? 'seductionCards.table.yourTurn' : 'seductionCards.table.partnersTurn',
          )}
          description={t(describe(game, userId))}
        />
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] sm:grid-rows-[auto_1fr] md:gap-x-8">
        <div className="grid content-start gap-3 sm:col-start-2">
          <Scoreboard
            you={you}
            friend={friend}
            friendStatus={t(friendStatus[presence])}
            yourScore={isPlayerOne ? game.scores.playerOne : game.scores.playerTwo}
            friendScore={isPlayerOne ? game.scores.playerTwo : game.scores.playerOne}
            yourTurn={isYourTurn}
          />
          <LevelControl game={game} catchUp={catchUp} />
        </div>

        <div className="grid content-start gap-5 sm:col-start-1 sm:row-span-2 sm:row-start-1">
          <DeckCounter cardsLeft={game.cardsLeft ?? 0} />

          <div
            aria-live="polite"
            className="grid min-h-[clamp(13rem,38dvh,24rem)] content-start gap-3"
          >
            {turn ? (
              <>
                {special && <SpecialCardFace key={`${moment} special`} special={special} />}
                {card ? (
                  <SeductionCard
                    // A new card is dealt and turns over; choosing only changes it.
                    key={`${game.completedTurns} ${card.id}`}
                    card={card}
                    chosen={turn.option}
                    multiplier={turn.multiplier}
                    canChoose={youChoose}
                    busy={busy}
                    onChoose={(option) => act(chooseCardOption(game, option))}
                  />
                ) : null}
              </>
            ) : (
              <>
                {game.lastTurn && (
                  <LastTurn key={game.lastTurn.turnNumber} game={game} userId={userId} />
                )}
                {game.lastTurn && (
                  <LastCardAnswers
                    game={game}
                    userId={userId}
                    you={you}
                    friend={friend}
                    responses={game.lastTurn.responses}
                    catchUp={catchUp}
                  />
                )}
                <FaceDownDeck beckon={isYourTurn} />
              </>
            )}
          </div>

          {takesAnswers && (
            <CardAnswers
              game={game}
              userId={userId}
              you={you}
              friend={friend}
              youDo={youDo}
              partnerDoes={partnerDoes}
              catchUp={catchUp}
            />
          )}

          {problem && (
            <Card>
              <Alert>{problem}</Alert>
            </Card>
          )}

          {action}

          {canSkip && (
            <div className="grid justify-items-center gap-1 text-center">
              <Button
                variant="secondary"
                size="sm"
                disabled={busy}
                onClick={() => act(resolveCardTurn(game, 'skipped'))}
              >
                {t('seductionCards.table.skip')}
              </Button>
              <p className="text-sm text-velvet-200">{t('seductionCards.table.skipHint')}</p>
            </div>
          )}

          {turn?.option && (
            <CardPhotoChallenge game={game} userId={userId} partner={partner} onSent={refresh} />
          )}
        </div>

        <div className="grid content-start gap-6 sm:col-start-2">
          <CardGamePhotos game={game} partner={partner} onChange={refresh} />
          <CardPhotoConsent game={game} partner={partner} onChange={refresh} />
          {children}
          <Card>
            <SeductionHowToPlay />
          </Card>
        </div>
      </div>
    </>
  )
}

function describe(game: CardGame, userId: string): MessageKey {
  const { turn } = game
  if (!turn) {
    return game.currentPlayerId === userId
      ? 'seductionCards.table.describe.draw'
      : 'seductionCards.table.describe.partnerDraws'
  }
  const doer = doerOf(game)
  if (turn.option === null) {
    if (turn.chooserId !== userId) {
      return doer === userId
        ? 'seductionCards.table.describe.partnerChoosesForYou'
        : 'seductionCards.table.describe.partnerChooses'
    }
    if (turn.actor === 'partner') return 'seductionCards.table.describe.chooseForYourself'
    if (doer !== null && doer !== userId) return 'seductionCards.table.describe.chooseForPartner'
    return 'seductionCards.table.describe.choose'
  }
  if (turn.actor === 'both') return 'seductionCards.table.describe.bothDo'
  return doer === userId
    ? 'seductionCards.table.describe.doIt'
    : 'seductionCards.table.describe.partnerDoes'
}

/** Both players, their live scores, and a gold ring around the one whose turn it is. */
function Scoreboard({
  you,
  friend,
  friendStatus,
  yourScore,
  friendScore,
  yourTurn,
}: {
  you: Profile
  friend: Profile | null
  friendStatus: string
  yourScore: number
  friendScore: number
  yourTurn: boolean
}) {
  const { t } = useTranslation()

  return (
    <section
      aria-label={t('seductionCards.table.score')}
      // One above the other on the narrowest phones (under 360 px), where two seats side by side
      // leave a name only four letters a line next to the score.
      className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:grid-cols-1"
    >
      <ScoreSeat
        player={you}
        label={t('cardGame.players.you')}
        status={t('cardGame.players.you')}
        score={yourScore}
        isTheirTurn={yourTurn}
      />
      <ScoreSeat
        player={friend}
        label={t('cardGame.players.partner')}
        status={friendStatus}
        score={friendScore}
        isTheirTurn={!yourTurn}
      />
    </section>
  )
}

function ScoreSeat({
  player,
  label,
  status,
  score,
  isTheirTurn,
}: {
  player: Profile | null
  label: string
  status: string
  score: number
  isTheirTurn: boolean
}) {
  const { t } = useTranslation()
  const avatar = findAvatar(player?.avatarId ?? null)
  const name = player?.username ?? label

  return (
    <div
      className={cn(
        'relative flex items-center gap-2.5 rounded-card p-2.5 transition duration-500 sm:gap-3 sm:p-3',
        isTheirTurn
          ? 'bg-black/35 shadow-glow ring-2 ring-champagne'
          : 'bg-white/5 ring-1 ring-white/10',
      )}
    >
      <span className="relative shrink-0">
        {avatar ? (
          <img
            src={avatar.src}
            alt={t(avatar.description)}
            className={cn(
              'block size-10 rounded-full ring-2 transition duration-500 sm:size-12',
              isTheirTurn ? 'ring-champagne' : 'ring-white/25',
            )}
          />
        ) : (
          <span aria-hidden className="block size-10 rounded-full card-back sm:size-12" />
        )}
        {isTheirTurn && (
          <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-champagne px-1.5 text-[0.6875rem] leading-4 font-bold tracking-wide text-velvet-950 uppercase motion-safe:animate-pop">
            {t('seductionCards.table.turnBadge')}
          </span>
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-sm leading-tight font-semibold wrap-anywhere text-white sm:text-base">
          {name}
        </p>
        <p className="text-sm text-velvet-200">{status}</p>
      </div>
      <p className="shrink-0 text-right">
        <span className="sr-only">{t('seductionCards.table.score')}: </span>
        <span
          // Settles in again each time the score changes.
          key={score}
          className="inline-block font-display text-3xl leading-none font-semibold text-champagne motion-safe:animate-pop"
        >
          {score}
        </span>
      </p>
    </div>
  )
}

/** How many cards are still to come. */
function DeckCounter({ cardsLeft }: { cardsLeft: number }) {
  const { t } = useTranslation()
  return (
    <p className="flex items-center gap-2 justify-self-start rounded-full bg-white/6 px-4 py-1.5 font-semibold text-velvet-100 ring-1 ring-white/12">
      <Layers aria-hidden className="size-4 text-champagne" />
      {t('seductionCards.table.cardsLeft', { count: cardsLeft })}
    </p>
  )
}

/** The deck, face down, before a card is drawn: the top card is edged in gold on your turn. */
function FaceDownDeck({ beckon }: { beckon: boolean }) {
  return (
    <div className="grid place-items-center rounded-card border border-dashed border-white/15 bg-black/15 p-6">
      <div aria-hidden className="relative aspect-5/7 h-36 short:h-24">
        {[-5, 0, 5].map((offset, index) => (
          <div
            key={offset}
            style={{ translate: `${offset}px ${offset}px`, rotate: `${offset * 0.8}deg` }}
            className={cn(
              'absolute inset-0 rounded-card border-2 shadow-card transition-colors duration-300 card-back',
              beckon && index === 2 ? 'border-champagne' : 'border-ivory/85',
            )}
          />
        ))}
      </div>
    </div>
  )
}

/** What happened in the last turn: who scored, or that it was skipped. It rises in, once. */
function LastTurn({ game, userId }: { game: CardGame; userId: string }) {
  const { t } = useTranslation()
  const last = game.lastTurn
  if (!last) return null
  const isPlayerOne = game.playerOneId === userId
  const mine = isPlayerOne ? last.playerOnePoints : last.playerTwoPoints
  const theirs = isPlayerOne ? last.playerTwoPoints : last.playerOnePoints

  let message: string
  if (last.outcome === 'skipped') message = t('seductionCards.last.skipped')
  else if (last.outcome === 'removed') message = t('seductionCards.last.removed')
  else if (mine > 0 && theirs > 0) {
    message = t('seductionCards.last.bothScored', {
      points: t('seductionCards.points', { count: mine }),
    })
  } else if (mine > 0) {
    message = t('seductionCards.last.youScored', {
      points: t('seductionCards.points', { count: mine }),
    })
  } else {
    message = t('seductionCards.last.partnerScored', {
      points: t('seductionCards.points', { count: theirs }),
    })
  }

  return (
    <p
      role="status"
      className={cn(
        'rounded-full px-4 py-2 text-center font-semibold motion-safe:animate-rise',
        last.outcome === 'done'
          ? 'bg-champagne/15 text-champagne ring-1 ring-champagne/40'
          : 'bg-white/6 text-velvet-100 ring-1 ring-white/12',
      )}
    >
      {message}
    </p>
  )
}

/** The game's level, and lowering it: at once, by either player, with no penalty. */
function LevelControl({
  game,
  catchUp,
}: {
  game: CardGame
  catchUp: (failure: Failure | null) => Promise<unknown>
}) {
  const { t, language } = useTranslation()
  const [open, setOpen] = useState(false)
  const { busy, problem, run } = useGameAction(catchUp, `${game.level}`)
  const level = game.level ?? 1
  const lower = LEVELS.filter((each) => each < level)

  return (
    <div className="grid gap-3 rounded-card bg-white/5 p-3 ring-1 ring-white/10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-sm text-velvet-200">
          {t('seductionCards.level.current')}
          <span className="flex items-center gap-1.5 font-semibold text-white">
            <Flames level={level} />
            {LEVEL_CONTENT[level].name[language]}
          </span>
        </p>
        {lower.length > 0 && (
          <Button
            variant="quiet"
            size="sm"
            className="px-2 text-velvet-100"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {t('seductionCards.level.lower')}
            <ChevronDown
              aria-hidden
              className={cn('size-4 transition-transform', open && 'rotate-180')}
            />
          </Button>
        )}
      </div>
      {open && lower.length > 0 && (
        <div className="grid gap-2 motion-safe:animate-menu-in">
          <p className="text-sm text-velvet-200">{t('seductionCards.level.lowerHint')}</p>
          {problem && <Alert>{problem}</Alert>}
          <div className="flex flex-wrap gap-2">
            {lower.map((each) => (
              <Button
                key={each}
                variant="secondary"
                size="sm"
                loading={busy}
                onClick={() => {
                  void run(lowerCardGameLevel(game, each)).then(() => setOpen(false))
                }}
              >
                <Flames level={each} size="size-3.5" />
                {t('seductionCards.level.lowerTo', { level: LEVEL_CONTENT[each].name[language] })}
              </Button>
            ))}
            <Button variant="quiet" size="sm" className="px-2" onClick={() => setOpen(false)}>
              {t('seductionCards.level.cancel')}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
