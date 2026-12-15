import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import {
  experienceMessagesIn,
  GESTURES,
  MESSAGE_CATEGORIES,
  messagesIn,
  quickReplies,
  type ExperienceCategory,
  type MessageCategory,
  type PredefinedMessageId,
} from '@/lib/messageCatalog'
import { gestureIcons, messageIcons } from './interactionIcons'

const choice =
  'min-h-11 rounded-control px-3.5 py-2 text-left font-semibold ring-1 transition outline-none focus-visible:ring-4 focus-visible:ring-champagne'

/** The conversation's messages: quick replies first, then every message by category. */
export function MessagePicker({
  lastFromThem,
  sentSince,
  onSend,
}: {
  /** The other player's latest message, which the quick replies answer. */
  lastFromThem: PredefinedMessageId | null
  /** What this player has sent since, which isn't offered again. */
  sentSince: readonly PredefinedMessageId[]
  onSend: (messageId: PredefinedMessageId) => void
}) {
  const { t } = useTranslation()
  const id = useId()
  const [category, setCategory] = useState<MessageCategory>('greetings')
  const tabs = useRef<Partial<Record<MessageCategory, HTMLButtonElement | null>>>({})

  /** Arrow keys, Home and End move between categories, as in any set of tabs. */
  function moveWithKeys(event: KeyboardEvent) {
    const index = MESSAGE_CATEGORIES.indexOf(category)
    const last = MESSAGE_CATEGORIES.length - 1
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowDown: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    const chosen = MESSAGE_CATEGORIES[next]
    if (!chosen) return
    setCategory(chosen)
    tabs.current[chosen]?.focus()
  }

  return (
    <div className="grid gap-5">
      <section aria-labelledby={`${id}-quick`} className="grid gap-2">
        <h3 id={`${id}-quick`} className="text-sm font-bold tracking-wide text-ink-muted uppercase">
          {t('interactions.talk.quickReplies')}
        </h3>
        <ul className="flex flex-wrap gap-2">
          {quickReplies(lastFromThem, sentSince).map((messageId) => (
            <li key={messageId}>
              <button
                type="button"
                className={cn(choice, 'passion-gradient text-white shadow-glow ring-transparent')}
                onClick={() => onSend(messageId)}
              >
                {t(`messages.${messageId}`)}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby={`${id}-all`} className="grid gap-3">
        <h3 id={`${id}-all`} className="text-sm font-bold tracking-wide text-ink-muted uppercase">
          {t('interactions.talk.choose')}
        </h3>
        <div
          role="tablist"
          aria-label={t('interactions.talk.categoriesLabel')}
          className="flex flex-wrap gap-1.5"
          onKeyDown={moveWithKeys}
        >
          {MESSAGE_CATEGORIES.map((name) => {
            const selected = name === category
            return (
              <button
                key={name}
                ref={(button) => {
                  tabs.current[name] = button
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${name}`}
                aria-selected={selected}
                aria-controls={`${id}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setCategory(name)}
                className={cn(
                  'min-h-11 rounded-full px-3.5 text-sm font-semibold transition outline-none focus-visible:ring-4 focus-visible:ring-champagne',
                  selected
                    ? 'bg-velvet-900 text-white shadow-card'
                    : 'bg-ivory-tint text-ink ring-1 ring-ivory-edge hover:bg-white',
                )}
              >
                {t(`interactions.talk.categories.${name}`)}
              </button>
            )
          })}
        </div>
        <div
          role="tabpanel"
          id={`${id}-panel`}
          aria-labelledby={`${id}-tab-${category}`}
          className="outline-none"
        >
          <ul className="grid gap-2 sm:grid-cols-2">
            {messagesIn(category).map((messageId) => (
              <li key={messageId}>
                <button
                  type="button"
                  className={cn(
                    choice,
                    'w-full bg-ivory-tint text-ink ring-ivory-edge hover:bg-white hover:ring-blush',
                  )}
                  onClick={() => onSend(messageId)}
                >
                  {t(`messages.${messageId}`)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}

/** The friendly gestures, each with its picture. */
export function GesturePicker({ onSend }: { onSend: (messageId: PredefinedMessageId) => void }) {
  const { t } = useTranslation()
  const id = useId()

  return (
    <section aria-labelledby={id} className="grid gap-3">
      <h3 id={id} className="text-sm font-bold tracking-wide text-ink-muted uppercase">
        {t('interactions.talk.chooseGesture')}
      </h3>
      <ul className="grid grid-cols-2 gap-2 min-[25rem]:grid-cols-4">
        {GESTURES.map((gesture) => {
          const Icon = gestureIcons[gesture]
          return (
            <li key={gesture}>
              <button
                type="button"
                className={cn(
                  choice,
                  'grid w-full justify-items-center gap-1.5 bg-ivory-tint py-3 text-center text-sm text-ink ring-ivory-edge hover:bg-white hover:ring-blush',
                )}
                onClick={() => onSend(`gestures.${gesture}`)}
              >
                <span className="grid size-10 place-items-center rounded-full passion-gradient text-white shadow-glow">
                  <Icon aria-hidden className="size-5" />
                </span>
                {t(`messages.gestures.${gesture}`)}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/**
 * An experience's messages: only from the categories its theme offers, in its order. Gestures,
 * if it offers them, have their pictures.
 */
export function ExperiencePicker({
  categories,
  onSend,
}: {
  categories: readonly ExperienceCategory[]
  onSend: (messageId: PredefinedMessageId) => void
}) {
  const { t } = useTranslation()
  const id = useId()
  const [chosen, setChosen] = useState<ExperienceCategory | null>(null)
  const category = chosen && categories.includes(chosen) ? chosen : (categories[0] ?? null)
  const tabs = useRef<Partial<Record<ExperienceCategory, HTMLButtonElement | null>>>({})

  function moveWithKeys(event: KeyboardEvent) {
    if (!category) return
    const index = categories.indexOf(category)
    const last = categories.length - 1
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowDown: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    const target = categories[next]
    if (!target) return
    setChosen(target)
    tabs.current[target]?.focus()
  }

  if (!category) return null

  return (
    <section aria-labelledby={`${id}-all`} className="grid gap-3">
      <h3 id={`${id}-all`} className="text-sm font-bold tracking-wide text-ink-muted uppercase">
        {t('interactions.talk.choose')}
      </h3>
      <div
        role="tablist"
        aria-label={t('interactions.talk.categoriesLabel')}
        className="flex flex-wrap gap-1.5"
        onKeyDown={moveWithKeys}
      >
        {categories.map((name) => {
          const selected = name === category
          return (
            <button
              key={name}
              ref={(button) => {
                tabs.current[name] = button
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${name}`}
              aria-selected={selected}
              aria-controls={`${id}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setChosen(name)}
              className={cn(
                'min-h-11 rounded-full px-3.5 text-sm font-semibold transition outline-none focus-visible:ring-4 focus-visible:ring-champagne',
                selected
                  ? 'bg-velvet-900 text-white shadow-card'
                  : 'bg-ivory-tint text-ink ring-1 ring-ivory-edge hover:bg-white',
              )}
            >
              {t(`interactions.talk.categories.${name}`)}
            </button>
          )
        })}
      </div>
      <div
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${category}`}
        className="outline-none"
      >
        <ul
          className={cn(
            'grid gap-2',
            category === 'gestures' ? 'grid-cols-2 min-[25rem]:grid-cols-4' : 'sm:grid-cols-2',
          )}
        >
          {experienceMessagesIn(category).map((messageId) => {
            const Icon = messageIcons[messageId]
            return (
              <li key={messageId}>
                <button
                  type="button"
                  className={cn(
                    choice,
                    'w-full bg-ivory-tint text-ink ring-ivory-edge hover:bg-white hover:ring-blush',
                    Icon && 'grid justify-items-center gap-1.5 py-3 text-center text-sm',
                  )}
                  onClick={() => onSend(messageId)}
                >
                  {Icon && (
                    <span className="grid size-10 place-items-center rounded-full passion-gradient text-white shadow-glow">
                      <Icon aria-hidden className="size-5" />
                    </span>
                  )}
                  {t(`messages.${messageId}`)}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
