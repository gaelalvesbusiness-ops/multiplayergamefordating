import { useLayoutEffect, useState, type RefObject } from 'react'

/** Below this the box keeps a height that still shows a message or two, and the page scrolls. */
const SMALLEST = 136

/** Space between the box and the panel under it, as the layout's gap. */
const GAP = 16

/**
 * On a wide screen the panel is beside the box, so the box reaches down to the window's bottom,
 * less this margin, between these heights. Below the smallest the page scrolls; the largest is
 * what the layout gave before (40rem).
 */
const WIDE_MARGIN = 24
const WIDE_SMALLEST = 320
const WIDE_LARGEST = 640

/**
 * The height that lets a box fill the screen down to a panel kept at the bottom of it (a sticky
 * panel, which says how far from the bottom it sits), so both are in view without scrolling. From
 * `wideFrom`, where the panel is beside the box, the box reaches down to the window's bottom, so
 * its newest message is in view without scrolling the page (it used to run below a 1366 × 768
 * window).
 */
export function useFitToScreen(
  box: RefObject<HTMLElement | null>,
  panel: RefObject<HTMLElement | null>,
  {
    enabled = true,
    wideFrom = '(min-width: 64rem)',
  }: { enabled?: boolean; wideFrom?: string } = {},
): number | undefined {
  const [height, setHeight] = useState<number | undefined>(undefined)

  useLayoutEffect(() => {
    if (!enabled) return
    const wide = window.matchMedia(wideFrom)
    function fit() {
      const top = box.current
      const bottom = panel.current
      if (!top || !bottom) {
        setHeight(undefined)
        return
      }
      // Where the box starts on the page, whatever has been scrolled, and what the panel takes.
      const start = top.getBoundingClientRect().top + window.scrollY
      if (wide.matches) {
        const room = Math.floor(window.innerHeight - start - WIDE_MARGIN)
        setHeight(Math.min(WIDE_LARGEST, Math.max(WIDE_SMALLEST, room)))
        return
      }
      const offset = Number.parseFloat(getComputedStyle(bottom).bottom) || 0
      const room = window.innerHeight - start - GAP - bottom.offsetHeight - offset
      setHeight(Math.max(SMALLEST, Math.floor(room)))
    }
    // An observer tells at once, before the screen is drawn, and then again when the screen turns
    // or the keyboard opens, when the panel changes (a reason shown, other buttons) and when
    // something above the box comes or goes (a notice).
    const observer = new ResizeObserver(fit)
    if (panel.current) observer.observe(panel.current)
    observer.observe(document.body)
    window.addEventListener('resize', fit)
    wide.addEventListener('change', fit)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', fit)
      wide.removeEventListener('change', fit)
    }
  }, [box, panel, enabled, wideFrom])

  return enabled ? height : undefined
}
