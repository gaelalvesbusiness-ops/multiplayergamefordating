import {
  Coffee,
  Flag,
  LifeBuoy,
  MessageSquarePlus,
  RotateCcw,
  Send,
  ShieldAlert,
} from 'lucide-react'
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react'
import { CompanionAvatar } from '@/components/companion/CompanionAvatar'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { PageHeader } from '@/components/PageHeader'
import { Alert } from '@/components/ui/Alert'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmButton } from '@/components/ui/ConfirmButton'
import { SuccessNotice } from '@/components/ui/SuccessNotice'
import { useBreakReminder } from '@/hooks/useBreakReminder'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useNow } from '@/hooks/useNow'
import { useTranslation, type Translation } from '@/hooks/useTranslation'
import type { MessageKey } from '@/i18n/types'
import { newClientId } from '@/lib/clientId'
import { cn } from '@/lib/cn'
import { formatDateTime, formatMessageTime } from '@/lib/dates'
import { paths } from '@/routes/paths'
import {
  AI_CONSENT_VERSION,
  COMPANION_NAME,
  deleteConversation,
  deleteHistory,
  endConversation,
  getCompanionStatus,
  getConversations,
  getMessages,
  giveConsent,
  PAGE_SIZE,
  REPORT_REASONS,
  reportReply,
  sendToCompanion,
  withdrawConsent,
  type CompanionConversation,
  type CompanionMessage,
  type CompanionStatus,
  type ReportReason,
} from '@/services/companion'

const STARTERS = ['funFact', 'opener', 'ticTacToe', 'film', 'hobby'] as const

/** Each reason's text. "other" can't be a text's name: it's kept for plurals. */
const REASON_TEXTS: Record<ReportReason, MessageKey> = {
  unsafe: 'companion.report.reasons.unsafe',
  inappropriate: 'companion.report.reasons.inappropriate',
  inaccurate: 'companion.report.reasons.inaccurate',
  other: 'companion.report.reasons.something_else',
}

/** Codes that mean the player has used up their messages for now. */
const LIMITS = new Set(['ai_daily_limit', 'ai_budget_reached'])

/**
 * Codes after which the page asks the server again: the limits, or something changed that the
 * page shows (consent, the companion being switched off).
 */
const CHANGED = new Set([
  ...LIMITS,
  'ai_rate_limited',
  'ai_consent_required',
  'ai_unavailable',
  'ai_not_eligible',
])

/** The consent notice's parts, in order (aiConsent.ts). */
const CONSENT_SECTIONS = [
  'ai',
  'provider',
  'sent',
  'kept',
  'deleting',
  'rules',
  'withdraw',
] as const

type Loaded<T> =
  { status: 'loading' } | { status: 'failed'; message: string } | { status: 'ready'; data: T }

/** A message being sent, or that couldn't be: shown until the stored one replaces it. */
interface Sending {
  requestId: string
  body: string
  /** Null while it's being answered. */
  failure: string | null
  /** Its conversation, if it already had one: sending it again keeps it there. */
  conversationId: string | null
}

/** Something to tell the player about the last message, instead of a reply. */
type Notice = { kind: 'stopped'; code: string } | { kind: 'support' } | null

/**
 * The AI companion. Clearly an AI, kept apart from the players, and only ever reached from here:
 * the player chooses to come, and talks in their own words, which are checked on the server
 * before and after the AI sees them. Human-to-human messages stay predefined.
 */
