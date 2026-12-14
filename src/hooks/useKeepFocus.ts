import { useLayoutEffect, useRef, type RefObject } from 'react'

/**
 * Browsers take focus away from a control while it can't be used. When `paused` ends, this gives
 * focus back to the control that had it, so players who use a keyboard don't lose their place.
 */
export function useKeepFocus(control: RefObject<HTMLElement | null>, paused: boolean) {
  const hadFocus = useRef(false)

  useLayoutEffect(() => {
    if (paused) {
      hadFocus.current = document.activeElement === control.current
    } else if (hadFocus.current) {
      hadFocus.current = false
      if (document.activeElement === document.body) control.current?.focus({ preventScroll: true })
    }
  }, [control, paused])
}
