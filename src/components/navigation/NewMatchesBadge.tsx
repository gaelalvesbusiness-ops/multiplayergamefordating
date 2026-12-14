import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'

interface NewMatchesBadgeProps {
  /** New matches. */
  count: number
  /** Requests waiting for an answer, and conversations with unread messages. */
  updates?: number
  className?: string
}

/**
 * A count of what's new in Matches, beside its link. Screen readers hear it with the link's name.
 */
export function NewMatchesBadge({ count, updates = 0, className }: NewMatchesBadgeProps) {
  const { t } = useTranslation()
  const total = count + updates
  if (total === 0) return null

  return (
    <span
      className={cn(
        'grid h-5 min-w-5 place-items-center rounded-full bg-champagne px-1 text-xs leading-none font-extrabold text-velvet-950 shadow-glow motion-safe:animate-pop',
        className,
      )}
    >
      <span aria-hidden>{total > 9 ? '9+' : total}</span>
      <span className="sr-only">
        {updates === 0 ? t('nav.newMatches', { count }) : t('nav.matchesUpdates', { count: total })}
      </span>
    </span>
  )
}
