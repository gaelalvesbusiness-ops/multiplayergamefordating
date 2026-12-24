import { useTranslation } from '@/hooks/useTranslation'

/** Explains Cartas da Sedução. Use it inside a Card. */
export function SeductionHowToPlay() {
  const { t } = useTranslation()

  return (
    <div>
      <h2 className="font-display text-xl font-semibold">{t('seductionCards.howToPlay.title')}</h2>
      <p className="mt-1">{t('seductionCards.howToPlay.rules')}</p>
      <p className="mt-2">{t('seductionCards.howToPlay.specials')}</p>
      <p className="mt-2 text-ink-muted">{t('seductionCards.howToPlay.noPressure')}</p>
    </div>
  )
}
