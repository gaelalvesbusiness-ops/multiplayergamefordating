import { HeartHandshake } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { Card } from '../ui/Card'

/** Modo Casal's mark: two hands holding, in gold on wine. */
export function CoupleMedallion({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center rounded-full bg-wine text-champagne ring-1 ring-champagne/40',
        size === 'sm' && 'size-10',
        size === 'md' && 'size-14',
        size === 'lg' && 'size-16 shadow-glow',
      )}
    >
      <HeartHandshake className={size === 'sm' ? 'size-5' : size === 'md' ? 'size-7' : 'size-8'} />
    </span>
  )
}

/** Modo Casal is switched off, or the player can't use it now. */
export function CoupleUnavailable() {
  const { t } = useTranslation()
  return (
    <Card className="grid max-w-xl justify-items-start gap-4">
      <CoupleMedallion />
      <div>
        <h2 className="font-display text-2xl font-semibold">{t('couples.unavailable.title')}</h2>
        <p className="mt-1 text-ink-muted">{t('couples.unavailable.text')}</p>
      </div>
    </Card>
  )
}

/** A section of the dashboard, on the dark background: its heading, then what's in it. */
export function CoupleSection({
  id,
  title,
  description,
  children,
  className,
}: {
  id: string
  title: string
  description?: string
  children: ReactNode
  className?: string
}) {
  return (
    <section aria-labelledby={id} className={cn('grid content-start gap-4', className)}>
      <div>
        <h2 id={id} className="font-display text-2xl font-semibold text-white">
          {title}
        </h2>
        {description && <p className="mt-1 text-velvet-200">{description}</p>}
      </div>
      {children}
    </section>
  )
}
