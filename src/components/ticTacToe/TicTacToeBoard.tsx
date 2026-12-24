import { Circle, X } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { SQUARES, type Board, type Line, type Mark } from '@/lib/ticTacToe'

interface TicTacToeBoardProps {
  board: Board
  /** Whether the player may play an empty square now. */
  canPlay: boolean
  winningLine: Line | null
  onPlay: (square: number) => void
  /** A square just played, still being sent: drawn faintly. */
  pending?: { square: number; mark: Mark } | null
  /**
   * Set when the board appears because of something the player did, such as starting a game or
   * a rematch: if the button they pressed has gone, focus moves to the board, not the page's top.
   */
  takeFocus?: boolean
}

/**
 * The 3 × 3 board. Each square is a button, and the arrow keys move between them, so the board is
 * a single stop for the Tab key. A screen reader hears each square's row, column and mark. Squares
 * that can't be played stay focusable, so the board can be read square by square.
 */
export function TicTacToeBoard({
  board,
  canPlay,
  winningLine,
  onPlay,
  pending = null,
  takeFocus = false,
}: TicTacToeBoardProps) {
  const { t } = useTranslation()
  const [focused, setFocused] = useState(4)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])

  // Only when focus was lost, so it's never taken from somewhere the player put it.
  useEffect(() => {
    if (!takeFocus) return
    if (document.activeElement && document.activeElement !== document.body) return
    buttons.current[4]?.focus()
  }, [takeFocus])

  function move(event: KeyboardEvent, square: number) {
    const row = Math.floor(square / 3)
    const column = square % 3
    const next = {
      ArrowLeft: row * 3 + ((column + 2) % 3),
      ArrowRight: row * 3 + ((column + 1) % 3),
      ArrowUp: ((row + 2) % 3) * 3 + column,
      ArrowDown: ((row + 1) % 3) * 3 + column,
      Home: 0,
      End: 8,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    setFocused(next)
    buttons.current[next]?.focus()
  }

  return (
    <div
      role="group"
      aria-label={t('ticTacToe.board')}
      className="mx-auto grid aspect-square w-full max-w-[min(100%,26rem)] grid-cols-3 gap-2 rounded-card bg-white/10 p-2 shadow-glow ring-1 ring-white/20 backdrop-blur-md sm:gap-3 sm:p-3"
    >
      {SQUARES.map((square) => {
        const placed = board[square] ?? null
        const shown = placed ?? (pending?.square === square ? pending.mark : null)
        const isWinning = winningLine?.includes(square) ?? false
        const playable = canPlay && placed === null && !pending
        const state = shown ? t(`ticTacToe.marks.${shown}`) : t('ticTacToe.empty')

        return (
          <button
            key={square}
            ref={(element) => {
              buttons.current[square] = element
            }}
            type="button"
            tabIndex={square === focused ? 0 : -1}
            aria-label={t('ticTacToe.square', {
              row: Math.floor(square / 3) + 1,
              column: (square % 3) + 1,
              state,
            })}
            aria-disabled={!playable}
            onFocus={() => setFocused(square)}
            onKeyDown={(event) => move(event, square)}
            onClick={() => {
              if (playable) onPlay(square)
            }}
            className={cn(
              'grid min-h-11 place-items-center rounded-control shadow-card ring-1 transition duration-200 outline-none focus-visible:ring-4 focus-visible:ring-champagne',
              isWinning
                ? 'passion-gradient text-white shadow-glow-lg ring-champagne/70 motion-safe:animate-pop'
                : 'bg-ivory text-ink ring-white/40',
              playable && 'cursor-pointer hover:-translate-y-0.5 hover:bg-ivory-tint',
              !playable && !isWinning && 'cursor-default',
            )}
          >
            {shown === 'x' && (
              <X
                aria-hidden
                strokeWidth={3}
                className={cn(
                  'size-3/5 motion-safe:animate-pop',
                  isWinning ? 'text-white' : 'text-crimson',
                  !placed && 'opacity-50',
                )}
              />
            )}
            {shown === 'o' && (
              <Circle
                aria-hidden
                strokeWidth={3}
                className={cn(
                  'size-1/2 motion-safe:animate-pop',
                  isWinning ? 'text-white' : 'text-wine',
                  !placed && 'opacity-50',
                )}
              />
            )}
          </button>
        )
      })}
    </div>
  )
}
