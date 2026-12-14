import { useEffect, useId, useRef, useState } from 'react'
import { useOutletContext } from 'react-router'
import { TurnSeat } from '@/components/cardGame/TurnSeat'
import { PageHeader } from '@/components/PageHeader'
import { TicTacToeBoard } from '@/components/ticTacToe/TicTacToeBoard'
import { TicTacToeResult } from '@/components/ticTacToe/TicTacToeResult'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { prefersLessMotion } from '@/lib/effects'
import {
  chooseMove,
  DIFFICULTIES,
  EMPTY_BOARD,
  nextMark,
  other,
  outcome,
  play,
  type Board,
  type Difficulty,
  type Mark,
} from '@/lib/ticTacToe'
import { paths } from '@/routes/paths'
import type { Profile } from '@/services/profiles'

/** How long the computer seems to think, so its move can be followed. */
const THINKING_MS = 550

interface Settings {
  difficulty: Difficulty
  computerStarts: boolean
}

/**
 * Tic-tac-toe against the computer. Everything happens on this device (lib/ticTacToe.ts): no
 * request is made, nothing is stored, and it never touches games between players.
 */
export function TicTacToePage() {
  const { t } = useTranslation()
  useDocumentTitle(t('ticTacToe.computerGame.title'))
  const [settings, setSettings] = useState<Settings | null>(null)
  // Goes up with each game, so a new one starts afresh.
  const [round, setRound] = useState(0)
  // Whether the settings are back because the player asked to change them.
  const [changing, setChanging] = useState(false)

  return (
    <>
      <PageHeader
        title={t('ticTacToe.computerGame.title')}
        description={t('ticTacToe.computerGame.description')}
      />
      <div className="mx-auto mt-8 max-w-lg">
        {settings ? (
          <ComputerGame
            key={round}
            settings={settings}
            onPlayAgain={() => setRound((current) => current + 1)}
            onChange={() => {
              setSettings(null)
              setChanging(true)
            }}
          />
        ) : (
          <GameSettings
            takeFocus={changing}
            onStart={(chosen) => {
              setSettings(chosen)
              setRound((current) => current + 1)
            }}
          />
        )}
      </div>
    </>
  )
}

function GameSettings({
  takeFocus,
  onStart,
}: {
  /** Back from a game: the button pressed has gone, so focus moves to the first choice. */
  takeFocus: boolean
  onStart: (settings: Settings) => void
}) {
  const { t } = useTranslation()
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [computerStarts, setComputerStarts] = useState(false)
  const difficultyId = useId()
  const startsId = useId()
  const form = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (!takeFocus) return
    if (document.activeElement && document.activeElement !== document.body) return
    form.current?.querySelector<HTMLInputElement>('input[name="difficulty"]:checked')?.focus()
  }, [takeFocus])

  return (
    <Card className="motion-safe:animate-rise">
      <form
        ref={form}
        aria-label={t('ticTacToe.computerGame.settings')}
        className="grid gap-6"
        onSubmit={(event) => {
          event.preventDefault()
          onStart({ difficulty, computerStarts })
        }}
      >
        <fieldset className="grid gap-3">
          <legend id={difficultyId} className="mb-1 font-display text-lg font-bold">
            {t('ticTacToe.computerGame.difficulty')}
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {DIFFICULTIES.map((level) => (
              <Choice
                key={level}
                name="difficulty"
                checked={difficulty === level}
                onChange={() => setDifficulty(level)}
                label={t(`ticTacToe.computerGame.difficulties.${level}`)}
              />
            ))}
          </div>
        </fieldset>
        <fieldset className="grid gap-3">
          <legend id={startsId} className="mb-1 font-display text-lg font-bold">
            {t('ticTacToe.computerGame.whoStarts')}
          </legend>
          <div className="grid grid-cols-2 gap-2">
            <Choice
              name="starts"
              checked={!computerStarts}
              onChange={() => setComputerStarts(false)}
              label={t('ticTacToe.computerGame.youStart')}
            />
            <Choice
              name="starts"
              checked={computerStarts}
              onChange={() => setComputerStarts(true)}
              label={t('ticTacToe.computerGame.computerStarts')}
            />
          </div>
        </fieldset>
        <Button type="submit" fullWidth>
          {t('ticTacToe.computerGame.start')}
        </Button>
      </form>
    </Card>
  )
}