export function CompanionPage() {
  const { t, language } = useTranslation()
  useDocumentTitle(t('companion.title'))
  const [status, setStatus] = useState<Loaded<CompanionStatus>>({ status: 'loading' })
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [conversations, setConversations] = useState<CompanionConversation[]>([])
  const [history, setHistory] = useState<
    Loaded<{ messages: CompanionMessage[]; hasEarlier: boolean }>
  >({
    status: 'ready',
    data: { messages: [], hasEarlier: false },
  })
  const [sending, setSending] = useState<Sending | null>(null)
  const [notice, setNotice] = useState<Notice>(null)
  const [done, setDone] = useState<string | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  // Once the player agrees, the notice goes away and the message box takes its place, and focus.
  const [justAgreed, setJustAgreed] = useState(false)
  const inFlight = useRef<AbortController | null>(null)
  // Starters and "Try again" go away once pressed, so focus moves to the message box.
  const composer = useRef<HTMLTextAreaElement>(null)
  // Ending or deleting the conversation takes its buttons away: focus moves to "New conversation".
  const newConversationId = useId()
  const focusNewConversation = () => document.getElementById(newConversationId)?.focus()
  const talking =
    status.status === 'ready' &&
    status.data.available &&
    status.data.provider !== 'none' &&
    status.data.consent === 'given'
  const breakReminder = useBreakReminder(talking)

  const loadStatus = useCallback(async () => {
    const { data, failure } = await getCompanionStatus()
    if (failure) {
      setStatus((current) =>
        current.status === 'ready' ? current : { status: 'failed', message: failure.message },
      )
      return null
    }
    setStatus({ status: 'ready', data })
    return data
  }, [])

  const loadConversations = useCallback(async () => {
    const { data } = await getConversations()
    if (data) setConversations(data)
  }, [])

  const openConversation = useCallback(async (id: string | null) => {
    setConversationId(id)
    if (!id) {
      setHistory({ status: 'ready', data: { messages: [], hasEarlier: false } })
      return
    }
    setHistory((current) =>
      current.status === 'ready' && current.data.messages.length > 0
        ? current
        : { status: 'loading' },
    )
    const { data, failure } = await getMessages(id)
    setHistory(
      failure
        ? { status: 'failed', message: failure.message }
        : { status: 'ready', data: { messages: data, hasEarlier: data.length === PAGE_SIZE } },
    )
  }, [])

  // The open conversation, if there is one, and the list of them.
  useEffect(() => {
    let outdated = false
    void getCompanionStatus().then(async ({ data, failure }) => {
      if (outdated) return
      if (failure) {
        setStatus({ status: 'failed', message: failure.message })
        return
      }
      setStatus({ status: 'ready', data })
      const id = data.conversationId
      if (!id) return
      setConversationId(id)
      setHistory({ status: 'loading' })
      const loaded = await getMessages(id)
      if (outdated) return
      setHistory(
        loaded.failure
          ? { status: 'failed', message: loaded.failure.message }
          : {
              status: 'ready',
              data: { messages: loaded.data, hasEarlier: loaded.data.length === PAGE_SIZE },
            },
      )
    })
    void getConversations().then(({ data }) => {
      if (data && !outdated) setConversations(data)
    })
    return () => {
      outdated = true
    }
  }, [])

  // Leaving stops a reply being written: the server settles it, and the message can be sent again.
  useEffect(() => () => inFlight.current?.abort(), [])

  async function loadEarlier() {
    if (history.status !== 'ready' || !conversationId) return
    const oldest = history.data.messages[0]
    if (!oldest) return
    const { data } = await getMessages(conversationId, oldest.id)
    if (!data) return
    setHistory({
      status: 'ready',
      data: {
        messages: [...data, ...history.data.messages],
        hasEarlier: data.length === PAGE_SIZE,
      },
    })
  }

  const current = conversations.find(({ id }) => id === conversationId) ?? null
  const isEnded = current?.status === 'ended'

  async function send(body: string, retry?: { requestId: string; conversationId: string | null }) {
    const message = body.trim()
    if (!message || (sending && !sending.failure)) return
    const requestId = retry?.requestId ?? newClientId()
    const into = retry ? retry.conversationId : isEnded ? null : conversationId
    setNotice(null)
    setDone(null)
    setProblem(null)
    setSending({ requestId, body: message, failure: null, conversationId: into })
    breakReminder.noteUse()

    const controller = new AbortController()
    inFlight.current = controller
    const { data, failure } = await sendToCompanion(
      { requestId, conversationId: into, message, language },
      controller.signal,
    )
    if (controller.signal.aborted) return
    inFlight.current = null

    if (failure) {
      // An ended or deleted conversation: the next message starts a new one.
      if (
        failure.code === 'ai_conversation_ended' ||
        failure.code === 'ai_conversation_not_found'
      ) {
        setConversationId(null)
      }
      setSending({ requestId, body: message, failure: failure.message, conversationId: into })
      if (CHANGED.has(failure.code)) void loadStatus()
      return
    }

    setSending(null)
    if (data.status === 'answered') {
      await openConversation(data.conversationId)
    } else {
      setNotice(
        data.status === 'support' ? { kind: 'support' } : { kind: 'stopped', code: data.code },
      )
      if (data.conversationId) await openConversation(data.conversationId)
    }
    void loadStatus()
    void loadConversations()
  }

  if (status.status === 'loading') return <LoadingScreen />
  if (status.status === 'failed') {
    return (
      <>
        <PageHeader title={t('companion.title')} description={t('companion.description')} />
        <div className="mt-6">
          <LoadFailure
            message={t('companion.loadFailed', { reason: status.message })}
            onRetry={() => void loadStatus()}
          />
        </div>
      </>
    )
  }

  const settings = status.data
  // Without a provider, there's nobody to write the replies.
  const offered = settings.available && settings.provider !== 'none'
  // Nothing is sent until the player agrees to the notice, and to the provider, set up now.
  const needsConsent = offered && settings.consent !== 'given'
  const left = Math.max(0, settings.dailyLimit - settings.usedToday)
  const atLimit = offered && !needsConsent && left === 0
  const messages = history.status === 'ready' ? history.data.messages : []
  const canWrite = offered && !needsConsent && !atLimit && !isEnded

  return (
    <>
      <PageHeader title={t('companion.title')} description={t('companion.description')} />
      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="grid gap-4">
          <Disclosure />

          {needsConsent && (
            <ConsentNotice
              settings={settings}
              onAgreed={async () => {
                const data = await loadStatus()
                if (data?.consent === 'given') setJustAgreed(true)
              }}
              onChanged={() => void loadStatus()}
            />
          )}

          {!offered && (
            <Card className="grid gap-3">
              <h2 className="font-display text-xl font-semibold">
                {t('companion.unavailable.title')}
              </h2>
              <p className="text-ink-muted">{t('companion.unavailable.text')}</p>
              <ButtonLink
                to={paths.discover}
                variant="secondary"
                size="sm"
                className="justify-self-start"
              >
                {t('companion.actions.backToDiscovery')}
              </ButtonLink>
            </Card>
          )}

          {(!needsConsent || conversationId) && (
            <History
              history={history}
              messages={messages}
              sending={sending}
              onRetryLoad={() => void openConversation(conversationId)}
              onLoadEarlier={loadEarlier}
              onResend={(message) =>
                void send(message.body, { requestId: message.requestId, conversationId })
              }
              canResend={canWrite}
              showStarters={canWrite && messages.length === 0 && !sending}
              onStarter={(text) => {
                composer.current?.focus()
                void send(text)
              }}
            />
          )}

          {notice?.kind === 'support' && <SupportNotice />}
          {notice?.kind === 'stopped' && (
            <Card>
              <Alert>{stoppedText(t, notice.code)}</Alert>
            </Card>
          )}
          {sending?.failure && (
            <Card className="grid gap-3">
              <Alert>{t('companion.history.noReply', { reason: sending.failure })}</Alert>
              {canWrite && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="justify-self-start"
                  onClick={() => {
                    composer.current?.focus()
                    void send(sending.body, {
                      requestId: sending.requestId,
                      conversationId: sending.conversationId,
                    })
                  }}
                >
                  <RotateCcw aria-hidden className="size-4" />
                  {t('companion.history.retry')}
                </Button>
              )}
            </Card>
          )}

          {isEnded && <p className="text-velvet-200">{t('companion.past.endedNotice')}</p>}
          {atLimit && (
            <Card>
              <p className="font-semibold">{t('companion.usage.reached')}</p>
            </Card>
          )}
          {canWrite && breakReminder.minutes !== null && (
            <BreakReminder
              minutes={breakReminder.minutes}
              onDismiss={() => {
                breakReminder.dismiss()
                composer.current?.focus()
              }}
            />
          )}
          {canWrite && (
            <Composer
              inputRef={composer}
              autoFocus={justAgreed}
              maxLength={settings.maxMessageLength}
              busy={sending !== null && sending.failure === null}
              onSend={(text) => send(text)}
            />
          )}
          {offered && !needsConsent && !atLimit && (
            <p className="text-sm text-velvet-200">{t('companion.usage.left', { count: left })}</p>
          )}
        </div>

        <aside className="grid gap-4">
          <Card className="grid gap-3">
            {done && <SuccessNotice>{done}</SuccessNotice>}
            {problem && <Alert>{problem}</Alert>}
            {offered && !needsConsent && (
              <Button
                id={newConversationId}
                variant="secondary"
                size="sm"
                disabled={sending !== null && sending.failure === null}
                onClick={() => {
                  setSending(null)
                  setNotice(null)
                  void openConversation(null)
                }}
              >
                <MessageSquarePlus aria-hidden className="size-4" />
                {t('companion.actions.newConversation')}
              </Button>
            )}
            {conversationId && !isEnded && (
              <ConfirmButton
                label={t('companion.actions.end.label')}
                question={t('companion.actions.end.question')}
                confirmLabel={t('companion.actions.end.confirm')}
                keepLabel={t('companion.actions.keep')}
                onConfirm={async () => {
                  await endConversation(conversationId)
                  await loadConversations()
                  await loadStatus()
                  focusNewConversation()
                }}
              />
            )}
            {conversationId && (
              <ConfirmButton
                label={t('companion.actions.deleteConversation.label')}
                question={t('companion.actions.deleteConversation.question')}
                confirmLabel={t('companion.actions.deleteConversation.confirm')}
                keepLabel={t('companion.actions.keep')}
                onConfirm={async () => {
                  await deleteConversation(conversationId)
                  await openConversation(null)
                  await loadConversations()
                  await loadStatus()
                  focusNewConversation()
                }}
              />
            )}
            {conversations.length > 0 && (
              <ConfirmButton
                label={t('companion.actions.deleteHistory.label')}
                question={t('companion.actions.deleteHistory.question')}
                confirmLabel={t('companion.actions.deleteHistory.confirm')}
                keepLabel={t('companion.actions.keep')}
                onConfirm={async () => {
                  const failure = await deleteHistory()
                  if (!failure) setDone(t('companion.actions.deleteHistory.done'))
                  await openConversation(null)
                  await loadConversations()
                  await loadStatus()
                }}
              />
            )}
            {settings.consent === 'given' && settings.provider !== 'none' && (
              <ConfirmButton
                label={t('aiConsent.withdrawAction.label')}
                question={t('aiConsent.withdrawAction.question', {
                  toProvider: t(`aiConsent.toProvider.${settings.provider}`),
                })}
                confirmLabel={t('aiConsent.withdrawAction.confirm')}
                keepLabel={t('companion.actions.keep')}
                onConfirm={async () => {
                  setDone(null)
                  setProblem(null)
                  const failure = await withdrawConsent()
                  if (failure) setProblem(failure.message)
                  else {
                    setJustAgreed(false)
                    setDone(t('aiConsent.withdrawAction.done'))
                  }
                  await loadStatus()
                }}
              />
            )}
          </Card>
          <PastConversations
            conversations={conversations}
            currentId={conversationId}
            onOpen={(id) => {
              setSending(null)
              setNotice(null)
              void openConversation(id)
            }}
          />
          <ButtonLink to={paths.discover} variant="secondary" size="sm">
            {t('companion.actions.backToDiscovery')}
          </ButtonLink>
        </aside>
      </div>
    </>
  )
}

