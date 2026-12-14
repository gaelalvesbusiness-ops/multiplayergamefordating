import { Handshake, Trophy, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { Card } from '@/components/ui/Card'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { heartsRise } from '@/lib/effects'

export type ResultKind = 'won' | 'lost' | 'draw' | 'ended'

const icons: Record<ResultKind, LucideIcon> = {
  won: Trophy,
  lost: Trophy,
  draw: Handshake,
  ended: Handshake,
}

interface TicTacToeResultProps {
  kind: ResultKind
  title: string
  text: string
  /** Play again, leave and the like. */
  children: ReactNode
}

/** The end of a game: a win, a loss or a draw. Takes focus, so a screen reader hears it. */
export function TicTacToeResult({ kind, title, text, children }: TicTacToeResultProps) {
  const { t } = useTranslation()
  const ref = useRef<HTMLDivElement>(null)
  const Icon = icons[kind]

  useEffect(() => {
    ref.current?.focus()
    // A win ends on a happy note. Nothing moves for players who'd rather it didn't.
    if (kind === 'won') heartsRise()
  }, [kind])

  return (
    <Card className="grid gap-4 text-center motion-safe:animate-rise">
      <div ref={ref} tabIndex={-1} className="grid justify-items-center gap-2 outline-none">
        <span
          className={cn(
            'grid size-14 place-items-center rounded-full motion-safe:animate-pop',
            kind === 'won' ? 'passion-gradient text-white shadow-glow' : 'bg-ivory-tint text-wine',
          )}
        >
          <Icon aria-hidden className="size-7" />
        </span>
        <h2 className="font-display text-3xl font-extrabold">{title}</h2>
        <p className="text-ink-muted">{text}</p>
        {kind !== 'ended' && kind !== 'draw' && (
          <p className="sr-only">{t('ticTacToe.result.winningLine')}</p>
        )}
      </div>
      <div className="grid gap-3 sm:flex sm:flex-wrap sm:justify-center">{children}</div>
    </Card>
  )
}
