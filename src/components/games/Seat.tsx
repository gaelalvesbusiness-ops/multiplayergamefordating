import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface SeatProps {
  /** Whether the player is there. Undefined if there's no way to tell. */
  isHere?: boolean
  status: string
  /** The player's card. */
  children: ReactNode
}

/** A player's place in a room. */
export function Seat({ isHere, status, children }: SeatProps) {
  return (
    <div className="grid content-start gap-3">
      <div className={cn('transition duration-500', isHere === false && 'opacity-60 grayscale-50')}>
        {children}
      </div>
      <p className="flex items-center justify-center gap-2 font-semibold text-white">
        <span aria-hidden className="relative flex size-3 shrink-0">
          <span
            className={cn(
              'relative size-3 rounded-full border-2',
              isHere
                ? 'border-online bg-online shadow-[0_0_0_3px_rgb(52_211_153/0.2)]'
                : 'border-velvet-200',
            )}
          />
        </span>
        {status}
      </p>
    </div>
  )
}
