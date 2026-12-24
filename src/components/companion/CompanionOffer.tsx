import { useState } from 'react'
import { Button, ButtonLink } from '@/components/ui/Button'
import { useFeatures } from '@/hooks/useFeatures'
import { useTranslation } from '@/hooks/useTranslation'
import { COMPANION_NAME } from '@/services/companion'
import { paths } from '@/routes/paths'
import { CompanionAvatar } from './CompanionAvatar'

/** Remembered for the rest of the visit: dismissing it once is enough. */
const DISMISSED = 'companion-offer-dismissed'

function wasDismissed(): boolean {
  try {
    return sessionStorage.getItem(DISMISSED) === '1'
  } catch {
    return false
  }
}

/**
 * Suggests the AI companion when there's nobody new to meet. It only suggests: nothing starts
 * until the player chooses to, it's always labelled as an AI, and it's kept apart from the
 * players, so it's never mistaken for one.
 */
export function CompanionOffer() {
  const { t } = useTranslation()
  const { features } = useFeatures()
  const [dismissed, setDismissed] = useState(wasDismissed)

  if (!features?.aiCompanion || dismissed) return null

  return (
    <aside
      aria-labelledby="companion-offer"
      className="grid gap-4 rounded-control bg-ivory-tint p-4 text-left ring-1 ring-ivory-edge motion-safe:animate-rise"
    >
      <div className="flex items-start gap-3">
        <CompanionAvatar />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-wine">
            {COMPANION_NAME} · {t('companion.aiLabel')}
          </p>
          <h3 id="companion-offer" className="font-display text-lg leading-tight font-semibold">
            {t('companion.offer.title')}
          </h3>
        </div>
      </div>
      <p className="text-ink-muted">{t('companion.offer.text')}</p>
      <div className="flex flex-wrap gap-3">
        <ButtonLink to={paths.companion} size="sm">
          {t('companion.offer.accept')}
        </ButtonLink>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            try {
              sessionStorage.setItem(DISMISSED, '1')
            } catch {
              // Private browsing may not keep it: it's dismissed until the screen opens again.
            }
            setDismissed(true)
          }}
        >
          {t('companion.offer.dismiss')}
        </Button>
      </div>
    </aside>
  )
}
