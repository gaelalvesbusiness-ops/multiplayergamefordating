import { useEffect, useLayoutEffect, useRef } from 'react'
import { SEGMENT_CONTENT, type Segment } from '@/content/truthOrDare'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { prefersLessMotion } from '@/lib/motion'
import { SEGMENT_LOOK } from './segmentStyles'

/** How long a spin takes, from the first movement to the stop. */
export const SPIN_MS = 4800
/** Whole turns before it stops: enough to look like chance. */
const FULL_TURNS = 5
/** The wheel's radius, inside its rim, in the drawing's units. */
const RADIUS = 172

export interface WheelResult {
  /** Changes with every spin: the game and the turn. */
  key: string
  segment: Segment
  /** Where in the segment it stops, between 0 and 1, as the server chose. */
  landing: number
}

interface SpinningWheelProps {
  /** The wheel's segments, in order clockwise from the top. */
  segments: Segment[]
  /** Where the wheel stops. Null before the first spin. */
  result: WheelResult | null
  /**
   * Whether to spin to the result, because it has just been spun. Otherwise the wheel is shown
   * standing where it stopped: on opening the game, or coming back to it.
   */
  spin: boolean
  /** Once it has stopped, or straight away when it doesn't spin. */
  onSettled?: (key: string) => void
  className?: string
}

/**
 * The wheel. It never decides anything: it turns to the segment, and the place in it, that the
 * server chose, so both players' wheels stop in the same place. The pointer, at the top, stays
 * still. With less motion asked for, it stands at the result without turning.
 */
export function SpinningWheel({
  segments,
  result,
  spin,
  onSettled,
  className,
}: SpinningWheelProps) {
  const { t, language } = useTranslation()
  const rotor = useRef<HTMLDivElement>(null)
  /** Where the wheel stands now, in degrees clockwise. Only ever grows while spinning. */
  const rotation = useRef(0)
  /** The spins already shown, so a new render doesn't spin it again. */
  const shown = useRef<string | null>(null)
  const settled = useRef(onSettled)
  useEffect(() => {
    settled.current = onSettled
  })

  const count = segments.length
  const slice = count > 0 ? 360 / count : 360
  // Plain values, so reading the game again (a new list, the same wheel) never stops a spin.
  const layout = segments.join(' ')
  const key = result?.key ?? null
  const landing = result?.landing ?? 0
  const landed = result?.segment ?? null

  // Before the screen is drawn, so it never shows the wheel in the wrong place first.
  useLayoutEffect(() => {
    const element = rotor.current
    if (!element || key === null || landed === null) return
    const order = layout.split(' ')
    const index = order.indexOf(landed)
    if (index < 0) return
    const slice = 360 / order.length
    // The angle, clockwise from the top, of the place it stops; turned so that it's at the top.
    const resting = (360 - (((index + landing) * slice) % 360)) % 360
    const from = rotation.current

    if (shown.current === key || !spin || prefersLessMotion()) {
      const still = from - (((from % 360) + 360) % 360) + resting
      rotation.current = still
      element.style.transform = `rotate(${still}deg)`
      if (shown.current !== key) {
        shown.current = key
        settled.current?.(key)
      }
      return
    }

    shown.current = key
    const base = from - (((from % 360) + 360) % 360)
    const to = base + FULL_TURNS * 360 + resting + (resting < 30 ? 360 : 0)
    rotation.current = to
    element.style.transform = `rotate(${to}deg)`
    const animation = element.animate(
      [
        // A short pull back, then speeding up, then a long slowing down to the stop.
        { transform: `rotate(${from}deg)`, offset: 0, easing: 'cubic-bezier(0.4, 0, 0.6, 1)' },
        {
          transform: `rotate(${from - 14}deg)`,
          offset: 0.06,
          easing: 'cubic-bezier(0.3, 0, 0.12, 1)',
        },
        { transform: `rotate(${to}deg)`, offset: 1 },
      ],
      { duration: SPIN_MS },
    )
    animation.finished.then(
      () => settled.current?.(key),
      // Cancelled: another spin, or the wheel has gone. It already stands at its result.
      () => {},
    )
    return () => {
      // Whatever happens next starts from the result.
      if (animation.playState === 'running') {
        animation.cancel()
        settled.current?.(key)
      }
    }
  }, [key, landed, landing, spin, layout])

  const names = segments.map((segment) => SEGMENT_CONTENT[segment].name[language])

  return (
    <div
      role="img"
      aria-label={t('truthOrDare.wheel.label', { segments: names.join(', ') })}
      className={cn('relative mx-auto aspect-square w-full max-w-[24rem]', className)}
    >
      {/* The rim, with its lights: it stays still. */}
      <svg aria-hidden viewBox="-200 -200 400 400" className="absolute inset-0 size-full">
        <defs>
          <radialGradient id="wheel-rim" cx="50%" cy="40%" r="65%">
            <stop offset="0%" stopColor="#742035" />
            <stop offset="100%" stopColor="#2b0a12" />
          </radialGradient>
        </defs>
        <circle r="198" fill="url(#wheel-rim)" stroke="#d6b77c" strokeWidth="2.5" />
        <circle r="181" fill="none" stroke="#d6b77c" strokeOpacity="0.55" strokeWidth="1.5" />
        {Array.from({ length: Math.max(count, 1) * 2 }, (_, light) => {
          const angle = (light * slice) / 2
          const radians = (angle * Math.PI) / 180
          return (
            <circle
              key={light}
              cx={190 * Math.sin(radians)}
              cy={-190 * Math.cos(radians)}
              r={light % 2 === 0 ? 4 : 2.6}
              fill={light % 2 === 0 ? '#f3dfb2' : '#d6b77c'}
              opacity={light % 2 === 0 ? 1 : 0.7}
            />
          )
        })}
      </svg>

      {/* The part that turns. */}
      <div ref={rotor} className="absolute inset-0 will-change-transform">
        <svg aria-hidden viewBox="-200 -200 400 400" className="size-full">
          <defs>
            <radialGradient id="wheel-depth" r="50%">
              <stop offset="55%" stopColor="#170509" stopOpacity="0" />
              <stop offset="100%" stopColor="#170509" stopOpacity="0.28" />
            </radialGradient>
          </defs>
          {count === 0 ? (
            <circle r={RADIUS} fill="#3d0f1a" />
          ) : (
            segments.map((segment, index) => (
              <WheelSegment
                key={segment}
                segment={segment}
                start={index * slice}
                slice={slice}
                name={SEGMENT_CONTENT[segment].name[language]}
                single={count === 1}
              />
            ))
          )}
          <circle r={RADIUS} fill="url(#wheel-depth)" />
          {/* Lines between the segments, so each stands out. */}
          {count > 1 &&
            segments.map((segment, index) => {
              const radians = (index * slice * Math.PI) / 180
              return (
                <line
                  key={segment}
                  x1={0}
                  y1={0}
                  x2={RADIUS * Math.sin(radians)}
                  y2={-RADIUS * Math.cos(radians)}
                  stroke="#fffaf5"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              )
            })}
          <circle r={RADIUS} fill="none" stroke="#fffaf5" strokeOpacity="0.9" strokeWidth="3" />
        </svg>
      </div>

      {/* The hub, and the pointer, still. */}
      <svg
        aria-hidden
        viewBox="-200 -200 400 400"
        className="pointer-events-none absolute inset-0 size-full"
      >
        <defs>
          <radialGradient id="wheel-hub" cx="40%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#f3dfb2" />
            <stop offset="55%" stopColor="#d6b77c" />
            <stop offset="100%" stopColor="#9c7a3f" />
          </radialGradient>
          <linearGradient id="wheel-pointer" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#f3dfb2" />
            <stop offset="100%" stopColor="#c29a55" />
          </linearGradient>
        </defs>
        <circle r="40" fill="#2b0a12" stroke="#d6b77c" strokeWidth="3" />
        <circle r="30" fill="url(#wheel-hub)" />
        <path
          d="M0 -12 C 6 -5, 10 -1, 0 10 C -10 -1, -6 -5, 0 -12 Z"
          fill="#a3172f"
          transform="translate(0 1)"
        />
        <g filter="drop-shadow(0 3px 3px rgb(20 0 6 / 0.6))">
          <path
            d="M-17 -203 L17 -203 L0 -160 Z"
            fill="url(#wheel-pointer)"
            stroke="#2b0a12"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cy="-197" r="4" fill="#a3172f" />
        </g>
      </svg>
    </div>
  )
}