/** One option of several, as a large, touch-friendly button that's a radio button underneath. */
function Choice(props: { name: string; checked: boolean; onChange: () => void; label: string }) {
  return (
    <label
      className={cn(
        'grid min-h-12 cursor-pointer place-items-center rounded-control px-3 text-center font-display font-bold ring-2 transition has-focus-visible:ring-4 has-focus-visible:ring-champagne',
        props.checked
          ? 'passion-gradient text-white shadow-glow ring-transparent'
          : 'bg-ivory text-crimson ring-crimson/25 hover:ring-crimson/50',
      )}
    >
      <input
        type="radio"
        name={props.name}
        checked={props.checked}
        onChange={props.onChange}
        className="sr-only"
      />
      {props.label}
    </label>
  )
}

function ComputerGame({
  settings,
  onPlayAgain,
  onChange,
}: {
  settings: Settings
  onPlayAgain: () => void
  onChange: () => void
}) {
  const { t } = useTranslation()
  const you = useOutletContext<Profile>()
  const [board, setBoard] = useState<Board>(EMPTY_BOARD)
  const yourMark: Mark = settings.computerStarts ? 'o' : 'x'
  const result = outcome(board)
  const computersTurn = result.state === 'playing' && nextMark(board) !== yourMark

  // The computer moves on its turn, after a moment, and never once the game is over.
  useEffect(() => {
    if (!computersTurn) return
    const timer = setTimeout(
      () => {
        setBoard((current) => {
          const square = chooseMove(current, settings.difficulty)
          return square === null ? current : play(current, square)
        })
      },
      prefersLessMotion() ? 150 : THINKING_MS,
    )
    return () => clearTimeout(timer)
  }, [computersTurn, settings.difficulty])

  let status: string
  if (result.state === 'won') {
    status =
      result.winner === yourMark ? t('ticTacToe.result.won') : t('ticTacToe.result.lostToComputer')
  } else if (result.state === 'draw') {
    status = t('ticTacToe.result.draw')
  } else {
    status = computersTurn ? t('ticTacToe.computerThinking') : t('ticTacToe.yourTurn')
  }

  return (
    <div className="grid gap-5">
      <div className="grid grid-cols-2 gap-3">
        <TurnSeat
          player={you}
          label={t('ticTacToe.you')}
          status={t('ticTacToe.playsWith', { mark: t(`ticTacToe.marks.${yourMark}`) })}
          isTheirTurn={result.state === 'playing' && !computersTurn}
        />
        <TurnSeat
          player={null}
          label={t('ticTacToe.computer')}
          status={t('ticTacToe.playsWith', { mark: t(`ticTacToe.marks.${other(yourMark)}`) })}
          isTheirTurn={computersTurn}
        />
      </div>

      <p role="status" className="text-center font-display text-xl font-bold text-white">
        {status}
      </p>

      <TicTacToeBoard
        board={board}
        canPlay={result.state === 'playing' && !computersTurn}
        winningLine={result.state === 'won' ? result.line : null}
        onPlay={(square) => setBoard((current) => play(current, square))}
        // A game only starts when the player presses Start or Play again.
        takeFocus
      />

      {result.state !== 'playing' && (
        <TicTacToeResult
          kind={result.state === 'draw' ? 'draw' : result.winner === yourMark ? 'won' : 'lost'}
          title={status}
          text={
            result.state === 'draw'
              ? t('ticTacToe.result.drawText')
              : result.winner === yourMark
                ? t('ticTacToe.result.wonText')
                : t('ticTacToe.result.lostText')
          }
        >
          <Button onClick={onPlayAgain}>{t('ticTacToe.computerGame.playAgain')}</Button>
          <Button variant="secondary" onClick={onChange}>
            {t('ticTacToe.computerGame.change')}
          </Button>
        </TicTacToeResult>
      )}

      <ButtonLink to={paths.play} variant="secondary" className="justify-self-center">
        {t('ticTacToe.computerGame.leave')}
      </ButtonLink>
    </div>
  )
}
