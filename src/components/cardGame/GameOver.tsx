import { useEffect, useRef } from 'react'
import { PageHeader } from '@/components/PageHeader'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useGameAction } from '@/hooks/useGameAction'
import { useTranslation } from '@/hooks/useTranslation'
import { setReady, type CardGame } from '@/services/cardGame'
import type { Failure } from '@/services/failures'

interface GameOverProps {
  roomId: string
  /** A completed game. */
  game: CardGame
  catchUp: (failure: Failure | null) => Promise<unknown>
}

/** Shown when a player finishes the game, or they run out of cards. */
export function GameOver({ roomId, game, catchUp }: GameOverProps) {
  const { t } = useTranslation()
  const { busy, problem, run } = useGameAction(catchUp)
  const ref = useRef<HTMLDivElement>(null)
  const playedEveryCard = game.completedTurns === game.deckSize

  // The buttons that led here have gone, so start again from the top.
  useEffect(() => {
    ref.current?.focus()
    window.scrollTo(0, 0)
  }, [])

  return (
    <>
      <div ref={ref} tabIndex={-1} className="outline-none">
        <PageHeader
          title={t('cardGame.gameOver.title')}
          description={t(
            playedEveryCard ? 'cardGame.gameOver.wholeDeck' : 'cardGame.gameOver.thanks',
          )}
        />
      </div>

      <Card className="mt-6 grid gap-5">
        {game.completedTurns > 0 && (
          <p className="justify-self-center font-romance text-xl text-wine italic">
            {t('cardGame.gameOver.chemistry')}
          </p>
        )}
        <p className="text-center">
          <span className="block font-display text-7xl leading-none font-medium text-crimson">
            {game.completedTurns}
          </span>
          <span aria-hidden className="mx-auto mt-4 block h-px w-12 bg-champagne" />
          <span className="mt-3 block text-lg font-semibold">
            {t('cardGame.gameOver.turnsCompleted', { count: game.completedTurns })}
          </span>
        </p>
        <p className="text-center text-ink-muted">{t('cardGame.gameOver.playAgainPrompt')}</p>
        {problem && <Alert>{problem}</Alert>}
        <Button fullWidth loading={busy} onClick={() => void run(setReady(roomId, true))}>
          {t('cardGame.gameOver.playAgain')}
        </Button>
      </Card>
    </>
  )
}
