import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'quiet'
export type ButtonSize = 'md' | 'sm'

export interface ButtonStyleOptions {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
}

const variants: Record<ButtonVariant, string> = {
  // Ruby into burgundy, with a faint satin light and a gold hairline. It deepens on hover.
  primary: cn(
    'gloss relative isolate overflow-hidden passion-gradient bg-size-[200%_100%] bg-left text-white shadow-glow ring-1 ring-champagne/25 ring-inset',
    'hover:bg-right hover:shadow-glow-lg active:scale-[0.98]',
  ),
  // A quiet outline on the dark background, and a ruby outline inside ivory cards.
  secondary: cn(
    'bg-white/6 text-velvet-100 ring-1 ring-velvet-200/40 backdrop-blur-md hover:bg-white/12 hover:ring-velvet-200/70 active:scale-[0.98]',
    'on-ivory:bg-transparent on-ivory:text-crimson on-ivory:ring-crimson/35 on-ivory:backdrop-blur-none on-ivory:hover:bg-ivory-tint on-ivory:hover:ring-crimson/60',
  ),
  quiet: 'underline-offset-4 hover:underline',
}

// Both sizes meet the 44px minimum touch target.
const sizes: Record<ButtonSize, string> = {
  md: 'min-h-13 px-7 text-base',
  sm: 'min-h-11 px-5 text-[0.9375rem]',
}

export function buttonStyles({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
}: ButtonStyleOptions = {}): string {
  return cn(
    'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-sans font-semibold tracking-[0.01em] transition duration-200 ease-out select-none',
    'disabled:pointer-events-none disabled:not-aria-busy:opacity-50 disabled:not-aria-busy:grayscale',
    variants[variant],
    sizes[size],
    fullWidth && 'w-full',
  )
}
