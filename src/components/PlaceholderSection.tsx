import { Clock } from 'lucide-react'
import { useId } from 'react'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'

interface PlaceholderSectionProps {
  title: string
  description: string
}

/** Marks out where a future feature goes, with quiet outlines of what's to come. */
export function PlaceholderSection({ title, description }: PlaceholderSectionProps) {
  const headingId = useId()
  const { t } = useTranslation()

  return (
    <section aria-labelledby={headingId}>
      <div className="flex items-center justify-between gap-4">
        <h2 id={headingId} className="font-display text-2xl font-semibold text-white">
          {title}
        </h2>
        <p className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold text-champagne ring-1 ring-champagne/40">
          <Clock aria-hidden className="size-3.5" />
          {t('home.placeholder.comingSoon')}
        </p>
      </div>
      <p className="mt-1 text-velvet-200">{description}</p>
      <RowSpots />
    </section>
  )
}

const outline = 'bg-white/10'

function RowSpots() {
  return (
    <div aria-hidden className="mt-4 grid gap-3">
      {[0, 1, 2].map((row) => (
        <div
          key={row}
          className="flex h-18 items-center gap-4 rounded-card border border-dashed border-white/15 bg-white/3 px-4"
        >
          <div className={cn('size-10 rounded-full', outline)} />
          <div className="grid flex-1 gap-2">
            <div className={cn('h-3 w-2/5 rounded-full', outline)} />
            <div className={cn('h-3 w-3/5 rounded-full opacity-60', outline)} />
          </div>
        </div>
      ))}
    </div>
  )
}
