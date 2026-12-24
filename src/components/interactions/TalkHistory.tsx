import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { useNow } from '@/hooks/useNow'
import type { EarlierState, HistoryState, PendingMessage } from '@/hooks/useTalkMessages'
import { useTranslation, type Translation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { formatDateTime, formatMessageTime } from '@/lib/dates'
import type { PredefinedMessageId, TalkKind } from '@/lib/messageCatalog'
import { messageIcons } from './interactionIcons'

interface TalkHistoryProps {
  /** Whose messages: a conversation's, a match's flirting, or an experience's, which has both. */
  kind: TalkKind | 'experience'
  username: string
  history: HistoryState
  pending: PendingMessage[]
  earlier: EarlierState
  /** Whether they're talking now, so the empty history invites a first message. */
  talking: boolean
  onRetryLoad: () => void
  /** Reads the page before. Says whether there are more. */
  onLoadEarlier: () => Promise<boolean>
  /** Sends a message that couldn't be sent again. Only while they're talking. */
  onResend?: (message: PendingMessage) => void
  className?: string
}

/** Everything a match has said to each other of one kind, oldest first, in the player's language. */
export function TalkHistory({
  kind,
  username,
  history,
  pending,
  earlier,
  talking,
  onRetryLoad,
  onLoadEarlier,
  onResend,
  className,
}: TalkHistoryProps) {
  const { t } = useTranslation()
  const now = useNow(60_000)
  const headingId = useId()
  const log = useRef<HTMLDivElement>(null)
  // Flirts that arrive while the history is open are marked as they come in; older ones aren't.
  const [openedAt] = useState(() => Date.now())

  const messages = history.status === 'ready' ? history.messages : []
  const newestKey = `${messages.at(-1)?.id ?? ''}:${pending.length}`
  const oldestId = messages[0]?.id

  // New messages scroll into view, unless the player has scrolled up to read earlier ones.
  const nearBottom = useRef(true)
  const previousHeight = useRef(0)
  const previousOldest = useRef(oldestId)
  useLayoutEffect(() => {
    const box = log.current
    if (!box) return
    if (previousOldest.current !== oldestId && previousOldest.current !== undefined) {
      // Earlier messages came in above: keep the same ones in view.
      box.scrollTop += box.scrollHeight - previousHeight.current
    } else if (nearBottom.current) {
      box.scrollTop = box.scrollHeight
    }
    previousOldest.current = oldestId
    previousHeight.current = box.scrollHeight
  }, [newestKey, oldestId])

  // The box's height changes with the screen (on a phone it fills what the flirts below leave):
  // the newest messages stay in view, unless the player is reading earlier ones.
  useEffect(() => {
    const box = log.current
    if (!box) return
    const observer = new ResizeObserver(() => {
      if (nearBottom.current) box.scrollTop = box.scrollHeight
    })
    observer.observe(box)
    return () => observer.disconnect()
  }, [])

  async function showEarlier() {
    const more = await onLoadEarlier()
    // The button goes once there's nothing earlier, so focus stays in the history.
    if (!more) log.current?.focus()
  }

  let content
  if (history.status === 'loading') {
    content = <p className="p-6 text-center text-ink-muted">{t('common.loading')}</p>
  } else if (history.status === 'failed') {
    content = (
      <div className="grid gap-4 p-5">
        <Alert>{t('interactions.talk.loadFailed', { reason: history.message })}</Alert>
        <Button variant="secondary" size="sm" className="justify-self-start" onClick={onRetryLoad}>
          {t('common.tryAgain')}
        </Button>
      </div>
    )
  } else if (messages.length === 0 && pending.length === 0) {
    content = (
      <p className="p-6 text-center text-ink-muted">
        {talking ? t(`interactions.talk.empty.${kind}`) : t('interactions.talk.nothingYet')}
      </p>
    )
  } else {
    content = (
      <>
        {history.hasEarlier && (
          <div className="grid justify-items-center gap-2 pb-2">
            {earlier.status === 'failed' && (
              <Alert>{t('interactions.talk.loadFailed', { reason: earlier.message })}</Alert>
            )}
            <Button
              variant="secondary"
              size="sm"
              loading={earlier.status === 'loading'}
              onClick={() => void showEarlier()}
            >
              {t('interactions.talk.earlier')}
            </Button>
          </div>
        )}
        <ol className="grid gap-3">
          {messages.map((message, index) => {
            const before = messages[index - 1]
            const isNewSession =
              before !== undefined && before.interactionId !== message.interactionId
            return (
              <li key={message.id} className="grid gap-3">
                {isNewSession && (
                  <p className="flex items-center gap-3 text-xs font-semibold text-ink-muted before:h-px before:flex-1 before:bg-ivory-edge after:h-px after:flex-1 after:bg-ivory-edge">
                    {t('interactions.talk.newSession')} · {formatDateTime(message.createdAt)}
                  </p>
                )}
                <Bubble
                  t={t}
                  mine={message.isMine}
                  author={message.isMine ? t('interactions.talk.you') : username}
                  messageId={message.messageId}
                  arriving={!message.isMine && Date.parse(message.createdAt) > openedAt}
                >
                  <time dateTime={message.createdAt}>
                    {formatMessageTime(message.createdAt, now)}
                  </time>
                </Bubble>
              </li>
            )
          })}
          {pending.map((message) => (
            <li key={message.clientId}>
              <Bubble
                t={t}
                mine
                author={t('interactions.talk.you')}
                messageId={message.messageId}
                waiting
                arriving={message.state === 'sending'}
              >
                {message.state === 'sending' ? (
                  t('interactions.talk.sending')
                ) : (
                  <span className="grid justify-items-end gap-1">
                    <span>{t('interactions.talk.notSent', { reason: message.reason ?? '' })}</span>
                    {onResend && (
                      <button
                        type="button"
                        className="min-h-11 rounded-control px-3 font-semibold underline underline-offset-4"
                        onClick={() => onResend(message)}
                      >
                        {t('interactions.talk.retry')}
                      </button>
                    )}
                  </span>
                )}
              </Bubble>
            </li>
          ))}
        </ol>
      </>
    )
  }

  return (
    <section aria-labelledby={headingId} className={cn('flex min-h-0 flex-col', className)}>
      <h2 id={headingId} className="sr-only">
        {t('interactions.talk.history')}
      </h2>
      <div
        ref={log}
        role="log"
        aria-labelledby={headingId}
        aria-busy={history.status === 'loading'}
        // A keyboard can scroll it too.
        tabIndex={0}
        onScroll={(event) => {
          const box = event.currentTarget
          nearBottom.current = box.scrollHeight - box.scrollTop - box.clientHeight < 80
        }}
        // No overscroll-contain: once it has nothing more to show that way, a swipe on it moves the
        // page, so what's under it can always be reached (it couldn't on a phone, 24 Dec 2026).
        // Relative, so the authors' names for screen readers (sr-only, so absolutely placed) stay
        // inside it: otherwise each one made the page longer, with empty space at the bottom.
        className="relative min-h-0 flex-1 overflow-y-auto rounded-card bg-ivory p-4 text-ink shadow-card ring-1 ring-white/70 outline-none focus-visible:ring-4 focus-visible:ring-champagne sm:p-5"
      >
        {/* The newest messages sit at the bottom, nearest the messages to choose from. */}
        <div className="flex min-h-full flex-col justify-end">{content}</div>
      </div>
    </section>
  )
}

interface BubbleProps {
  t: Translation['t']
  mine: boolean
  author: string
  messageId: PredefinedMessageId | null
  /** Not sent yet, or not sent at all. */
  waiting?: boolean
  /** Just sent or just received: a gesture is marked as it comes in. */
  arriving?: boolean
  /** When it was sent, or how sending is going. */
  children: ReactNode
}

function Bubble({
  t,
  mine,
  author,
  messageId,
  waiting = false,
  arriving = false,
  children,
}: BubbleProps) {
  const Icon = messageId ? messageIcons[messageId] : undefined
  const text = messageId ? t(`messages.${messageId}`) : t('interactions.talk.unknownMessage')

  return (
    <div className={cn('flex', mine ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[85%] rounded-3xl px-4 py-2.5 sm:max-w-[75%]',
          mine
            ? 'rounded-br-md bg-crimson text-white shadow-card'
            : 'rounded-bl-md bg-ivory-tint text-ink ring-1 ring-ivory-edge',
          waiting && 'opacity-80',
          arriving && Icon && 'motion-safe:animate-flirt-in',
        )}
      >
        <p className="sr-only">{author}:</p>
        <p className={cn('flex items-center gap-2 font-semibold', !messageId && 'italic')}>
          {Icon && <Icon aria-hidden className="size-6 shrink-0" />}
          {text}
        </p>
        <p className={cn('mt-1 text-right text-xs', mine ? 'text-white/85' : 'text-ink-muted')}>
          {children}
        </p>
      </div>
    </div>
  )
}
