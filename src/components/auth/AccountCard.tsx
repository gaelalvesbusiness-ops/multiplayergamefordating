import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useAuth } from '@/hooks/useAuth'
import { logOut } from '@/services/auth'
import { DeleteAccount } from './DeleteAccount'
import { formatDate } from '@/lib/dates'
import { useTranslation } from '@/hooks/useTranslation'

/** The account behind the profile, with ways to log out or delete it. Nobody else can see these details. */
export function AccountCard() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)

  if (!user) return null

  return (
    <Card>
      <h2 className="font-display text-xl leading-tight font-semibold">
        {t('profile.account.title')}
      </h2>
      <p className="mt-1 text-ink-muted">{t('profile.account.description')}</p>
      <dl className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="min-w-0">
          <dt className="text-sm text-ink-muted">{t('profile.account.email')}</dt>
          <dd className="font-semibold wrap-anywhere">{user.email}</dd>
        </div>
        <div>
          <dt className="text-sm text-ink-muted">{t('profile.account.memberSince')}</dt>
          <dd className="font-semibold">{formatDate(user.created_at)}</dd>
        </div>
      </dl>
      <Button
        variant="secondary"
        size="sm"
        className="mt-5"
        loading={loggingOut}
        onClick={() => {
          setLoggingOut(true)
          // Once logged out, RequireLogin moves the player to the login screen.
          void logOut().finally(() => setLoggingOut(false))
        }}
      >
        {t('profile.account.logOut')}
      </Button>
      {user.email && (
        <div className="mt-4 grid">
          <DeleteAccount email={user.email} />
        </div>
      )}
    </Card>
  )
}
