import { useTranslation } from '@/hooks/useTranslation'

/** Explains the game. Use it inside a Card. */
export function HowToPlay() {
  const { t } = useTranslation()

  return (
    <div>
      <h2 className="font-display text-xl font-semibold">{t('cardGame.howToPlay.title')}</h2>
      <p className="mt-1">{t('cardGame.howToPlay.rules')}</p>
      <p className="mt-2 text-ink-muted">{t('cardGame.howToPlay.noPressure')}</p>
    </div>
  )
}
