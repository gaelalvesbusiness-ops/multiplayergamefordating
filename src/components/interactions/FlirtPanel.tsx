import { useId, useState } from 'react'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { FLIRT_PANEL_ORDER, type Flirt, type PredefinedMessageId } from '@/lib/messageCatalog'
import { gestureIcons, kindIcons } from './interactionIcons'

/** Why flirts can't be sent just now, while flirting. */
export type FlirtUnavailable = 'offline' | 'too_fast'

const chip =
  'flex h-full min-h-11 w-full min-w-[9.5rem] snap-start items-center gap-2.5 rounded-control px-3 py-1.5 text-left text-sm leading-snug font-semibold whitespace-nowrap lg:whitespace-normal ring-1 transition outline-none focus-visible:ring-4 focus-visible:ring-champagne disabled:cursor-not-allowed disabled:opacity-55'

/**
 * A match's flirting, at the bottom of the screen: on a phone two rows that scroll sideways (one on
 * a short screen), so the history above keeps its room; beside the history, where there's space, a
 * grid.
 */
export function FlirtPanel({
  onSend,
  onInviteToPlay,
  unavailable,
}: {
  onSend: (messageId: PredefinedMessageId) => void
  /** Goes to the game invitations, on the same screen. */
  onInviteToPlay?: () => void
  unavailable: FlirtUnavailable | null
}) {
  const { t } = useTranslation()
  const id = useId()
  // The last one sent, and how many times, so its picture is marked again each time.
  const [sent, setSent] = useState<{ flirt: Flirt; times: number } | null>(null)
  const PlayIcon = kindIcons.game

  const flirts = FLIRT_PANEL_ORDER.map((flirt) => {
    const Icon = gestureIcons[flirt]
    const marked = sent?.flirt === flirt
    return (
      <li key={flirt}>
        <button
          type="button"
          disabled={unavailable !== null}
          className={cn(
            chip,
            'bg-ivory-tint text-ink ring-ivory-edge enabled:hover:bg-white enabled:hover:ring-blush',
          )}
          onClick={() => {
            setSent((last) => ({ flirt, times: last?.flirt === flirt ? last.times + 1 : 1 }))
            onSend(`gestures.${flirt}`)
          }}
        >
          <span
            key={marked ? sent.times : 0}
            className={cn(
              'grid size-8 shrink-0 place-items-center rounded-full bg-wine text-champagne ring-1 ring-champagne/30',
              marked && 'motion-safe:animate-flirt-in',
            )}
          >
            <Icon aria-hidden className="size-4.5" />
          </span>
          {t(`interactions.flirt.actions.${flirt}`)}
        </button>
      </li>
    )
  })
  // "Convidar para jogar" comes after "Surpreender", as in the client's list. It isn't a flirt:
  // it goes to the invitations to play.
  if (onInviteToPlay) {
    flirts.splice(
      FLIRT_PANEL_ORDER.indexOf('surprise') + 1,
      0,
      <li key="play">
        <button
          type="button"
          className={cn(
            chip,
            'bg-velvet-900 text-white ring-transparent hover:bg-wine focus-visible:ring-champagne',
          )}
          aria-describedby={`${id}-play`}
          onClick={onInviteToPlay}
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ivory/10 text-champagne ring-1 ring-champagne/30">
            <PlayIcon aria-hidden className="size-4.5" />
          </span>
          {t('interactions.flirt.inviteToPlay')}
          <span id={`${id}-play`} className="sr-only">
            {t('interactions.flirt.inviteToPlayHint')}
          </span>
        </button>
      </li>,
    )
  }

  return (
    <section aria-labelledby={id} className="grid gap-2.5">
      <h2 id={id} className="text-sm font-bold tracking-wide text-ink-muted uppercase">
        {t('interactions.talk.chooseGesture')}
      </h2>
      {/* Read out when it changes. */}
      <p aria-live="polite" className="text-sm font-semibold text-wine empty:hidden">
        {unavailable && t(`interactions.flirt.unavailable.${unavailable}`)}
      </p>
      <ul className="-mx-1 grid snap-x auto-cols-max grid-flow-col grid-rows-2 gap-2 overflow-x-auto overscroll-x-contain px-1 py-1 lg:auto-cols-auto lg:grid-flow-row lg:grid-cols-2 lg:grid-rows-none lg:overflow-visible max-lg:[@media(max-height:44rem)]:grid-rows-1">
        {flirts}
      </ul>
    </section>
  )
}
