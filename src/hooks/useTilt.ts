import { useEffect, useRef } from 'react'
import { followsPointer } from '@/lib/effects'

/**
 * Makes a card lean towards the mouse while it's over it, with a soft light where the mouse
 * points. Give the card the tilt class, and the ref this returns. It sets `--tilt-x` and `--tilt-y`
 * (from -0.5 to 0.5) and `--glare-x` and `--glare-y` (percentages) while the mouse is over it.
 *
 * Nothing happens on touch screens, or for people who ask for less motion.
 */
export function useTilt<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const element = ref.current
    if (!element || !followsPointer()) return

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const { left, top, width, height } = element.getBoundingClientRect()
      const x = (event.clientX - left) / width
      const y = (event.clientY - top) / height
      element.style.setProperty('--tilt-x', (x - 0.5).toFixed(3))
      element.style.setProperty('--tilt-y', (y - 0.5).toFixed(3))
      element.style.setProperty('--glare-x', `${Math.round(x * 100)}%`)
      element.style.setProperty('--glare-y', `${Math.round(y * 100)}%`)
    }

    // Settles back flat, gently, because the card's transition is still running.
    const onLeave = () => {
      for (const name of ['--tilt-x', '--tilt-y']) element.style.removeProperty(name)
    }

    element.addEventListener('pointermove', onMove)
    element.addEventListener('pointerleave', onLeave)
    return () => {
      element.removeEventListener('pointermove', onMove)
      element.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return ref
}
