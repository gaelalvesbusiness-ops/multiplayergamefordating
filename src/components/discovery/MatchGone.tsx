import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useTranslation } from '@/hooks/useTranslation'
import { paths } from '@/routes/paths'

/** A match that was removed, or blocked, or was never the player's: all look the same. */
export function MatchGone() {
  const { t } = useTranslation()
  return (
    <Card className="grid max-w-xl gap-4">
      <div>
        <h1 className="font-display text-2xl font-semibold">{t('matches.notFound.title')}</h1>
        <p className="mt-1 text-ink-muted">{t('matches.notFound.text')}</p>
      </div>
      <ButtonLink to={paths.matches} className="sm:justify-self-start">
        {t('matches.back')}
      </ButtonLink>
    </Card>
  )
}
