import { cn } from '@/lib/cn'

interface QuizProgressProps {
  total: number
  /** Which questions the player has answered, by number. */
  answered: Set<number>
  /** The one on screen, if any. */
  current?: number
}

/** One segment per question: filled once answered, outlined for the one on screen. */
export function QuizProgress({ total, answered, current }: QuizProgressProps) {
  return (
    <ol aria-hidden className="flex gap-1.5">
      {Array.from({ length: total }, (_, index) => {
        const number = index + 1
        return (
          <li
            key={number}
            className={cn(
              'h-1.5 flex-1 rounded-full transition-colors duration-300',
              answered.has(number)
                ? 'bg-crimson'
                : number === current
                  ? 'bg-blush'
                  : 'bg-ivory-edge',
            )}
          />
        )
      })}
    </ol>
  )
}
