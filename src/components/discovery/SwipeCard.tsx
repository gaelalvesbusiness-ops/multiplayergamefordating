import { Heart, Shuffle, X } from 'lucide-react'
import { useEffect, useRef, type PointerEvent } from 'react'
import { AvatarPicture } from '@/components/profile/AvatarPicture'
import { portraitCaption, portraitFrame } from '@/components/profile/portraitStyles'
import { useTranslation } from '@/hooks/useTranslation'
import { findAvatar } from '@/lib/avatars'
import { cn } from '@/lib/cn'
import { prefersLessMotion } from '@/lib/motion'
import type { Candidate } from '@/services/discovery'
import { PlayerFacts } from './PlayerFacts'

export type Decision = 'like' | 'skip'

/** How far a card has to be dragged, in pixels, to count. */
const DRAG_TO_DECIDE = 96

interface SwipeCardProps {
  candidate: Candidate
  /** Shown with a "random pick" ribbon. */
  isRandom?: boolean
  /** Set when the player has decided, so the card flies off that way. */
  leaving: Decision | null
  /** The player dragged the card far enough. */
  onSwipe: (decision: Decision) => void
  /** The card has gone. */
  onLeft: () => void
}

/**
 * A player to like or skip. Drag it right to like and left to skip, with a finger or a mouse.
 * The buttons and arrow keys beside it do the same, for anyone who can't or doesn't want to drag.
 */
export function SwipeCard({ candidate, isRandom, leaving, onSwipe, onLeft }: SwipeCardProps) {
  const { t } = useTranslation()
  const card = useRef<HTMLDivElement>(null)
  const drag = useRef<{ pointer: number; x: number; y: number; dx: number; dy: number } | null>(
    null,
  )
  const onLeftRef = useRef(onLeft)
  useEffect(() => {
    onLeftRef.current = onLeft
  })

  function place(dx: number, dy: number) {
    const element = card.current
    if (!element) return
    element.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 18}deg)`
    element.style.setProperty('--drag', String(Math.max(-1, Math.min(1, dx / DRAG_TO_DECIDE))))
  }

  function settle() {
    const element = card.current
    if (!element) return
    const from = element.style.transform
    place(0, 0)
    if (!prefersLessMotion() && from) {
      element.animate([{ transform: from }, { transform: 'none' }], {
        duration: 320,
        easing: 'cubic-bezier(0.2, 1.4, 0.4, 1)',
      })
    }
  }

  // Flies off the way the player chose, from wherever it was dragged to.
  useEffect(() => {
    const element = card.current
    if (!leaving || !element) return
    if (prefersLessMotion()) {
      onLeftRef.current()
      return
    }
    const direction = leaving === 'like' ? 1 : -1
    const { dx = 0, dy = 0 } = drag.current ?? {}
    drag.current = null
    element.style.setProperty('--drag', String(direction))
    const flight = element.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) rotate(${dx / 18}deg)`, opacity: 1 },
        {
          transform: `translate(${direction * (window.innerWidth * 0.6 + 200)}px, ${dy - 40}px) rotate(${direction * 28}deg)`,
          opacity: 0,
        },
      ],
      { duration: 380, easing: 'cubic-bezier(0.4, 0, 0.9, 0.6)', fill: 'forwards' },
    )
    let finished = false
    const finish = () => {
      if (finished) return
      finished = true
      onLeftRef.current()
    }
    flight.onfinish = finish
    // If the animation is interrupted, the card still has to go.
    const fallback = setTimeout(finish, 600)
    return () => {
      clearTimeout(fallback)
      flight.onfinish = null
    }
  }, [leaving])

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (leaving || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, dy: 0 }
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current
    if (!current || current.pointer !== event.pointerId || leaving) return
    current.dx = event.clientX - current.x
    current.dy = (event.clientY - current.y) * 0.25
    place(current.dx, current.dy)
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current
    if (!current || current.pointer !== event.pointerId || leaving) return
    if (Math.abs(current.dx) >= DRAG_TO_DECIDE) {
      onSwipe(current.dx > 0 ? 'like' : 'skip')
    } else {
      drag.current = null
      settle()
    }
  }

  function onPointerCancel() {
    if (leaving) return
    drag.current = null
    settle()
  }

  return (
    <div
      ref={card}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      // Vertical drags still scroll the page; sideways ones move the card.
      className="relative cursor-grab touch-pan-y select-none [--drag:0] active:cursor-grabbing"
    >
      <figure className={cn(portraitFrame, 'pointer-events-none')}>
        <AvatarPicture avatar={findAvatar(candidate.avatarId)} playerId={candidate.id} />
        <figcaption className={cn(portraitCaption, 'pt-16')}>
          <span className="block text-2xl">{candidate.username}</span>
          <PlayerFacts
            player={candidate}
            languages={candidate.languages}
            sharesLanguage={candidate.sharesLanguage}
            tone="dark"
            className="mt-2 font-sans text-base font-normal"
          />
        </figcaption>

        {isRandom && (
          <span className="absolute top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-velvet-950/80 px-3 py-1 font-sans text-sm font-semibold whitespace-nowrap text-champagne ring-1 ring-champagne/40">
            <Shuffle aria-hidden className="size-4" />
            {t('discover.deck.randomPick')}
          </span>
        )}

        {/* Stamps that show which way a drag is heading. */}
        <span
          aria-hidden
          style={{ opacity: 'clamp(0, var(--drag), 1)' }}
          className="absolute top-6 left-5 inline-flex -rotate-6 items-center gap-1.5 rounded-control border-2 border-champagne bg-crimson/90 px-3 py-1 text-xl font-semibold tracking-[0.12em] text-white uppercase shadow-card"
        >
          <Heart aria-hidden className="size-5" />
          {t('discover.deck.like')}
        </span>
        <span
          aria-hidden
          style={{ opacity: 'clamp(0, calc(var(--drag) * -1), 1)' }}
          className="absolute top-6 right-5 inline-flex rotate-6 items-center gap-1.5 rounded-control border-2 border-velvet-200 bg-velvet-950/85 px-3 py-1 text-xl font-semibold tracking-[0.12em] text-white uppercase"
        >
          <X aria-hidden className="size-5" />
          {t('discover.deck.skip')}
        </span>
      </figure>
    </div>
  )
}
