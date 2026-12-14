import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { useCountdown } from '@/hooks/useCountdown'
import { useTranslation } from '@/hooks/useTranslation'
import { resendConfirmation } from '@/services/auth'

/** Supabase emails each player once a minute at most. */
const WAIT_BETWEEN_EMAILS = 60

interface ResendConfirmationProps {
  email: string
  /** Whether we emailed them a moment ago, so they have to wait before asking again. */
  justSent?: boolean
}

/** Sends another email confirmation link. */
export function ResendConfirmation({ email, justSent = false }: ResendConfirmationProps) {
  const { t } = useTranslation()
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [problem, setProblem] = useState<string | null>(null)
  const { secondsLeft, start } = useCountdown(justSent ? WAIT_BETWEEN_EMAILS : 0)
  const waiting = secondsLeft > 0

  async function send() {
    if (waiting) return
    setState('sending')
    setProblem(null)
    const failure = await resendConfirmation(email)
    setState(failure ? 'idle' : 'sent')
    setProblem(failure?.message ?? null)
    start(failure ? (failure.wait ?? 0) : WAIT_BETWEEN_EMAILS)
  }

  return (
    <div className="grid justify-items-start gap-3">
      {state === 'sent' && <p role="status">{t('auth.resendConfirmation.sent')}</p>}
      {/* Not `disabled`, which would take focus away from players who use a keyboard. */}
      <Button
        variant="secondary"
        size="sm"
        loading={state === 'sending'}
        aria-disabled={waiting}
        className="aria-disabled:pointer-events-none aria-disabled:opacity-50 aria-disabled:grayscale"
        onClick={() => void send()}
      >
        {t('auth.resendConfirmation.send')}
      </Button>
      {waiting && (
        <p className="text-sm">{t('auth.resendConfirmation.wait', { count: secondsLeft })}</p>
      )}
      {problem && (
        <p role="alert" className="text-sm font-semibold text-heart">
          {problem}
        </p>
      )}
    </div>
  )
}
