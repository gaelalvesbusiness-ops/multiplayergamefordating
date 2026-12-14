import { Heart, Sparkles } from 'lucide-react'
import { useEffect, useRef, type CSSProperties } from 'react'
import { PageHeader } from '@/components/PageHeader'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useGameAction } from '@/hooks/useGameAction'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { heartsRise } from '@/lib/effects'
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

  // The buttons that led here have gone, so start again from the top. Then hearts float up the
  // screen, to end on a happy note.
  useEffect(() => {
    ref.current?.focus()
    window.scrollTo(0, 0)
    heartsRise()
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
          <p className="inline-flex items-center gap-1.5 justify-self-center rounded-full bg-ivory-tint px-3 py-1 font-display font-bold text-wine ring-1 ring-crimson/20 motion-safe:animate-pop">
            <Sparkles aria-hidden className="size-4 fill-current" />
            {t('cardGame.gameOver.chemistry')}
          </p>
        )}
        <p className="relative text-center">
          <HeartBurst />
          <span className="relative block bg-linear-to-br from-wine via-crimson to-scarlet bg-clip-text font-display text-7xl leading-none font-extrabold text-transparent motion-safe:animate-pop">
            {game.completedTurns}
          </span>
          <span className="mt-2 block text-lg font-semibold">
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

/** Where each heart flies to, from the middle of the score. */
const burst = [
  { x: -120, y: -40, turn: -30, size: 'size-5' },
  { x: -80, y: -70, turn: -12, size: 'size-3.5' },
  { x: -36, y: -86, turn: 8, size: 'size-4' },
  { x: 30, y: -90, turn: -10, size: 'size-5' },
  { x: 84, y: -66, turn: 18, size: 'size-3.5' },
  { x: 124, y: -30, turn: 32, size: 'size-4.5' },
  { x: -104, y: 20, turn: -40, size: 'size-3' },
  { x: 108, y: 24, turn: 40, size: 'size-3' },
]

/** A burst of hearts around the score. Decorative, and left out for people who ask for less motion. */
function HeartBurst() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute top-8 left-1/2 hidden motion-safe:block"
    >
      {burst.map(({ x, y, turn, size }, index) => (
        <Heart
          key={index}
          style={
            {
              '--burst-x': `${x}px`,
              '--burst-y': `${y}px`,
              '--burst-turn': `${turn}deg`,
              animationDelay: `${150 + index * 40}ms`,
            } as CSSProperties
          }
          className={cn(
            'absolute top-0 left-0 animate-burst fill-current',
            index % 2 ? 'text-wine' : 'text-scarlet',
            size,
          )}
        />
      ))}
    </span>
  )
}
