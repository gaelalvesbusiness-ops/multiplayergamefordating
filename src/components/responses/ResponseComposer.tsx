import { CloudOff, Send } from 'lucide-react'
import { useEffect, useEffectEvent, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useOnline } from '@/hooks/useOnline'
import { useTranslation } from '@/hooks/useTranslation'
import { formatNumber, translate } from '@/i18n/translate'
import { cn } from '@/lib/cn'
import { prefersLessMotion } from '@/lib/motion'
import type { Failure } from '@/services/failures'
import { countCharacters, newClientId } from '@/services/gameResponses'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'

/** One of a multiple choice's answers. */
export interface ChoiceOption {
  /** Its position, from 1, as the database keeps it. */
  value: number
  label: string
}

export interface Answer {
  body: string
  choice: number | null
}

interface Draft extends Answer {
  /** Made once per answer: a retry after a lost connection sends the same answer, once. */
  clientId: string
}

interface ResponseComposerProps {
  /**
   * Where the draft is kept while it's written (the game and the round), so a reload or a lost
   * connection doesn't lose it. Only on this device, and only until the tab closes.
   */
  draftKey: string
  /** The most characters in an answer. */
  maxLength: number
  /** For a multiple choice: the answers to choose from. The text is then an optional note. */
  choices?: ChoiceOption[]
  /** Sends it. Resolves with nothing when it's been sent, or with why it wasn't. */
  onSend: (answer: Answer, clientId: string) => Promise<Failure | null>
}

/**
 * Where the player writes their answer to the round on screen: a plain-text box that grows with
 * what's written, a character counter, and a send button that shows it's sending. Without a
 * connection, the answer waits and is sent as soon as it's back. The box stays in view above the
 * keyboard while it's being written.
 */
