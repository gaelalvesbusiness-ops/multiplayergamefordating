import { MailCheck } from 'lucide-react'
import { useState } from 'react'
import { useLocation } from 'react-router'
import { AuthPanel } from '@/components/auth/AuthPanel'
import { PasswordRules } from '@/components/auth/PasswordRules'
import { ResendConfirmation } from '@/components/auth/ResendConfirmation'
import { SuccessPanel } from '@/components/auth/SuccessPanel'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { PasswordField } from '@/components/ui/PasswordField'
import { TextField } from '@/components/ui/TextField'
import { TextLink } from '@/components/ui/TextLink'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useForm } from '@/hooks/useForm'
import { useTranslation } from '@/hooks/useTranslation'
import { rich } from '@/i18n/rich'
import { getReceivedInvitation } from '@/lib/invitationLink'
import {
  checkDateOfBirth,
  checkEmail,
  checkNewPassword,
  checkPasswordsMatch,
  MINIMUM_AGE,
} from '@/lib/validation'
import { paths } from '@/routes/paths'
import { register } from '@/services/auth'

export function RegisterPage() {
  const { t } = useTranslation()
  const [sentTo, setSentTo] = useState<string | null>(null)
  useDocumentTitle(sentTo ? t('auth.checkEmail') : t('auth.register.documentTitle'))

  return sentTo ? <ConfirmationSent email={sentTo} /> : <RegistrationForm onSent={setSentTo} />
}

function RegistrationForm({ onSent }: { onSent: (email: string) => void }) {
  const { t } = useTranslation()
  const location = useLocation()

  const form = useForm({
    initialValues: {
      email: '',
      password: '',
      confirmation: '',
      dateOfBirth: '',
      ageConfirmed: false,
    },
    validate: (values) => ({
      email: checkEmail(values.email),
      password: checkNewPassword(values.password),
      confirmation: checkPasswordsMatch(values.password, values.confirmation),
      dateOfBirth: checkDateOfBirth(values.dateOfBirth),
      ageConfirmed: values.ageConfirmed
        ? undefined
        : t('auth.register.ageNotConfirmed', { age: MINIMUM_AGE }),
    }),
    onSubmit: async ({ password, dateOfBirth, ageConfirmed, ...values }) => {
      const email = values.email.trim()
      const failure = await register({ email, password, dateOfBirth, ageConfirmed })
      if (!failure) onSent(email)
      return failure?.message ?? null
    },
  })

  return (
    <AuthPanel
      title={t('auth.register.title')}
      description={t('auth.register.description', { age: MINIMUM_AGE })}
      footer={rich(t('auth.haveAccount'), {
        link: (text) => (
          <TextLink to={paths.login} state={location.state as unknown}>
            {text}
          </TextLink>
        ),
      })}
    >
      <form {...form.formProps} className="grid gap-5">
        {form.formError && <Alert>{form.formError}</Alert>}

        <TextField
          label={t('auth.email')}
          type="email"
          autoComplete="email"
          {...form.textField('email')}
        />
        <div className="grid gap-3">
          <PasswordField
            label={t('auth.password')}
            autoComplete="new-password"
            {...form.textField('password')}
          />
          <PasswordRules password={form.values.password} />
        </div>
        <PasswordField
          label={t('auth.register.confirmation')}
          autoComplete="new-password"
          {...form.textField('confirmation')}
        />
        <TextField
          label={t('auth.register.dateOfBirth')}
          type="date"
          autoComplete="bday"
          hint={t('auth.register.dateOfBirthHint')}
          {...form.textField('dateOfBirth')}
        />
        <Checkbox
          label={t('auth.register.ageConfirmed', { age: MINIMUM_AGE })}
          {...form.checkbox('ageConfirmed')}
        />

        <Button type="submit" fullWidth loading={form.submitting}>
          {form.submitting ? t('auth.register.submitting') : t('auth.register.submit')}
        </Button>
      </form>
    </AuthPanel>
  )
}

/** Looks the same whether or not the email already has an account, so it can't be used to find out. */
function ConfirmationSent({ email }: { email: string }) {
  const { t } = useTranslation()

  return (
    <AuthPanel
      title={t('auth.checkEmail')}
      description={t('auth.confirmationSent.description')}
      footer={
        <>
          {rich(t('auth.haveAccount'), {
            link: (text) => <TextLink to={paths.login}>{text}</TextLink>,
          })}
          <TextLink to={paths.forgotPassword}>{t('auth.confirmationSent.resetPassword')}</TextLink>
        </>
      }
    >
      <SuccessPanel icon={MailCheck}>
        <p>
          {rich(t('auth.confirmationSent.openLink', { email }), {
            email: (text) => <strong className="break-words">{text}</strong>,
          })}
        </p>
        <p>{t('auth.confirmationSent.notFound')}</p>
        {getReceivedInvitation() && <p>{t('auth.confirmationSent.invitationWaiting')}</p>}
        <ResendConfirmation email={email} justSent />
      </SuccessPanel>
    </AuthPanel>
  )
}
