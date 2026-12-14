import { Heart, Sparkle } from 'lucide-react'
import { useRef, type CSSProperties } from 'react'
import { usePointerLook } from '@/hooks/usePointerLook'
import { cn } from '@/lib/cn'

/**
 * Hearts that drift up the screen, swaying: where they start, how big (in rem), how slowly they
 * rise and how slowly they sway.
 */
const hearts = [
  { left: 4, size: 1.1, seconds: 26, sway: 5, delay: 0, color: 'text-flame/45' },
  { left: 12, size: 0.65, seconds: 19, sway: 4, delay: 7, color: 'text-champagne/45' },
  { left: 21, size: 1.6, seconds: 31, sway: 6, delay: 3, color: 'text-blush/35' },
  { left: 33, size: 0.8, seconds: 22, sway: 4.5, delay: 12, color: 'text-flame/40' },
  { left: 39, size: 0.55, seconds: 17, sway: 3, delay: 5, color: 'text-champagne/50' },
  { left: 46, size: 1.25, seconds: 28, sway: 5.5, delay: 9, color: 'text-blush/40' },
  { left: 56, size: 0.6, seconds: 18, sway: 3.5, delay: 4, color: 'text-champagne/50' },
  { left: 64, size: 1.4, seconds: 30, sway: 6, delay: 16, color: 'text-flame/40' },
  { left: 73, size: 0.9, seconds: 21, sway: 4, delay: 2, color: 'text-blush/40' },
  { left: 81, size: 1.5, seconds: 33, sway: 5, delay: 15, color: 'text-flame/40' },
  { left: 89, size: 0.75, seconds: 20, sway: 4, delay: 10, color: 'text-champagne/45' },
  { left: 95, size: 1, seconds: 24, sway: 5, delay: 1, color: 'text-blush/40' },
]

/** Gold sparkles that twinkle in place, as a percentage across and down the screen, in rem. */
const sparkles = [
  { left: 9, top: 14, size: 0.9, delay: 0 },
  { left: 86, top: 9, size: 1.1, delay: 1.3 },
  { left: 72, top: 38, size: 0.65, delay: 2.1 },
  { left: 18, top: 52, size: 0.75, delay: 0.7 },
  { left: 94, top: 64, size: 0.9, delay: 2.6 },
  { left: 6, top: 80, size: 0.65, delay: 1.8 },
  { left: 48, top: 92, size: 0.75, delay: 0.4 },
]

/** Soft round lights that wander slowly about. */
const lights = [
  { className: 'top-[16%] left-[8%] size-40 from-blush/20', seconds: 22, delay: 0 },
  { className: 'top-[8%] left-[58%] size-28 from-champagne/15', seconds: 26, delay: 6 },
  { className: 'top-[46%] left-[78%] size-48 from-flame/15', seconds: 30, delay: 11 },
  { className: 'top-[62%] left-[24%] size-32 from-champagne/10', seconds: 24, delay: 3 },
  { className: 'top-[78%] left-[60%] size-36 from-blush/15', seconds: 28, delay: 15 },
]

/** Shooting stars: where each starts, and when. Both cross at the same angle, 20 degrees down. */
const stars = [
  { className: 'top-[10%] -left-[10%]', delay: 3 },
  { className: 'top-[34%] left-[18%]', delay: 9.5 },
]

/**
 * The glowing ruby behind every screen: soft lights that breathe and wander, a light that trails
 * the mouse, hearts drifting up, gold sparkles and the odd shooting star. Decorative, and still for
 * people who ask for less motion.
 */
export function Backdrop() {
  const ref = useRef<HTMLDivElement>(null)
  usePointerLook(ref)

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden velvet-sky"
    >
      <div className="absolute -top-[30rem] -left-[24rem] size-[64rem] rounded-full bg-radial from-crimson/30 to-transparent to-70% motion-safe:animate-glow" />
      <div className="absolute -top-[26rem] -right-[28rem] size-[60rem] rounded-full bg-radial from-scarlet/25 to-transparent to-70% motion-safe:animate-glow motion-safe:[animation-delay:-9s]" />
      <div className="absolute -bottom-[30rem] left-1/2 size-[56rem] -translate-x-1/2 rounded-full bg-radial from-diamond/30 to-transparent to-70%" />

      {lights.map(({ className, seconds, delay }) => (
        <div
          key={className}
          style={{ animationDuration: `${seconds}s`, animationDelay: `-${delay}s` }}
          className={cn(
            'absolute rounded-full bg-radial to-transparent to-70% motion-safe:animate-bokeh',
            className,
          )}
        />
      ))}

      <div className="absolute top-0 left-0 size-[40rem] spotlight rounded-full bg-radial from-flame/30 via-crimson/12 to-transparent to-70%" />

      {stars.map(({ className, delay }) => (
        <span
          key={className}
          style={
            {
              '--shoot-x': '70vw',
              '--shoot-y': '25.5vw',
              animationDelay: `${delay}s`,
            } as CSSProperties
          }
          className={cn(
            'absolute h-0.5 w-32 rotate-20 rounded-full bg-linear-to-r from-transparent via-champagne/60 to-white opacity-0 shadow-[0_0_10px_2px_rgb(255_211_138/0.45)] motion-safe:animate-shoot',
            className,
          )}
        />
      ))}

      {sparkles.map(({ left, top, size, delay }) => {
        const style: CSSProperties = {
          left: `${left}%`,
          top: `${top}%`,
          width: `${size}rem`,
          height: `${size}rem`,
          animationDelay: `-${delay}s`,
        }

        return (
          <Sparkle
            key={`${left}-${top}`}
            style={style}
            className="absolute fill-current stroke-0 text-champagne/70 drop-shadow-[0_0_6px_rgb(255_211_138/0.8)] motion-safe:animate-twinkle"
          />
        )
      })}

      {hearts.map(({ left, size, seconds, sway, delay, color }) => (
        <span
          key={left}
          style={{
            left: `${left}%`,
            animationDuration: `${seconds}s`,
            // Negative, so the screen is already full of hearts when the page opens.
            animationDelay: `-${delay}s`,
          }}
          className="absolute -bottom-8 hidden motion-safe:block motion-safe:animate-drift"
        >
          <Heart
            style={{
              width: `${size}rem`,
              height: `${size}rem`,
              animationDuration: `${sway}s`,
              animationDelay: `-${delay}s`,
            }}
            className={cn('fill-current stroke-0 motion-safe:animate-sway', color)}
          />
        </span>
      ))}
    </div>
  )
}
