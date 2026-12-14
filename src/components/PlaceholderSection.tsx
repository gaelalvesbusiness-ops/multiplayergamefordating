import { Sparkles } from 'lucide-react'
import { useId } from 'react'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'

interface PlaceholderSectionProps {
  title: string
  description: string
}

/** Marks out where a future feature goes, with shimmering outlines of what's to come. */
export function PlaceholderSection({ title, description }: PlaceholderSectionProps) {
  const headingId = useId()
  const { t } = useTranslation()

  return (
    <section aria-labelledby={headingId}>
      <div className="flex items-center justify-between gap-4">
        <h2 id={headingId} className="font-display text-2xl font-bold text-white">
          {title}
        </h2>
        <p className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-flame/15 px-3 py-1 text-sm font-semibold text-blush ring-1 ring-flame/30">
          <Sparkles aria-hidden className="size-3.5" />
          {t('home.placeholder.comingSoon')}
        </p>
      </div>
      <p className="mt-1 text-velvet-200">{description}</p>
      <RowSpots />
    </section>
  )
}

const shimmer =
  'bg-linear-to-r from-white/8 via-white/20 to-white/8 bg-size-[200%_100%] motion-safe:animate-shimmer'

function RowSpots() {
  return (
    <div aria-hidden className="mt-4 grid gap-3">
      {[0, 1, 2].map((row) => (
        <div
          key={row}
          className="flex h-18 items-center gap-4 rounded-card border-2 border-dashed border-white/15 bg-white/3 px-4"
        >
          <div className={cn('size-10 rounded-full', shimmer)} />
          <div className="grid flex-1 gap-2">
            <div className={cn('h-3 w-2/5 rounded-full', shimmer)} />
            <div className={cn('h-3 w-3/5 rounded-full opacity-60', shimmer)} />
          </div>
        </div>
      ))}
    </div>
  )
}
