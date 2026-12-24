import type { QuizCategory } from '@/content/quiz/types'
import { cn } from '@/lib/cn'
import { CATEGORY_ICONS, MIX_ICON } from './categoryIcons'

/** A wine medallion with the category's sign, for a quiz's category or the mix (null). */
export function CategoryMedallion({
  category,
  size = 'md',
}: {
  category: QuizCategory | null
  size?: 'sm' | 'md'
}) {
  const Icon = category ? CATEGORY_ICONS[category] : MIX_ICON
  return (
    <span
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center rounded-full bg-wine text-champagne ring-1 ring-champagne/30',
        size === 'sm' ? 'size-9' : 'size-12',
      )}
    >
      <Icon className={size === 'sm' ? 'size-4.5' : 'size-6'} />
    </span>
  )
}
