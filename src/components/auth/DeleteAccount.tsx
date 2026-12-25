import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { PasswordField } from '@/components/ui/PasswordField'
import { useFeatures } from '@/hooks/useFeatures'
import { useForm } from '@/hooks/useForm'
import { useTranslation } from '@/hooks/useTranslation'
import { paths } from '@/routes/paths'
import { deleteAccount } from '@/services/auth'

/** Deletes the player's account, once they've confirmed it with their password. */
export function DeleteAccount({ email }: { email: string }) {
  const { t } = useTranslation()
  const [asking, setAsking] = useState(false)
  const [hasAsked, setHasAsked] = useState(false)

  if (asking) {
    return (
      <DeleteAccountForm
        email={email}
        onKeep={() => {
          setAsking(false)
          setHasAsked(true)
        }}
      />
    )
  }

  return (
    <Button
      variant="quiet"
      size="sm"
      // The form replaces this button, so bring focus back with it.
      autoFocus={hasAsked}
      className="-ml-4 justify-self-start"
      onClick={() => setAsking(true)}
    >
      {t('auth.deleteAccount.delete')}
    </Button>
  )
}

function DeleteAccountForm({ email, onKeep }: { email: string; onKeep: () => void }) {
  const { t } = useTranslation()
  const { features } = useFeatures()
  const navigate = useNavigate()

  const form = useForm({
    initialValues: { password: '' },
    validate: ({ password }) => ({ password: password ? undefined : t('auth.passwordMissing') }),
    onSubmit: async ({ password }) => {
      const failure = await deleteAccount(email, password)
      if (failure?.code === 'invalid_credentials') {
        return { password: t('auth.deleteAccount.wrongPassword') }
      }
      if (failure) return failure.message

      void navigate(paths.login, { replace: true, state: { accountDeleted: true } })
      return null
    },
  })

  // Move here from the button, so screen readers read out what this will do.
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => headingRef.current?.focus(), [])

  return (
    <form {...form.formProps} className="grid gap-4 border-t-2 border-ivory-edge pt-5">
      <div>
        <h3
          ref={headingRef}
          tabIndex={-1}
          className="font-display text-lg leading-tight font-semibold outline-none"
        >
          {t('auth.deleteAccount.title')}
        </h3>
        <p className="mt-1">{t('auth.deleteAccount.warning')}</p>
        {/* The stores keep billing a subscription until it's cancelled there. */}
        {features?.shop && <p className="mt-2">{t('shop.notes.deletion')}</p>}
      </div>

      <PasswordField
        label={t('auth.deleteAccount.password')}
        autoComplete="current-password"
        hint={t('auth.deleteAccount.passwordHint')}
        {...form.textField('password')}
      />
      {form.formError && <Alert>{form.formError}</Alert>}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="sm" loading={form.submitting}>
          {form.submitting ? t('auth.deleteAccount.deleting') : t('auth.deleteAccount.delete')}
        </Button>
        <Button variant="secondary" size="sm" disabled={form.submitting} onClick={onKeep}>
          {t('auth.deleteAccount.keep')}
        </Button>
      </div>
    </form>
  )
}
