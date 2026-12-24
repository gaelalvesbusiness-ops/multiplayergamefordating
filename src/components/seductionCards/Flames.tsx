import { Flame } from 'lucide-react'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'

/** A level, as one to three flames, lit in gold; the rest faint. Says the number to screen readers. */
export function Flames({
  level,
  className,
  size = 'size-4',
  lit = 'fill-champagne/90 text-champagne',
}: {
  level: number
  className?: string
  /** The size of each flame. */
  size?: string
  /** The colour of a lit flame: gold on dark surfaces, ruby on ivory. */
  lit?: string
}) {
  const { t } = useTranslation()

  return (
    <span className={cn('inline-flex items-center gap-0.5', className)}>
      {[1, 2, 3].map((flame) => (
        <Flame
          key={flame}
          aria-hidden
          className={cn(size, 'shrink-0', flame <= level ? lit : 'text-current opacity-25')}
        />
      ))}
      <span className="sr-only">{t('seductionCards.flames', { count: level })}</span>
    </span>
  )
}
