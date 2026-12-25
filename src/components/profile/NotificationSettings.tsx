import { BellOff, BellRing, CircleCheck } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { LoadFailure } from '@/components/LoadFailure'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Checkbox } from '@/components/ui/Checkbox'
import { useFeatures } from '@/hooks/useFeatures'
import { useTranslation } from '@/hooks/useTranslation'
import { isNativeApp } from '@/lib/platform'
import {
  getPushPermission,
  isPhoneRegisteredFor,
  pushSupported,
  turnOffPush,
  turnOnPush,
  type PushPermission,
} from '@/lib/push'
import {
  getPushSettings,
  setPushPreferences,
  type PushPreferences,
  type PushSettings,
} from '@/services/push'

type SettingsState =
  | { status: 'loading' }
  | { status: 'failed'; message: string }
  | { status: 'ready'; settings: PushSettings }

type PhoneState =
  { status: 'checking' } | { status: 'ready'; permission: PushPermission; on: boolean }

type SaveState = { status: 'saving' } | { status: 'saved' } | { status: 'failed'; message: string }

const KINDS = ['matches', 'invitations', 'messages'] as const satisfies (keyof PushPreferences)[]

/**
 * The player's notifications: whether this phone gets them, and which kinds every phone they
 * turned them on for gets. Only while the switch is on (features.ts). In a browser, or in an app
 * built without them (src/lib/push.ts), only the kinds can be chosen.
 */
export function NotificationSettings({ userId }: { userId: string }) {
  const { t } = useTranslation()
  const headingId = useId()
  const { features } = useFeatures()
  // Turning this phone on or off changes how many phones get them.
  const [phoneChanges, setPhoneChanges] = useState(0)

  if (!features?.pushNotifications) return null

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className="font-display text-2xl font-semibold text-white">
        {t('notifications.title')}
      </h2>
      <p className="mt-1 text-velvet-200">{t('notifications.description')}</p>
      <Card className="mt-4 grid gap-7">
        <ThisPhone userId={userId} onChange={() => setPhoneChanges((count) => count + 1)} />
        <Kinds phoneChanges={phoneChanges} />
      </Card>
    </section>
  )
}

async function readPhone(userId: string): Promise<PhoneState> {
  const permission = await getPushPermission()
  return {
    status: 'ready',
    permission,
    on: permission === 'granted' && isPhoneRegisteredFor(userId),
  }
}

function ThisPhone({ userId, onChange }: { userId: string; onChange: () => void }) {
  const { t } = useTranslation()
  const [phone, setPhone] = useState<PhoneState>({ status: 'checking' })
  const [busy, setBusy] = useState<'on' | 'off' | null>(null)
  const [problem, setProblem] = useState<string | null>(null)

  useEffect(() => {
    if (!pushSupported) return
    let current = true
    void readPhone(userId).then((state) => {
      if (current) setPhone(state)
    })
    return () => {
      current = false
    }
  }, [userId])

  if (!isNativeApp) return <Note>{t('notifications.phone.web')}</Note>
  if (!pushSupported) return <Note>{t('notifications.phone.notInThisBuild')}</Note>
  if (phone.status === 'checking') return <Note>{t('notifications.phone.checking')}</Note>

  async function turnOn() {
    setBusy('on')
    setProblem(null)
    const result = await turnOnPush(userId)
    setBusy(null)
    if (result.status === 'on') {
      setPhone({ status: 'ready', permission: 'granted', on: true })
      onChange()
    } else if (result.status === 'denied') {
      setPhone({ status: 'ready', permission: 'denied', on: false })
    } else {
      setProblem(
        result.status === 'failed' && result.failure
          ? result.failure.message
          : t('notifications.phone.failed'),
      )
    }
  }

  async function turnOff() {
    setBusy('off')
    setProblem(null)
    const failure = await turnOffPush()
    setBusy(null)
    if (failure) {
      setProblem(failure.message)
      return
    }
    setPhone({
      status: 'ready',
      permission: phone.status === 'ready' ? phone.permission : 'prompt',
      on: false,
    })
    onChange()
  }

  const Icon = phone.on ? BellRing : BellOff

  return (
    <div className="grid gap-3">
      <p className="flex items-center gap-2 font-semibold text-ink" role="status">
        <Icon aria-hidden className={phone.on ? 'size-5 text-crimson' : 'size-5 text-ink-muted'} />
        {phone.on ? t('notifications.phone.on') : t('notifications.phone.off')}
      </p>
      {!phone.on && phone.permission === 'denied' && (
        <p className="text-sm text-ink-muted">{t('notifications.phone.blocked')}</p>
      )}
      <div>
        {phone.on ? (
          <Button variant="secondary" loading={busy === 'off'} onClick={() => void turnOff()}>
            {busy === 'off'
              ? t('notifications.phone.turningOff')
              : t('notifications.phone.turnOff')}
          </Button>
        ) : (
          <Button loading={busy === 'on'} onClick={() => void turnOn()}>
            {busy === 'on' ? t('notifications.phone.turningOn') : t('notifications.phone.turnOn')}
          </Button>
        )}
      </div>
      {problem && (
        <p role="alert" className="text-sm font-semibold text-heart">
          {problem}
        </p>
      )}
    </div>
  )
}

