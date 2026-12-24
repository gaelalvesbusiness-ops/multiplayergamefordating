import { Camera, Check } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from '@/hooks/useTranslation'
import type { PhotoConsent } from '@/services/photos'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Checkbox } from '../ui/Checkbox'

const POINTS = [
  'once',
  'kept',
  'unopened',
  'reports',
  'screenshots',
  'ordinary',
  'withdraw',
] as const

/**
 * View-once photos in a game: what they are, and each player's agreement for this game. Once
 * both have agreed, and both are verified adults, photos can be sent. Either can withdraw at any
 * time. Verdade ou Desafio and Cartas da Sedução each say how to agree (`change`).
 */
export function ConsentCard({
  consent,
  username,
  intro,
  onText,
  ageCheckText,
  change,
}: {
  consent: PhotoConsent
  username: string
  /** Under the title: where photos come up in this game. */
  intro: string
  /** Once both have agreed: where photos are on. */
  onText: string
  /** For a player without an age check: photos stay off. */
  ageCheckText: string
  /** Agrees or withdraws. Returns what went wrong, or null. */
  change: (agree: boolean) => Promise<string | null>
}) {
  const { t } = useTranslation()
  const [read, setRead] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  async function decide(agree: boolean) {
    setBusy(true)
    setProblem(null)
    const failed = await change(agree)
    if (failed) setProblem(failed)
    else setRead(false)
    setBusy(false)
  }

  const both = consent.meAgreed && consent.partnerAgreed
  return (
    <Card className="grid gap-4 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-wine text-champagne ring-1 ring-champagne/40"
        >
          <Camera className="size-5" />
        </span>
        <div className="grid min-w-0 gap-1">
          <h2 className="font-display text-xl font-semibold">{t('photos.consent.title')}</h2>
          <p className="text-ink-muted">{intro}</p>
        </div>
      </div>

      {!consent.meAgreed && (
        <ul className="grid list-disc gap-1.5 pl-5 text-[0.9375rem] marker:text-crimson">
          {POINTS.map((point) => (
            <li key={point}>{t(`photos.consent.points.${point}`)}</li>
          ))}
        </ul>
      )}

      <div role="status" className="grid gap-1 text-sm font-semibold">
        {both ? (
          <p className="flex items-center gap-1.5 text-club">
            <Check aria-hidden className="size-4" />
            {onText}
          </p>
        ) : (
          <>
            {consent.meAgreed && <p className="text-ink">{t('photos.consent.youAgreed')}</p>}
            {consent.partnerAgreed ? (
              <p className="text-crimson">{t('photos.consent.partnerAgreed', { username })}</p>
            ) : (
              consent.meAgreed && (
                <p className="text-crimson">{t('photos.consent.waitingPartner', { username })}</p>
              )
            )}
          </>
        )}
      </div>

      {problem && <Alert>{problem}</Alert>}

      {consent.meAgreed ? (
        <div>
          <Button variant="secondary" size="sm" loading={busy} onClick={() => void decide(false)}>
            {t('photos.consent.withdraw')}
          </Button>
        </div>
      ) : consent.ageChecked ? (
        <div className="grid gap-3">
          <Checkbox
            label={t('photos.consent.checkbox')}
            checked={read}
            onChange={(event) => setRead(event.target.checked)}
          />
          <div>
            <Button size="sm" loading={busy} disabled={!read} onClick={() => void decide(true)}>
              <Camera aria-hidden className="size-4.5" />
              {t('photos.consent.agree')}
            </Button>
          </div>
        </div>
      ) : (
        <p className="text-sm text-ink-muted">{ageCheckText}</p>
      )}
    </Card>
  )
}
