import { Circle, CircleCheck } from 'lucide-react'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { passwordRules } from '@/lib/validation'

/** Checklist that fills in as the player types a new password. */
export function PasswordRules({ password }: { password: string }) {
  const { t } = useTranslation()

  return (
    <ul
      aria-label={t('validation.passwordRulesLabel')}
      className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2"
    >
      {passwordRules.map(({ label, test }) => {
        const met = test(password)
        const Icon = met ? CircleCheck : Circle

        return (
          <li
            key={label}
            className={cn(
              'flex items-center gap-2',
              met ? 'font-semibold text-club' : 'text-ink-muted',
            )}
          >
            <Icon aria-hidden className="size-4 shrink-0" />
            {t(label)}
            <span className="sr-only">
              {t(met ? 'validation.ruleMet' : 'validation.ruleUnmet')}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
