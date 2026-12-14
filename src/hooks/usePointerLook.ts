import { useEffect, type RefObject } from 'react'
import { followsPointer } from '@/lib/effects'

/**
 * Lets a decorative scene follow the mouse around the screen. Sets these on the element, for its
 * styles to use (see look-tilt, look-near, look-far and spotlight in index.css):
 *
 * - `--look-x` and `--look-y`: where the mouse is, from -1 to 1, with 0 the middle of the screen
 * - `--pointer-x` and `--pointer-y`: the same, in pixels from the top left
 * - `--pointer-seen`: 1 while the mouse is over the page, 0 when it leaves
 *
 * Nothing happens on touch screens, or for people who ask for less motion.
 */
export function usePointerLook(ref: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const element = ref.current
    if (!element || !followsPointer()) return

    let frame = 0
    let latest: { x: number; y: number } | null = null

    // At most once a frame, however often the mouse reports.
    const update = () => {
      frame = 0
      if (!latest) return
      const { x, y } = latest
      const { innerWidth: width, innerHeight: height } = window
      element.style.setProperty('--look-x', ((x / width) * 2 - 1).toFixed(3))
      element.style.setProperty('--look-y', ((y / height) * 2 - 1).toFixed(3))
      element.style.setProperty('--pointer-x', `${Math.round(x)}px`)
      element.style.setProperty('--pointer-y', `${Math.round(y)}px`)
      element.style.setProperty('--pointer-seen', '1')
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      latest = { x: event.clientX, y: event.clientY }
      frame ||= requestAnimationFrame(update)
    }

    // Back to rest when the mouse leaves the window.
    const onLeave = (event: PointerEvent) => {
      if (event.relatedTarget) return
      latest = null
      for (const name of ['--look-x', '--look-y']) element.style.removeProperty(name)
      element.style.setProperty('--pointer-seen', '0')
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerout', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerout', onLeave)
      cancelAnimationFrame(frame)
    }
  }, [ref])
}
