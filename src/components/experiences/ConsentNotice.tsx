import { useId } from 'react'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'

const POINTS = ['only', 'both', 'leave', 'report'] as const

interface ConsentNoticeProps {
  username: string
  agreed: boolean
  onAgreedChange: (agreed: boolean) => void
  /** Shown when the player tried to go ahead without ticking the box. */
  missing: boolean
  className?: string
}

/**
 * What a player agrees to for one experience, and the box they tick to agree. Ticking it isn't
 * agreeing yet: the button that sends the invitation, or accepts one, is. Nothing is ticked for
 * them.
 */
export function ConsentNotice({
  username,
  agreed,
  onAgreedChange,
  missing,
  className,
}: ConsentNoticeProps) {
  const { t } = useTranslation()
  const id = useId()

  return (
    <div className={cn('grid gap-3', className)}>
      <h4 id={`${id}-title`} className="font-semibold">
        {t('area.option.consentTitle')}
      </h4>
      <ul aria-labelledby={`${id}-title`} className="grid gap-1.5 text-sm text-ink-muted">
        {POINTS.map((point) => (
          <li key={point} className="flex gap-2">
            <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-crimson" />
            <span>{t(`area.option.consent.${point}`, { username })}</span>
          </li>
        ))}
      </ul>
      <div>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-ink">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(event) => onAgreedChange(event.target.checked)}
            aria-invalid={missing ? true : undefined}
            aria-describedby={missing ? `${id}-missing` : undefined}
            className="size-6 shrink-0 cursor-pointer accent-crimson"
          />
          <span className="font-semibold wrap-anywhere">
            {t('area.option.agree', { username })}
          </span>
        </label>
        {missing && (
          <p id={`${id}-missing`} className="mt-1 text-sm font-semibold text-heart">
            {t('area.option.agreeNeeded')}
          </p>
        )}
      </div>
    </div>
  )
}
