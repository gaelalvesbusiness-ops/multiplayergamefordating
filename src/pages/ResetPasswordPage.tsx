import { CircleCheck } from 'lucide-react'
import { useState } from 'react'
import { Navigate } from 'react-router'
import { AuthPanel } from '@/components/auth/AuthPanel'
import { PasswordRules } from '@/components/auth/PasswordRules'
import { SuccessPanel } from '@/components/auth/SuccessPanel'
import { LoadingScreen } from '@/components/LoadingScreen'
import { Alert } from '@/components/ui/Alert'
import { Button, ButtonLink } from '@/components/ui/Button'
import { PasswordField } from '@/components/ui/PasswordField'
import { useAuth } from '@/hooks/useAuth'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useForm } from '@/hooks/useForm'
import { useTranslation } from '@/hooks/useTranslation'
import { checkNewPassword, checkPasswordsMatch } from '@/lib/validation'
import { paths } from '@/routes/paths'
import { changePassword, logOut } from '@/services/auth'

/** Where password reset links lead. The form only opens for someone who followed a working link. */
export function ResetPasswordPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('auth.resetPassword.documentTitle'))
  const { status, finishRecovery } = useAuth()
  const [outcome, setOutcome] = useState<'changed' | 'cancelled' | null>(null)

  if (outcome === 'changed') return <PasswordChanged />
  if (outcome === 'cancelled' && status === 'loggedOut') {
    return <Navigate to={paths.login} replace />
  }
  if (status === 'loading') return <LoadingScreen />
  if (status !== 'recovering') return <LinkFailed />

  return (
    <NewPasswordForm
      onChanged={() => {
        setOutcome('changed')
        finishRecovery()
      }}
      onCancel={() => {
        setOutcome('cancelled')
        void logOut()
      }}
    />
  )
}

interface NewPasswordFormProps {
  onChanged: () => void
  onCancel: () => void
}

function NewPasswordForm({ onChanged, onCancel }: NewPasswordFormProps) {
  const { t } = useTranslation()

  const form = useForm({
    initialValues: { password: '', confirmation: '' },
    validate: ({ password, confirmation }) => ({
      password: checkNewPassword(password),
      confirmation: checkPasswordsMatch(password, confirmation),
    }),
    onSubmit: async ({ password }) => {
      const failure = await changePassword(password)
      if (!failure) onChanged()
      return failure?.message ?? null
    },
  })

  return (
    <AuthPanel
      title={t('auth.resetPassword.title')}
      description={t('auth.resetPassword.description')}
    >
      <form {...form.formProps} className="grid gap-5">
        {form.formError && <Alert>{form.formError}</Alert>}
        <div className="grid gap-3">
          <PasswordField
            label={t('auth.resetPassword.newPassword')}
            autoComplete="new-password"
            {...form.textField('password')}
          />
          <PasswordRules password={form.values.password} />
        </div>
        <PasswordField
          label={t('auth.resetPassword.confirmation')}
          autoComplete="new-password"
          {...form.textField('confirmation')}
        />
        <div className="grid gap-3">
          <Button type="submit" fullWidth loading={form.submitting}>
            {form.submitting ? t('common.saving') : t('auth.resetPassword.submit')}
          </Button>
          <Button variant="quiet" size="sm" fullWidth onClick={onCancel}>
            {t('auth.resetPassword.cancel')}
          </Button>
        </div>
      </form>
    </AuthPanel>
  )
}

function PasswordChanged() {
  const { t } = useTranslation()

  return (
    <AuthPanel
      title={t('auth.resetPassword.changed.title')}
      description={t('auth.resetPassword.changed.description')}
    >
      <SuccessPanel icon={CircleCheck}>
        <p>{t('auth.resetPassword.changed.body')}</p>
        <ButtonLink to={paths.play} fullWidth>
          {t('auth.resetPassword.changed.goToPlay')}
        </ButtonLink>
      </SuccessPanel>
    </AuthPanel>
  )
}

function LinkFailed() {
  const { t } = useTranslation()
  const { status } = useAuth()

  return (
    <AuthPanel
      title={t('auth.resetPassword.linkFailed.title')}
      description={t('auth.resetPassword.linkFailed.description')}
    >
      <div className="grid gap-5">
        <Alert>{t('auth.resetPassword.linkFailed.explanation')}</Alert>
        {status === 'loggedIn' && <p>{t('auth.resetPassword.linkFailed.otherAccount')}</p>}
        <ButtonLink to={paths.forgotPassword} fullWidth>
          {t('auth.resetPassword.linkFailed.requestNew')}
        </ButtonLink>
      </div>
    </AuthPanel>
  )
}