function Disclosure() {
  const { t } = useTranslation()

  return (
    <Card className="flex gap-4">
      <CompanionAvatar size="lg" />
      <div className="grid min-w-0 gap-1">
        <p className="font-display text-2xl leading-tight font-semibold">
          {COMPANION_NAME}{' '}
          <span className="align-middle text-sm font-bold text-crimson">
            · {t('companion.aiLabel')}
          </span>
        </p>
        <h2 className="font-semibold">{t('companion.disclosure.title')}</h2>
        <p className="text-sm text-ink-muted">{t('companion.disclosure.text')}</p>
        <p className="flex gap-2 text-sm text-ink-muted">
          <ShieldAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-crimson" />
          {t('companion.disclosure.privacy')}
        </p>
      </div>
    </Card>
  )
}

/**
 * What talking with the companion involves, and the player's agreement to it: shown until they
 * agree, and again whenever the notice or the provider changes, or after they withdraw. The
 * wording is a draft, to be approved (src/i18n/locales/en/aiConsent.ts).
 */
function ConsentNotice({
  settings,
  onAgreed,
  onChanged,
}: {
  settings: CompanionStatus
  onAgreed: () => Promise<void>
  onChanged: () => void
}) {
  const { t, language } = useTranslation()
  const headingId = useId()
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  // Only offered with a provider: 'none' never gets this far.
  const provider = settings.provider === 'anthropic' ? 'anthropic' : 'mock'
  // This app's notice isn't the one the server asks consent to: it can't be agreed to here.
  const outdated = settings.consentVersion !== AI_CONSENT_VERSION

  async function agree() {
    setBusy(true)
    setFailure(null)
    const refused = await giveConsent(provider, language)
    if (refused) {
      setBusy(false)
      setFailure(refused.message)
      onChanged()
      return
    }
    await onAgreed()
  }

  return (
    <section aria-labelledby={headingId}>
      <Card className="grid gap-4">
        <h2 id={headingId} className="font-display text-2xl leading-tight font-semibold">
          {t('aiConsent.title')}
        </h2>
        {settings.consent === 'renew' && (
          <p className="font-semibold text-wine">{t('aiConsent.renew')}</p>
        )}
        {settings.consent === 'withdrawn' && (
          <p className="font-semibold text-wine">{t('aiConsent.withdrawn')}</p>
        )}
        <p>{t('aiConsent.intro')}</p>
        {CONSENT_SECTIONS.map((section) => (
          <div key={section} className="grid gap-1">
            <h3 className="font-semibold">{t(`aiConsent.sections.${section}.heading`)}</h3>
            <p className="text-sm text-ink-muted">
              {section === 'provider'
                ? t(`aiConsent.sections.provider.${provider}`)
                : section === 'rules'
                  ? t('aiConsent.sections.rules.text', {
                      perMinute: settings.minuteLimit,
                      perDay: settings.dailyLimit,
                      length: settings.maxMessageLength,
                    })
                  : t(`aiConsent.sections.${section}.text`)}
            </p>
          </div>
        ))}
        {outdated ? (
          <Alert>{t('aiConsent.outdatedApp')}</Alert>
        ) : (
          <p className="font-semibold">
            {t('aiConsent.statement', { toProvider: t(`aiConsent.toProvider.${provider}`) })}
          </p>
        )}
        {failure && <Alert>{failure}</Alert>}
        <div className="flex flex-wrap gap-3">
          {!outdated && (
            <Button loading={busy} onClick={() => void agree()}>
              {t('aiConsent.agree')}
            </Button>
          )}
          <ButtonLink to={paths.discover} variant="secondary">
            {t('aiConsent.notNow')}
          </ButtonLink>
        </div>
      </Card>
    </section>
  )
}

