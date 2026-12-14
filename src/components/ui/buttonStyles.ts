import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'quiet'
export type ButtonSize = 'md' | 'sm'

export interface ButtonStyleOptions {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
}

const variants: Record<ButtonVariant, string> = {
  // A glossy, glowing gradient, with a glint that sweeps across on hover.
  primary: cn(
    'gloss relative isolate overflow-hidden passion-gradient bg-size-[200%_100%] bg-left text-white shadow-glow ring-1 ring-white/25 [text-shadow:0_1px_2px_rgb(90_0_25/0.45)] ring-inset',
    'hover:-translate-y-0.5 hover:bg-right hover:shadow-glow-lg active:translate-y-0 active:scale-[0.98]',
    'after:pointer-events-none after:absolute after:inset-y-0 after:-left-3/4 after:w-1/2 after:-skew-x-20 after:bg-linear-to-r after:from-transparent after:via-white/35 after:to-transparent after:transition-[left] after:duration-700 hover:after:left-[125%]',
  ),
  // Frosted glass on the ruby background, and a red outline inside white cards.
  secondary: cn(
    'bg-white/12 text-white ring-1 ring-white/35 backdrop-blur-md hover:-translate-y-0.5 hover:bg-white/20 hover:ring-white/60 active:translate-y-0 active:scale-[0.98]',
    'on-ivory:bg-ivory on-ivory:text-crimson on-ivory:ring-2 on-ivory:ring-crimson/25 on-ivory:backdrop-blur-none on-ivory:hover:bg-ivory-tint on-ivory:hover:ring-crimson/50',
  ),
  quiet: 'underline-offset-4 hover:underline',
}

// Both sizes meet the 44px minimum touch target.
const sizes: Record<ButtonSize, string> = {
  md: 'min-h-13 px-7 text-lg',
  sm: 'min-h-11 px-5 text-base',
}

export function buttonStyles({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
}: ButtonStyleOptions = {}): string {
  return cn(
    'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-display font-bold transition-all duration-300 select-none',
    'disabled:pointer-events-none disabled:not-aria-busy:opacity-50 disabled:not-aria-busy:grayscale',
    variants[variant],
    sizes[size],
    fullWidth && 'w-full',
  )
}
