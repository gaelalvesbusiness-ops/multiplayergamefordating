import { useEffect, useRef, useState } from 'react'
import { PageHeader } from '@/components/PageHeader'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { findSpecialCard, findStandardCard } from '@/content/seductionCards'
import { useGameAction } from '@/hooks/useGameAction'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { getCardGameTurns, restartGame, type CardGame, type PlayedTurn } from '@/services/cardGame'
import type { Failure } from '@/services/failures'
import type { Profile } from '@/services/profiles'

interface SeductionResultsProps {
  /** A completed Cartas da Sedução game. */
  game: CardGame
  userId: string
  you: Profile
  friend: Profile | null
  catchUp: (failure: Failure | null) => Promise<unknown>
}

/**
 * The end of a Cartas da Sedução game: both scores, who made more points without making anything
 * of it, how many cards were done and skipped, and each turn. Playing again starts a new game with
 * the same deck, at this player's level; the other player still chooses theirs.
 */
export function SeductionResults({ game, userId, you, friend, catchUp }: SeductionResultsProps) {
  const { t } = useTranslation()
  const { busy, problem, run } = useGameAction(catchUp)
  const ref = useRef<HTMLDivElement>(null)
  const [turns, setTurns] = useState<PlayedTurn[] | null>(null)
  const isPlayerOne = game.playerOneId === userId
  const yourScore = isPlayerOne ? game.scores.playerOne : game.scores.playerTwo
  const friendScore = isPlayerOne ? game.scores.playerTwo : game.scores.playerOne
  const friendName = friend?.username ?? t('cardGame.players.partner')

  // The buttons that led here have gone, so start again from the top.
  useEffect(() => {
    ref.current?.focus()
    window.scrollTo(0, 0)
  }, [])

  // The turns are read once: a finished game doesn't change.
  useEffect(() => {
    let outdated = false
    void getCardGameTurns(game.id).then(({ data }) => {
      if (!outdated && data) setTurns(data)
    })
    return () => {
      outdated = true
    }
  }, [game.id])

  const done = turns?.filter(({ outcome }) => outcome === 'done').length ?? null
  const skipped = turns?.filter(({ outcome }) => outcome === 'skipped').length ?? null
  const playedEveryCard = game.cardsLeft === 0

  const verdict =
    yourScore === 0 && friendScore === 0
      ? t('seductionCards.results.noPoints')
      : yourScore === friendScore
        ? t('seductionCards.results.tie')
        : yourScore > friendScore
          ? t('seductionCards.results.youWon')
          : t('seductionCards.results.partnerWon')

  return (
    <>
      <div ref={ref} tabIndex={-1} className="outline-none">
        <PageHeader
          title={t('seductionCards.results.title')}
          description={t(
            playedEveryCard ? 'seductionCards.results.wholeDeck' : 'seductionCards.results.stopped',
          )}
        />
      </div>

      <Card className="mt-6 grid gap-5">
        <div className="grid grid-cols-2 gap-3">
          <FinalScore
            name={you.username ?? t('cardGame.players.you')}
            label={t('cardGame.players.you')}
            score={yourScore}
          />
          <FinalScore name={friendName} label={t('cardGame.players.partner')} score={friendScore} />
        </div>
        <p className="text-center font-romance text-xl text-wine italic">{verdict}</p>
        {done !== null && skipped !== null && (
          <p className="text-center text-ink-muted">
            {t('seductionCards.results.done', { count: done })} ·{' '}
            {t('seductionCards.results.skipped', { count: skipped })}
          </p>
        )}
        <p className="text-center text-ink-muted">{t('seductionCards.results.playAgainPrompt')}</p>
        {problem && <Alert>{problem}</Alert>}
        <Button fullWidth loading={busy} onClick={() => void run(restartGame(game))}>
          {t('seductionCards.results.playAgain')}
        </Button>
      </Card>

      {turns && turns.length > 0 && (
        <TurnHistory
          turns={turns}
          userId={userId}
          isPlayerOne={isPlayerOne}
          friendName={friendName}
        />
      )}
    </>
  )
}

function FinalScore({ name, label, score }: { name: string; label: string; score: number }) {
  const { t } = useTranslation()
  return (
    <div className="grid justify-items-center gap-1 rounded-control bg-ivory-tint p-4 text-center ring-1 ring-ivory-edge">
      <p className="text-sm text-ink-muted">{label}</p>
      <p className="line-clamp-2 font-semibold wrap-anywhere">{name}</p>
      <p className="font-display text-5xl leading-none font-medium text-crimson">
        <span className="sr-only">{t('seductionCards.table.score')}: </span>
        {score}
      </p>
    </div>
  )
}

/**
 * Each turn: who played it, the option chosen, how it ended, its points and any answers written
 * to it. Folded away at first.
 */
function TurnHistory({
  turns,
  userId,
  isPlayerOne,
  friendName,
}: {
  turns: PlayedTurn[]
  userId: string
  isPlayerOne: boolean
  friendName: string
}) {
  const { t, language } = useTranslation()

  return (
    <details className="group mt-6 rounded-card bg-white/5 p-4 ring-1 ring-white/10">
      <summary className="cursor-pointer font-display text-lg font-semibold text-white">
        {t('seductionCards.results.history')}
      </summary>
      <ol className="mt-3 grid gap-2">
        {turns.map((turn) => {
          const option = turn.option && findStandardCard(turn.cardId)?.options[turn.option]
          const special = findSpecialCard(turn.specialId)
          const mine = isPlayerOne ? turn.playerOnePoints : turn.playerTwoPoints
          const theirs = isPlayerOne ? turn.playerTwoPoints : turn.playerOnePoints
          return (
            <li
              key={turn.turnNumber}
              className="grid gap-1 rounded-control bg-black/20 px-3 py-2.5 ring-1 ring-white/8"
            >
              <p className="flex flex-wrap items-center justify-between gap-x-3 text-sm">
                <span className="font-semibold text-white">
                  {t('seductionCards.results.turn', { number: turn.turnNumber })} ·{' '}
                  {turn.playerId === userId ? t('cardGame.players.you') : friendName}
                </span>
                <span
                  className={cn(
                    'font-semibold',
                    turn.outcome === 'done' ? 'text-champagne' : 'text-velvet-200',
                  )}
                >
                  {t(`seductionCards.results.outcomes.${turn.outcome}`)}
                  {turn.outcome === 'done' &&
                    ` · ${t('seductionCards.points', { count: Math.max(mine, theirs) })}`}
                </span>
              </p>
              {special && <p className="text-sm text-champagne/90">{special.name[language]}</p>}
              {option && (
                <p className="line-clamp-2 text-sm text-velvet-200">{option.text[language]}</p>
              )}
              {turn.responses.some(({ hidden, reported }) => !hidden && !reported) && (
                <ul aria-label={t('responses.history.answers')} className="grid gap-1">
                  {turn.responses.map((answer) =>
                    answer.hidden || answer.reported ? null : (
                      <li key={answer.id} className="text-sm text-velvet-100">
                        <span className="font-semibold text-champagne">
                          {answer.byMe ? t('cardGame.players.you') : friendName}:{' '}
                        </span>
                        <span className="wrap-anywhere whitespace-pre-wrap">{answer.body}</span>
                      </li>
                    ),
                  )}
                </ul>
              )}
            </li>
          )
        })}
      </ol>
    </details>
  )
}