export function ResponseComposer({ draftKey, maxLength, choices, onSend }: ResponseComposerProps) {
  const { t } = useTranslation()
  const id = useId()
  const online = useOnline()
  const box = useRef<HTMLTextAreaElement>(null)
  const [draft, setDraft] = useState<Draft>(() => readDraft(draftKey))
  const [state, setState] = useState<'idle' | 'sending' | 'queued'>('idle')
  const [problem, setProblem] = useState<string | null>(null)

  const count = countCharacters(draft.body)
  const over = count > maxLength
  const hasText = draft.body.trim() !== ''
  const ready = !over && (choices ? draft.choice !== null : hasText)

  function update(change: Partial<Answer>) {
    const next = { ...draft, ...change }
    setDraft(next)
    saveDraft(draftKey, next)
    if (problem) setProblem(null)
  }

  async function send() {
    if (!ready || state === 'sending') return
    if (!navigator.onLine) {
      setState('queued')
      return
    }
    setState('sending')
    setProblem(null)
    const failure = await onSend({ body: draft.body.trim(), choice: draft.choice }, draft.clientId)
    if (!failure) {
      forgetDraft(draftKey)
      setState('idle')
      return
    }
    // No answer from the server: it waits, and goes when the connection does.
    if (isConnectionFailure(failure)) return setState('queued')
    setState('idle')
    setProblem(failure.message)
  }

  // Waiting for a connection: sent as soon as there's one, with the same id, so it counts once.
  const retry = useEffectEvent(() => void send())
  useEffect(() => {
    if (state !== 'queued') return
    const timer = window.setInterval(() => {
      if (navigator.onLine) retry()
    }, 3000)
    window.addEventListener('online', retry)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('online', retry)
    }
  }, [state])

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter is a new line, as in any text; Ctrl or Cmd with Enter sends.
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault()
      void send()
    }
  }

  // The keyboard takes half the screen on phones: once it's up, the box moves into view above it.
  function keepInView() {
    window.setTimeout(() => {
      box.current?.scrollIntoView({
        block: 'center',
        behavior: prefersLessMotion() ? 'auto' : 'smooth',
      })
    }, 350)
  }

  const counterId = `${id}-counter`
  const statusId = `${id}-status`
  return (
    <form
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        void send()
      }}
    >
      {choices && (
        <fieldset className="grid gap-2">
          <legend className="mb-1 font-semibold">{t('responses.chooseOne')}</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {choices.map((choice) => (
              <label
                key={choice.value}
                className={cn(
                  'flex min-h-12 cursor-pointer items-center gap-3 rounded-control px-4 py-2.5 font-semibold ring-1 transition',
                  'has-focus-visible:ring-4 has-focus-visible:ring-champagne',
                  draft.choice === choice.value
                    ? 'bg-wine text-white ring-wine'
                    : 'bg-ivory text-ink ring-ivory-edge hover:ring-crimson/60',
                )}
              >
                <input
                  type="radio"
                  name={`${id}-choice`}
                  value={choice.value}
                  checked={draft.choice === choice.value}
                  onChange={() => update({ choice: choice.value })}
                  disabled={state === 'sending'}
                  className="size-4 accent-champagne"
                />
                {choice.label}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="grid gap-1.5">
        <label htmlFor={`${id}-text`} className="font-semibold">
          {choices ? t('responses.noteOptional') : t('responses.yourAnswer')}
        </label>
        <textarea
          ref={box}
          id={`${id}-text`}
          value={draft.body}
          rows={3}
          placeholder={t('responses.placeholder')}
          aria-describedby={`${counterId} ${statusId}`}
          aria-invalid={over || undefined}
          enterKeyHint="enter"
          autoComplete="off"
          // Plain text only: nothing is translated, corrected or sent anywhere else.
          spellCheck
          readOnly={state === 'sending'}
          onChange={(event) => update({ body: event.target.value })}
          onFocus={keepInView}
          onKeyDown={onKeyDown}
          className={cn(
            'field-sizing-content max-h-[40dvh] min-h-24 w-full min-w-0 resize-none rounded-control border-[1.5px] bg-ivory px-4 py-3 text-base leading-relaxed text-ink transition',
            'scroll-mb-28 hover:border-crimson/70 focus:border-crimson focus:bg-ivory-tint',
            over ? 'border-heart' : 'border-field',
          )}
        />
        <p
          id={counterId}
          aria-live={count > maxLength - 30 ? 'polite' : 'off'}
          className={cn(
            'justify-self-end text-sm tabular-nums',
            over ? 'font-semibold text-heart' : 'text-ink-muted',
          )}
        >
          <span aria-hidden>
            {formatNumber(count)}/{formatNumber(maxLength)}
          </span>
          <span className="sr-only">
            {t('responses.counter', { count: formatNumber(count), max: formatNumber(maxLength) })}
          </span>
        </p>
      </div>

      <div id={statusId} aria-live="polite" className="grid gap-2 empty:hidden">
        {over && (
          <p className="text-sm font-semibold text-heart">
            {t('responses.tooLong', { count: formatNumber(count - maxLength) })}
          </p>
        )}
        {state === 'queued' && (
          <p className="flex items-start gap-2 rounded-control bg-crimson/10 px-3 py-2 text-sm font-semibold text-crimson ring-1 ring-crimson/20">
            <CloudOff aria-hidden className="mt-0.5 size-4 shrink-0" />
            {online ? t('responses.retrying') : t('responses.offline')}
          </p>
        )}
        {problem && <Alert>{problem}</Alert>}
      </div>

      <Button
        type="submit"
        className="justify-self-stretch sm:justify-self-start"
        loading={state === 'sending'}
        disabled={!ready || state === 'queued'}
      >
        <Send aria-hidden className="size-4.5" />
        {state === 'sending' ? t('responses.sending') : t('responses.send')}
      </Button>
    </form>
  )
}

/** A failure that says nothing reached the server: the connection, not the answer. */
function isConnectionFailure(failure: Failure): boolean {
  return (
    failure.code === 'unknown' &&
    (!navigator.onLine || failure.message === translate('failures.noConnection'))
  )
}

const PREFIX = 'game-response:'

function readDraft(key: string): Draft {
  try {
    const saved = JSON.parse(
      sessionStorage.getItem(PREFIX + key) ?? 'null',
    ) as Partial<Draft> | null
    if (saved && typeof saved.clientId === 'string') {
      return {
        clientId: saved.clientId,
        body: typeof saved.body === 'string' ? saved.body : '',
        choice: typeof saved.choice === 'number' ? saved.choice : null,
      }
    }
  } catch {
    // Storage may be unavailable (private browsing): the draft lives only on screen then.
  }
  return { clientId: newClientId(), body: '', choice: null }
}

function saveDraft(key: string, draft: Draft) {
  try {
    sessionStorage.setItem(PREFIX + key, JSON.stringify(draft))
  } catch {
    // As above.
  }
}

function forgetDraft(key: string) {
  try {
    sessionStorage.removeItem(PREFIX + key)
  } catch {
    // As above.
  }
}
