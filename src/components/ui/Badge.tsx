import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type BadgeTone = 'waiting' | 'good' | 'bad' | 'neutral'

interface BadgeProps {
  tone: BadgeTone
  icon: LucideIcon
  children: ReactNode
}

const tones: Record<BadgeTone, string> = {
  waiting: 'passion-gradient text-white shadow-glow',
  good: 'bg-club/10 text-club',
  bad: 'bg-heart/10 text-heart',
  neutral: 'bg-ivory-tint text-ink-muted ring-1 ring-ivory-edge',
}

/** A short status, such as "Pending". Use it inside a Card. */
export function Badge({ tone, icon: Icon, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full py-1 pr-3 pl-2 text-sm font-semibold',
        tones[tone],
      )}
    >
      <Icon aria-hidden className="size-4 shrink-0" />
      {children}
    </span>
  )
}
