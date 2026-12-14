import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'

/** A count of new matches beside the Matches link. Screen readers hear it with the link's name. */
export function NewMatchesBadge({ count, className }: { count: number; className?: string }) {
  const { t } = useTranslation()
  if (count === 0) return null

  return (
    <span
      className={cn(
        'grid h-5 min-w-5 place-items-center rounded-full bg-champagne px-1 text-xs leading-none font-extrabold text-velvet-950 shadow-glow motion-safe:animate-pop',
        className,
      )}
    >
      <span aria-hidden>{count > 9 ? '9+' : count}</span>
      <span className="sr-only">{t('nav.newMatches', { count })}</span>
    </span>
  )
}
