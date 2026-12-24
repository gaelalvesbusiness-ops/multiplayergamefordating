import { useTranslation } from '@/hooks/useTranslation'
import { Card } from '../ui/Card'
import { CategoryMedallion } from './CategoryMedallion'

/** Entre Nós is switched off, or the player can't use it now. */
export function QuizUnavailable() {
  const { t } = useTranslation()
  return (
    <Card className="grid max-w-xl justify-items-start gap-4">
      <CategoryMedallion category={null} />
      <div>
        <h2 className="font-display text-2xl font-semibold">{t('quiz.unavailable.title')}</h2>
        <p className="mt-1 text-ink-muted">{t('quiz.unavailable.text')}</p>
      </div>
    </Card>
  )
}