/** A suggestion to take a break, after a long talk. Dismissing it is all it asks. */
function BreakReminder({ minutes, onDismiss }: { minutes: number; onDismiss: () => void }) {
  const { t } = useTranslation()

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-control bg-ivory-tint p-3 text-ink ring-1 ring-ivory-edge">
      <Coffee aria-hidden className="size-5 shrink-0 text-crimson" />
      <p role="status" className="min-w-0 flex-1 text-sm">
        {t('companion.breakReminder.text', { minutes })}
      </p>
      <Button variant="secondary" size="sm" onClick={onDismiss}>
        {t('companion.breakReminder.dismiss')}
      </Button>
    </div>
  )
}

function SupportNotice() {
  const { t } = useTranslation()

  return (
    <Card role="alert" className="grid gap-2 ring-2 ring-crimson/30">
      <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
        <LifeBuoy aria-hidden className="size-6 text-crimson" />
        {t('companion.support.title')}
      </h2>
      <p>{t('companion.support.text')}</p>
      <p className="font-semibold">{t('companion.support.brazil')}</p>
      <p>{t('companion.support.elsewhere')}</p>
      <p className="font-semibold">{t('companion.support.emergency')}</p>
    </Card>
  )
}

function stoppedText(t: Translation['t'], code: string): string {
  const known: Record<string, MessageKey> = {
    ai_personal_info: 'companion.stopped.ai_personal_info',
    ai_prompt_injection: 'companion.stopped.ai_prompt_injection',
    ai_unsafe_input: 'companion.stopped.ai_unsafe_input',
  }
  return t(known[code] ?? 'companion.stopped.unknown')
}