async function readSettings(): Promise<SettingsState> {
  const { data, failure } = await getPushSettings()
  return failure
    ? { status: 'failed', message: failure.message }
    : { status: 'ready', settings: data }
}

function Kinds({ phoneChanges }: { phoneChanges: number }) {
  const { t } = useTranslation()
  const labelId = useId()
  const [state, setState] = useState<SettingsState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [save, setSave] = useState<SaveState | null>(null)
  const newestSave = useRef(0)

  useEffect(() => {
    let current = true
    void readSettings().then((next) => {
      if (current) setState(next)
    })
    return () => {
      current = false
    }
  }, [attempt, phoneChanges])

  if (state.status === 'loading') return <p role="status">{t('common.loading')}</p>
  if (state.status === 'failed') {
    return (
      <LoadFailure
        message={t('notifications.loadFailed', { reason: state.message })}
        onRetry={() => {
          setState({ status: 'loading' })
          setAttempt((count) => count + 1)
        }}
      />
    )
  }

  const { settings } = state

  async function choose(kind: (typeof KINDS)[number], on: boolean) {
    const before = settings
    const next = { ...settings, [kind]: on }
    setState({ status: 'ready', settings: next })
    const thisSave = ++newestSave.current
    setSave({ status: 'saving' })
    const failure = await setPushPreferences({
      matches: next.matches,
      invitations: next.invitations,
      messages: next.messages,
    })
    // A later change says how it went.
    if (thisSave !== newestSave.current) return
    if (failure) {
      setState({ status: 'ready', settings: before })
      setSave({ status: 'failed', message: failure.message })
    } else {
      setSave({ status: 'saved' })
    }
  }

  return (
    <div className="grid gap-2">
      <p className="text-sm text-ink-muted">
        {t('notifications.phone.devices', { count: settings.devices })}
      </p>
      <fieldset aria-describedby={`${labelId}-hint`}>
        <legend id={labelId} className="font-semibold text-ink">
          {t('notifications.kinds.label')}
        </legend>
        <p id={`${labelId}-hint`} className="text-sm text-ink-muted">
          {t('notifications.kinds.hint')}
        </p>
        <div className="mt-2 grid gap-1">
          {KINDS.map((kind) => (
            <Checkbox
              key={kind}
              label={t(`notifications.kinds.${kind}`)}
              checked={settings[kind]}
              onChange={(event) => void choose(kind, event.target.checked)}
            />
          ))}
        </div>
      </fieldset>
      <SaveStatus state={save} />
    </div>
  )
}

function Note({ children }: { children: ReactNode }) {
  return <p className="text-ink-muted">{children}</p>
}

function SaveStatus({ state }: { state: SaveState | null }) {
  const { t } = useTranslation()
  let content: ReactNode = null
  if (state?.status === 'saving') content = t('common.saving')
  if (state?.status === 'saved') {
    content = (
      <span className="inline-flex items-center gap-1.5 font-semibold text-club">
        <CircleCheck aria-hidden className="size-4" />
        {t('settings.saved')}
      </span>
    )
  }
  if (state?.status === 'failed') {
    content = <span className="font-semibold text-heart">{state.message}</span>
  }
  return (
    <p role="status" className="text-sm text-ink-muted">
      {content}
    </p>
  )
}
