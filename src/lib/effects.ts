/**
 * Little bursts of hearts and sparkles: when a main button is pressed, a card turns over, a turn
 * comes round, a partner arrives or a game ends. They're pure decoration, drawn on a layer above
 * the page that ignores the pointer and is hidden from screen readers. Nothing is drawn for people
 * who ask for less motion.
 */

type Shape = 'heart' | 'sparkle'

/** 24 × 24 outlines, filled with the particle's colour. */
const outlines: Record<Shape, string> = {
  heart:
    'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z',
  sparkle: 'M12 0C13 7 17 11 24 12 17 13 13 17 12 24 11 17 7 13 0 12 7 11 11 7 12 0Z',
}

/**
 * The app's warm colours, from the tokens in src/styles/index.css. Hearts use deep, saturated
 * reds so they show on white cards as well as on the ruby background; sparkles are gold.
 */
export const effectColours = {
  love: ['var(--color-flame)', 'var(--color-crimson)', '#ff2d6f', 'var(--color-wine)'],
  gold: ['var(--color-champagne)', '#ffc24d'],
  question: ['var(--color-diamond)', 'var(--color-flame)', '#d61f9a'],
  challenge: ['var(--color-crimson)', 'var(--color-flame)', 'var(--color-scarlet)'],
}

interface BurstOptions {
  /** How many particles. */
  count?: number
  /** How far they fly, in pixels. */
  distance?: number
  /** Smallest and largest size, in pixels. */
  sizes?: [number, number]
  /** The hearts' colours. Sparkles are always gold. */
  colours?: string[]
  /** How far from the middle they start, in pixels: from the edge of a card, say. */
  startRadius?: number
  /** Milliseconds to wait before the burst. */
  delay?: number
}

export function prefersLessMotion(): boolean {
  return (
    typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/** Whether things on the page may lean and glow towards a mouse: not on touch screens. */
export function followsPointer(): boolean {
  return !prefersLessMotion() && window.matchMedia('(hover: hover) and (pointer: fine)').matches
}

/** How much larger than usual the page is drawn, on big screens: see `html` in index.css. */
function pageScale(): number {
  return parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1
}

let layer: HTMLDivElement | null = null

function effectsLayer(): HTMLDivElement {
  if (layer?.isConnected) return layer

  layer = document.createElement('div')
  layer.setAttribute('aria-hidden', 'true')
  layer.style.cssText = 'position:fixed;inset:0;z-index:60;pointer-events:none;overflow:hidden'
  document.body.append(layer)
  return layer
}

// Callers always pass at least one item.
const pick = <T>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)] as T
const between = (low: number, high: number) => low + Math.random() * (high - low)

function particle(shape: Shape, size: number, colour: string): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('width', String(size))
  svg.setAttribute('height', String(size))
  // A dark edge so it shows on white, and a glow in its own colour so it shines on red.
  svg.style.cssText = `position:absolute;left:0;top:0;color:${colour};filter:drop-shadow(0 1px 2px rgb(70 0 25 / 0.45)) drop-shadow(0 0 ${Math.round(size / 4)}px currentColor);will-change:transform,opacity`

  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', outlines[shape])
  path.setAttribute('fill', 'currentColor')
  svg.append(path)
  return svg
}

/**
 * Where each burst that belongs to a place on the page was made, so that if the page scrolls while
 * it flies (when the browser brings a chosen avatar into view, say) it moves with the page.
 */
const anchored = new Map<HTMLDivElement, { scrollX: number; scrollY: number }>()

function followScroll() {
  for (const [group, { scrollX, scrollY }] of anchored) {
    group.style.translate = `${scrollX - window.scrollX}px ${scrollY - window.scrollY}px`
  }
}

/** A container for one burst's particles. It removes itself when the last one has finished. */
function newGroup(followPage: boolean): HTMLDivElement {
  const group = document.createElement('div')
  group.style.cssText = 'position:absolute;inset:0'
  effectsLayer().append(group)

  if (followPage) {
    if (anchored.size === 0) window.addEventListener('scroll', followScroll, { passive: true })
    anchored.set(group, { scrollX: window.scrollX, scrollY: window.scrollY })
  }
  return group
}

function play(
  group: HTMLDivElement,
  node: SVGSVGElement,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions,
) {
  group.append(node)
  const animation = node.animate(keyframes, { fill: 'both', ...options })
  animation.onfinish = animation.oncancel = () => {
    node.remove()
    if (group.childElementCount > 0) return
    group.remove()
    if (anchored.delete(group) && anchored.size === 0) {
      window.removeEventListener('scroll', followScroll)
    }
  }
}

