import { categoryContent } from '@/content/quiz/categories'
import type { QuizCategory } from '@/content/quiz/types'
import { useTranslation } from '@/hooks/useTranslation'
import { CategoryMedallion } from './CategoryMedallion'

/** The category's name beside its medallion, above a question. */
export function CategoryHeading({ category }: { category: QuizCategory | null }) {
  const { language } = useTranslation()
  return (
    <p className="flex min-w-0 items-center gap-2.5 text-sm font-bold tracking-wide text-crimson uppercase">
      <CategoryMedallion category={category} size="sm" />
      <span className="min-w-0">{categoryContent(category).name[language]}</span>
    </p>
  )
}