interface HistoryProps {
  history: Loaded<{ messages: CompanionMessage[]; hasEarlier: boolean }>
  messages: CompanionMessage[]
  sending: Sending | null
  onRetryLoad: () => void
  onLoadEarlier: () => Promise<void>
  onResend: (message: CompanionMessage) => void
  canResend: boolean
  showStarters: boolean
  onStarter: (text: string) => void
}

function History({
  history,
  messages,
  sending,
  onRetryLoad,
  onLoadEarlier,
  onResend,
  canResend,
  showStarters,
  onStarter,
}: HistoryProps) {
  const { t } = useTranslation()
  const now = useNow(60_000)
  const headingId = useId()
  const log = useRef<HTMLDivElement>(null)
  const [earlierBusy, setEarlierBusy] = useState(false)
  const newest = `${messages.at(-1)?.id ?? ''}:${sending?.requestId ?? ''}:${sending?.failure ?? ''}`

  // The newest message scrolls into view.
  useLayoutEffect(() => {
    const box = log.current
    if (box) box.scrollTop = box.scrollHeight
  }, [newest])

  // A player's message that's been answered, then sent again, is shown once.
  const waiting =
    sending &&
    !messages.some(
      (message) =>
        message.requestId === sending.requestId &&
        message.role === 'player' &&
        message.status !== 'failed' &&
        message.status !== 'interrupted',
    )
      ? sending
      : null

  let content
  if (history.status === 'loading') {
    content = <p className="p-6 text-center text-ink-muted">{t('common.loading')}</p>
  } else if (history.status === 'failed') {
    content = (
      <div className="grid gap-4 p-2">
        <Alert>{t('companion.history.loadFailed', { reason: history.message })}</Alert>
        <Button variant="secondary" size="sm" className="justify-self-start" onClick={onRetryLoad}>
          {t('common.tryAgain')}
        </Button>
      </div>
    )
  } else {
    content = (
      <>
        {history.data.hasEarlier && (
          <div className="grid justify-items-center pb-3">
            <Button
              variant="secondary"
              size="sm"
              loading={earlierBusy}
              onClick={() => {
                setEarlierBusy(true)
                void onLoadEarlier().finally(() => setEarlierBusy(false))
              }}
            >
              {t('companion.history.earlier')}
            </Button>
          </div>
        )}
        {messages.length === 0 && !waiting && (
          <p className="p-4 text-center text-ink-muted">{t('companion.history.empty')}</p>
        )}
        <ol className="grid gap-3">
          {messages
            .filter((message) => !(waiting && message.requestId === waiting.requestId))
            .map((message) => (
              <li key={message.id}>
                <Bubble
                  message={message}
                  now={now}
                  onResend={
                    canResend &&
                    message.role === 'player' &&
                    (message.status === 'failed' || message.status === 'interrupted')
                      ? () => onResend(message)
                      : undefined
                  }
                />
              </li>
            ))}
          {waiting && (
            <li className="grid gap-3">
              <div className="flex justify-end">
                <div className="max-w-[85%] rounded-3xl rounded-br-md bg-crimson px-4 py-2.5 text-white opacity-85 shadow-card sm:max-w-[75%]">
                  <p className="sr-only">{t('companion.history.you')}:</p>
                  <p className="wrap-anywhere whitespace-pre-wrap">{waiting.body}</p>
                </div>
              </div>
              {!waiting.failure && <Writing />}
            </li>
          )}
        </ol>
      </>
    )
  }

  return (
    <section aria-labelledby={headingId} className="grid gap-3">
      <h2 id={headingId} className="sr-only">
        {t('companion.history.heading')}
      </h2>
      <div
        ref={log}
        role="log"
        aria-labelledby={headingId}
        aria-busy={history.status === 'loading'}
        tabIndex={0}
        // As the match histories: a swipe that reaches its end moves the page, to what's below, and
        // what's only for screen readers stays inside.
        className="relative h-[min(52dvh,34rem)] overflow-y-auto rounded-card bg-ivory p-4 text-ink shadow-card ring-1 ring-white/70 outline-none focus-visible:ring-4 focus-visible:ring-champagne sm:p-5"
      >
        <div className="flex min-h-full flex-col justify-end">{content}</div>
      </div>
      {showStarters && (
        <div className="grid gap-2">
          <h3 className="font-semibold text-white">{t('companion.starters.heading')}</h3>
          <ul className="flex flex-wrap gap-2">
            {STARTERS.map((starter) => (
              <li key={starter}>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onStarter(t(`companion.starters.${starter}`))}
                >
                  {t(`companion.starters.${starter}`)}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

function Writing() {
  const { t } = useTranslation()

  return (
    <div role="status" className="flex items-center gap-2 text-ink-muted">
      <CompanionAvatar size="sm" />
      <span className="flex gap-1" aria-hidden>
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            className="size-2 rounded-full bg-crimson motion-safe:animate-dot"
            style={{ animationDelay: `${dot * 160}ms` }}
          />
        ))}
      </span>
      <span className="text-sm">{t('companion.history.writing')}</span>
    </div>
  )
}

function Bubble({
  message,
  now,
  onResend,
}: {
  message: CompanionMessage
  now: number
  onResend?: () => void
}) {
  const { t } = useTranslation()
  const [reporting, setReporting] = useState(false)
  // The button and the form replace each other: once the form is closed, focus comes back here.
  const [reportClosed, setReportClosed] = useState(false)
  const mine = message.role === 'player'
  const time = <time dateTime={message.createdAt}>{formatMessageTime(message.createdAt, now)}</time>

  let text: string
  let muted = false
  if (message.status === 'withheld') {
    text = t('companion.history.withheld')
    muted = true
  } else if (message.status === 'blocked') {
    text = t('companion.history.blocked')
    muted = true
  } else {
    text = message.body
  }

  return (
    <div className={cn('flex gap-2', mine ? 'justify-end' : 'justify-start')}>
      {!mine && <CompanionAvatar size="sm" />}
      <div className="grid max-w-[85%] gap-1 sm:max-w-[75%]">
        <div
          className={cn(
            'rounded-3xl px-4 py-2.5',
            mine
              ? 'rounded-br-md bg-crimson text-white shadow-card'
              : 'rounded-bl-md bg-ivory-tint text-ink ring-1 ring-ivory-edge',
          )}
        >
          <p className="sr-only">
            {mine ? t('companion.history.you') : `${COMPANION_NAME} (${t('companion.aiLabel')})`}:
          </p>
          {message.isMock && (
            <p className="mb-1 inline-block rounded-full bg-wine/10 px-2 text-xs font-bold text-wine">
              {t('companion.history.testReply')}
            </p>
          )}
          <p className={cn('wrap-anywhere whitespace-pre-wrap', muted && 'italic')}>{text}</p>
          <p className={cn('mt-1 text-right text-xs', mine ? 'text-white/85' : 'text-ink-muted')}>
            {time}
          </p>
        </div>
        {(message.status === 'failed' || message.status === 'interrupted') && (
          <p className="flex flex-wrap items-center justify-end gap-2 text-sm text-ink-muted">
            {t('companion.history.noReply', { reason: '' })}
            {onResend && (
              <button
                type="button"
                className="min-h-11 rounded-control px-2 font-semibold text-crimson underline underline-offset-4"
                onClick={onResend}
              >
                {t('companion.history.retry')}
              </button>
            )}
          </p>
        )}
        {!mine && (
          <div className="justify-self-start">
            {reporting ? (
              <ReportReply
                messageId={message.id}
                onClose={() => {
                  setReporting(false)
                  setReportClosed(true)
                }}
              />
            ) : (
              <button
                type="button"
                autoFocus={reportClosed}
                className="inline-flex min-h-11 items-center gap-1 rounded-control px-2 text-sm font-semibold text-ink-muted underline-offset-4 hover:text-crimson hover:underline"
                onClick={() => setReporting(true)}
              >
                <Flag aria-hidden className="size-3.5" />
                {t('companion.report.button')}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function ReportReply({ messageId, onClose }: { messageId: string; onClose: () => void }) {
  const { t } = useTranslation()
  const [reason, setReason] = useState<ReportReason>('unsafe')
  const [details, setDetails] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null)
  const id = useId()

  if (result?.ok) return <ReportSent text={result.text} />

  return (
    <form
      aria-labelledby={`${id}-title`}
      className="grid gap-3 rounded-control bg-ivory-tint p-3 ring-1 ring-ivory-edge"
      onSubmit={(event) => {
        event.preventDefault()
        setBusy(true)
        void reportReply(messageId, reason, details).then((failure) => {
          setBusy(false)
          if (!failure) setResult({ ok: true, text: t('companion.report.sent') })
          else if (failure.code === 'already_reported')
            setResult({ ok: true, text: t('companion.report.already') })
          else setResult({ ok: false, text: failure.message })
        })
      }}
    >
      <p id={`${id}-title`} className="font-semibold">
        {t('companion.report.title')}
      </p>
      <label className="grid gap-1 text-sm">
        {t('companion.report.reason')}
        <select
          // The form opens when Report is pressed, and Report has gone.
          autoFocus
          value={reason}
          onChange={(event) => setReason(event.target.value as ReportReason)}
          className="min-h-11 rounded-control bg-ivory px-3 ring-1 ring-ivory-edge"
        >
          {REPORT_REASONS.map((option) => (
            <option key={option} value={option}>
              {t(REASON_TEXTS[option])}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-sm">
        {t('companion.report.details')}
        <textarea
          value={details}
          maxLength={1000}
          rows={2}
          onChange={(event) => setDetails(event.target.value)}
          className="rounded-control bg-ivory p-2 ring-1 ring-ivory-edge"
        />
      </label>
      {result && !result.ok && <Alert>{result.text}</Alert>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="sm" loading={busy}>
          {t('companion.report.send')}
        </Button>
        <Button variant="secondary" size="sm" disabled={busy} onClick={onClose}>
          {t('common.cancel')}
        </Button>
      </div>
    </form>
  )
}

/** Where focus goes once a report is sent: the form, and its buttons, have gone. */
function ReportSent({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  useEffect(() => ref.current?.focus(), [])

  return (
    <p
      ref={ref}
      tabIndex={-1}
      role="status"
      className="py-2 text-sm font-semibold text-club outline-none"
    >
      {text}
    </p>
  )
}

function Composer({
  inputRef,
  autoFocus,
  maxLength,
  busy,
  onSend,
}: {
  inputRef: RefObject<HTMLTextAreaElement | null>
  autoFocus: boolean
  maxLength: number
  busy: boolean
  onSend: (text: string) => Promise<void>
}) {
  const { t } = useTranslation()
  const [text, setText] = useState('')
  const id = useId()

  async function submit() {
    if (!text.trim() || busy) return
    const sent = text
    setText('')
    await onSend(sent)
  }

  return (
    <form
      className="grid gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        void submit()
      }}
    >
      <label htmlFor={id} className="font-semibold text-white">
        {t('companion.composer.label')}
      </label>
      <div className="flex items-end gap-2">
        <textarea
          ref={inputRef}
          id={id}
          autoFocus={autoFocus}
          value={text}
          maxLength={maxLength}
          rows={2}
          placeholder={t('companion.composer.placeholder')}
          aria-describedby={`${id}-hint ${id}-count`}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault()
              void submit()
            }
          }}
          className="min-h-13 flex-1 resize-none rounded-control bg-ivory px-4 py-3 text-ink shadow-card ring-1 ring-white/70 outline-none placeholder:text-ink-muted focus-visible:ring-4 focus-visible:ring-champagne"
        />
        <Button
          type="submit"
          loading={busy}
          disabled={!text.trim()}
          aria-label={t('companion.composer.send')}
        >
          <Send aria-hidden className="size-5" />
        </Button>
      </div>
      <div className="flex justify-between gap-3 text-sm text-velvet-200">
        <p id={`${id}-hint`}>{t('companion.composer.hint')}</p>
        <p id={`${id}-count`}>
          {t('companion.composer.counter', { count: text.length, max: maxLength })}
        </p>
      </div>
    </form>
  )
}

function PastConversations({
  conversations,
  currentId,
  onOpen,
}: {
  conversations: CompanionConversation[]
  currentId: string | null
  onOpen: (id: string) => void
}) {
  const { t } = useTranslation()
  const headingId = useId()

  return (
    <Card className="grid gap-3">
      <h2 id={headingId} className="font-display text-lg font-semibold">
        {t('companion.past.heading')}
      </h2>
      {conversations.length === 0 ? (
        <p className="text-sm text-ink-muted">{t('companion.past.empty')}</p>
      ) : (
        <ul aria-labelledby={headingId} className="grid max-h-80 gap-2 overflow-y-auto">
          {conversations.map((conversation) => {
            const isCurrent = conversation.id === currentId
            return (
              <li key={conversation.id}>
                <button
                  type="button"
                  aria-current={isCurrent || undefined}
                  onClick={() => onOpen(conversation.id)}
                  className={cn(
                    'grid min-h-11 w-full gap-0.5 rounded-control px-3 py-2 text-left ring-1 transition outline-none focus-visible:ring-4 focus-visible:ring-champagne',
                    isCurrent
                      ? 'bg-crimson/10 ring-crimson/30'
                      : 'bg-ivory-tint ring-ivory-edge hover:ring-crimson/30',
                  )}
                >
                  <span className="line-clamp-1 font-semibold wrap-anywhere">
                    {conversation.preview ?? t('companion.past.noPreview')}
                  </span>
                  <span className="text-xs text-ink-muted">
                    {conversation.status === 'open'
                      ? t('companion.past.current')
                      : t('companion.past.ended')}{' '}
                    · {t('companion.past.messages', { count: conversation.messageCount })} ·{' '}
                    {formatDateTime(conversation.lastMessageAt)}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
