/**
 * Whether the device asks for less motion. The few transitions the app has (a screen settling in,
 * a card turning over, a swiped card leaving) are skipped then, and the same screens are drawn
 * standing still.
 */
export function prefersLessMotion(): boolean {
  return (
    typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}