/** One segment: its colour, its sign near the rim, and its name across it. */
function WheelSegment({
  segment,
  start,
  slice,
  name,
  single,
}: {
  segment: Segment
  start: number
  slice: number
  name: string
  single: boolean
}) {
  const look = SEGMENT_LOOK[segment]
  const Icon = look.icon
  const point = (angle: number) => {
    const radians = (angle * Math.PI) / 180
    return `${RADIUS * Math.sin(radians)} ${-RADIUS * Math.cos(radians)}`
  }
  const large = slice > 180 ? 1 : 0
  const lines = splitLabel(name)
  // Narrower segments, smaller names.
  const fontSize = slice >= 70 ? 17 : slice >= 55 ? 15 : 13
  const lineHeight = fontSize * 1.15
  const firstLine = -98 - ((lines.length - 1) * lineHeight) / 2 + fontSize * 0.35

  return (
    <g>
      {single ? (
        <circle r={RADIUS} fill={look.fill} />
      ) : (
        <path
          d={`M0 0 L${point(start)} A${RADIUS} ${RADIUS} 0 ${large} 1 ${point(start + slice)} Z`}
          fill={look.fill}
        />
      )}
      {/* Turned to the segment's middle: "up" here points out from the centre. */}
      <g transform={`rotate(${start + slice / 2})`}>
        <Icon x={-12} y={-152} width={24} height={24} color={look.text} strokeWidth={2.2} />
        <text
          textAnchor="middle"
          fill={look.text}
          fontSize={fontSize}
          fontWeight={700}
          style={{ fontFamily: 'var(--font-sans)', letterSpacing: '0.01em' }}
        >
          {lines.map((line, index) => (
            <tspan key={index} x={0} y={firstLine + index * lineHeight}>
              {line}
            </tspan>
          ))}
        </text>
      </g>
    </g>
  )
}

/** The longest line a name has on the wheel, in characters, unless a word is longer. */
const LINE_LENGTH = 12

/** A name in lines short enough for a segment: as many words on each as fit. */
function splitLabel(name: string): string[] {
  const lines: string[] = []
  for (const word of name.split(' ')) {
    const last = lines.at(-1)
    if (last !== undefined && last.length + 1 + word.length <= LINE_LENGTH) {
      lines[lines.length - 1] = `${last} ${word}`
    } else {
      lines.push(word)
    }
  }
  return lines
}
