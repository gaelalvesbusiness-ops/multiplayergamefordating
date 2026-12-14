import { MailCheck } from 'lucide-react'
import { useState } from 'react'
import { AuthPanel } from '@/components/auth/AuthPanel'
import { SuccessPanel } from '@/components/auth/SuccessPanel'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/TextField'
import { TextLink } from '@/components/ui/TextLink'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useForm } from '@/hooks/useForm'
import { useTranslation } from '@/hooks/useTranslation'
import { rich } from '@/i18n/rich'
import { checkEmail } from '@/lib/validation'
import { paths } from '@/routes/paths'
import { sendPasswordReset } from '@/services/auth'

export function ForgotPasswordPage() {
  const { t } = useTranslation()
  const [sentTo, setSentTo] = useState<string | null>(null)
  useDocumentTitle(sentTo ? t('auth.checkEmail') : t('auth.forgotPassword.documentTitle'))

  const form = useForm({
    initialValues: { email: '' },
    validate: ({ email }) => ({ email: checkEmail(email) }),
    onSubmit: async (values) => {
      const email = values.email.trim()
      const failure = await sendPasswordReset(email)
      if (!failure) setSentTo(email)
      return failure?.message ?? null
    },
  })

  const footer = <TextLink to={paths.login}>{t('auth.forgotPassword.backToLogin')}</TextLink>

  if (sentTo) {
    return (
      <AuthPanel
        title={t('auth.checkEmail')}
        description={t('auth.forgotPassword.sentDescription')}
        footer={footer}
      >
        <SuccessPanel icon={MailCheck}>
          {/* Doesn't say whether the account exists, so it can't be used to find out. */}
          <p>
            {rich(t('auth.forgotPassword.sent', { email: sentTo }), {
              email: (text) => <strong className="break-words">{text}</strong>,
            })}
          </p>
        </SuccessPanel>
      </AuthPanel>
    )
  }

  return (
    <AuthPanel
      title={t('auth.forgotPassword.title')}
      description={t('auth.forgotPassword.description')}
      footer={footer}
    >
      <form {...form.formProps} className="grid gap-5">
        {form.formError && <Alert>{form.formError}</Alert>}
        <TextField
          label={t('auth.email')}
          type="email"
          autoComplete="username"
          {...form.textField('email')}
        />
        <Button type="submit" fullWidth loading={form.submitting}>
          {form.submitting ? t('auth.forgotPassword.submitting') : t('auth.forgotPassword.submit')}
        </Button>
      </form>
    </AuthPanel>
  )
}
