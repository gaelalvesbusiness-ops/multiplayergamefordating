import { useState } from 'react'
import { useLocation } from 'react-router'
import { AuthPanel } from '@/components/auth/AuthPanel'
import { ResendConfirmation } from '@/components/auth/ResendConfirmation'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { PasswordField } from '@/components/ui/PasswordField'
import { SuccessNotice } from '@/components/ui/SuccessNotice'
import { TextField } from '@/components/ui/TextField'
import { TextLink } from '@/components/ui/TextLink'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useForm } from '@/hooks/useForm'
import { useTranslation } from '@/hooks/useTranslation'
import { rich } from '@/i18n/rich'
import { didAuthLinkFail } from '@/lib/authLink'
import { checkEmail } from '@/lib/validation'
import { paths } from '@/routes/paths'
import { logIn } from '@/services/auth'

export function LoginPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('auth.login.title'))
  const location = useLocation()
  const [unconfirmedEmail, setUnconfirmedEmail] = useState<string | null>(null)
  const deleted = howAccountWasDeleted(location.state)

  const form = useForm({
    initialValues: { email: '', password: '' },
    validate: ({ email, password }) => ({
      email: checkEmail(email),
      password: password ? undefined : t('auth.passwordMissing'),
    }),
    onSubmit: async (values) => {
      const email = values.email.trim()
      const failure = await logIn(email, values.password)
      const unconfirmed = failure?.code === 'email_not_confirmed'
      setUnconfirmedEmail(unconfirmed ? email : null)
      return failure?.message ?? null
    },
  })

  return (
    <>
      {deleted === 'here' && (
        <div className="mx-auto mb-6 max-w-md">
          <SuccessNotice>{t('auth.login.accountDeleted')}</SuccessNotice>
        </div>
      )}
      {deleted === 'elsewhere' && (
        <div className="mx-auto mb-6 max-w-md">
          <Card>
            <Alert>{t('auth.login.accountGone')}</Alert>
          </Card>
        </div>
      )}
      <AuthPanel
        title={t('auth.login.title')}
        description={t('auth.login.description')}
        footer={rich(t('auth.login.newHere'), {
          link: (text) => (
            <TextLink to={paths.register} state={location.state as unknown}>
              {text}
            </TextLink>
          ),
        })}
      >
        <form {...form.formProps} className="grid gap-5">
          {/* Confirmation links bring people here, with the problem in the address if one failed. */}
          {didAuthLinkFail(location) && !form.formError && (
            <Alert>{t('auth.login.linkFailed')}</Alert>
          )}
          {form.formError && <Alert>{form.formError}</Alert>}
          {/* Not in the alert, or screen readers would read out its countdown. */}
          {form.formError && unconfirmedEmail && (
            <ResendConfirmation key={unconfirmedEmail} email={unconfirmedEmail} />
          )}

          <TextField
            label={t('auth.email')}
            type="email"
            autoComplete="username"
            {...form.textField('email')}
          />
          <div>
            <PasswordField
              label={t('auth.password')}
              autoComplete="current-password"
              {...form.textField('password')}
            />
            <TextLink to={paths.forgotPassword} className="mt-1 text-crimson">
              {t('auth.login.forgotPassword')}
            </TextLink>
          </div>

          <Button type="submit" fullWidth loading={form.submitting}>
            {form.submitting ? t('auth.login.submitting') : t('auth.login.submit')}
          </Button>
        </form>
      </AuthPanel>
    </>
  )
}

/**
 * Whether a player has just been brought here by deleting their account on this device ('here'),
 * or because it had been deleted while they were using it ('elsewhere').
 */
function howAccountWasDeleted(state: unknown): 'here' | 'elsewhere' | null {
  if (typeof state !== 'object' || state === null || !('accountDeleted' in state)) return null
  return state.accountDeleted === 'elsewhere' ? 'elsewhere' : 'here'
}
