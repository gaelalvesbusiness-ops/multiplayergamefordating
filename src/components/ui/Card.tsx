import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

/** Bright white surface for content that sits on the ruby background. */
export function Card({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-surface="ivory"
      className={cn(
        'rounded-card bg-ivory p-5 text-ink shadow-card ring-1 ring-white/70 sm:p-6',
        className,
      )}
      {...props}
    />
  )
}