/** Hearts and gold sparkles that fly out from a point on the screen, then drift up and fade. */
export function burstAt(x: number, y: number, options: BurstOptions = {}): void {
  if (prefersLessMotion()) return

  const { count = 8, colours = effectColours.love, startRadius = 0, delay = 0 } = options
  // Bigger and further on big screens, where the whole page is drawn larger.
  const scale = pageScale()
  const distance = (options.distance ?? 70) * scale
  const sizes = (options.sizes ?? [14, 22]).map((size) => size * scale) as [number, number]

  const group = newGroup(true)
  for (let index = 0; index < count; index++) {
    // One in three is a sparkle.
    const shape: Shape = index % 3 === 2 ? 'sparkle' : 'heart'
    const size = Math.round(between(...sizes) * (shape === 'sparkle' ? 0.85 : 1))
    // Spread evenly round the circle, with a little wobble so it never looks mechanical.
    const angle = (index / count) * Math.PI * 2 + between(-0.35, 0.35)
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
    const reach = distance * between(0.65, 1.1)
    const dx = cos * reach
    const dy = sin * reach - distance * 0.3
    const turn = between(-40, 40)
    const start = `translate(${x + cos * startRadius - size / 2}px, ${y + sin * startRadius - size / 2}px)`

    play(
      group,
      particle(shape, size, pick(shape === 'sparkle' ? effectColours.gold : colours)),
      [
        // Each stage has its own easing: a quick pop outwards, a slow drift, then a fade.
        { transform: `${start} scale(0.3)`, opacity: 0, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' },
        {
          transform: `${start} translate(${dx * 0.55}px, ${dy * 0.55}px) scale(1.15) rotate(${turn / 3}deg)`,
          opacity: 1,
          offset: 0.2,
          easing: 'ease-out',
        },
        {
          transform: `${start} translate(${dx * 0.9}px, ${dy * 0.9 - 10}px) scale(1) rotate(${turn / 1.5}deg)`,
          opacity: 1,
          offset: 0.62,
          easing: 'ease-in',
        },
        {
          transform: `${start} translate(${dx}px, ${dy - 30}px) scale(0.75) rotate(${turn}deg)`,
          opacity: 0,
        },
      ],
      {
        duration: between(950, 1350),
        delay: delay + between(0, 90),
      },
    )
  }
}

/**
 * A burst from the middle of an element, such as a seat. With `fromEdge`, the particles start
 * at its edge and fly outwards, which suits a card.
 */
export function burstFrom(
  element: Element | null,
  { fromEdge = false, ...options }: BurstOptions & { fromEdge?: boolean } = {},
): void {
  if (!element) return
  const { left, top, width, height } = element.getBoundingClientRect()
  const startRadius = fromEdge ? (Math.min(width, height) / 2) * 0.9 : options.startRadius
  burstAt(left + width / 2, top + height / 2, { ...options, startRadius })
}

/** Hearts and sparkles that float up the whole screen, swaying, for the end of a game. */
export function heartsRise(count = 22): void {
  if (prefersLessMotion()) return

  const { innerWidth: width, innerHeight: height } = window
  // These fill the screen, so they stay put when the page scrolls.
  const group = newGroup(false)
  const scale = pageScale()
  for (let index = 0; index < count; index++) {
    const size = Math.round(between(14, 30) * scale)
    const x = between(0.04, 0.96) * width
    const sway = between(-60, 60)
    const turn = between(-30, 30)

    play(
      group,
      particle(
        index % 4 === 3 ? 'sparkle' : 'heart',
        size,
        pick(index % 4 === 3 ? effectColours.gold : [...effectColours.love, 'var(--color-blush)']),
      ),
      [
        { transform: `translate(${x}px, ${height + 20}px) scale(0.6)`, opacity: 0 },
        {
          transform: `translate(${x + sway}px, ${height * 0.6}px) scale(1) rotate(${turn / 2}deg)`,
          opacity: 1,
          offset: 0.3,
        },
        {
          transform: `translate(${x - sway / 2}px, ${height * 0.25}px) scale(1.05) rotate(${turn}deg)`,
          opacity: 0.85,
          offset: 0.7,
        },
        {
          transform: `translate(${x + sway / 3}px, ${-size - 20}px) scale(0.9) rotate(${-turn / 2}deg)`,
          opacity: 0,
        },
      ],
      {
        duration: between(2600, 4200),
        delay: between(0, 1400),
        easing: 'cubic-bezier(0.3, 0.5, 0.5, 1)',
      },
    )
  }
}

/**
 * The burst for a press of a main button: from where the finger or pointer landed, or from the
 * middle of the button when it was pressed with the keyboard.
 */
export function burstFromPress(event: {
  clientX: number
  clientY: number
  detail: number
  currentTarget: Element
}): void {
  const fromKeyboard = event.detail === 0 || (event.clientX === 0 && event.clientY === 0)
  const options: BurstOptions = { count: 9, distance: 70, sizes: [14, 22] }
  if (fromKeyboard) burstFrom(event.currentTarget, options)
  else burstAt(event.clientX, event.clientY, options)
}
