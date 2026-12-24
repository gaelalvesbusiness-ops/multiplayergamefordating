import { useTranslation } from '@/hooks/useTranslation'
import { Card } from '../ui/Card'
import { TruthOrDareMedallion } from './TruthOrDareMedallion'

/** Verdade ou Desafio is switched off, or the player can't use it now. */
export function TruthOrDareUnavailable() {
  const { t } = useTranslation()
  return (
    <Card className="grid max-w-xl justify-items-start gap-4">
      <TruthOrDareMedallion />
      <div>
        <h2 className="font-display text-2xl font-semibold">
          {t('truthOrDare.unavailable.title')}
        </h2>
        <p className="mt-1 text-ink-muted">{t('truthOrDare.unavailable.text')}</p>
      </div>
    </Card>
  )
}
