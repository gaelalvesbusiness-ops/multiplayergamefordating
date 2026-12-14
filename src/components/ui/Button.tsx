import { LoaderCircle } from 'lucide-react'
import { useRef, type ComponentProps } from 'react'
import { Link } from 'react-router'
import { useKeepFocus } from '@/hooks/useKeepFocus'
import { cn } from '@/lib/cn'
import { burstFromPress } from '@/lib/effects'
import { buttonStyles, type ButtonStyleOptions } from './buttonStyles'

type ButtonProps = Omit<ComponentProps<'button'>, 'ref'> &
  ButtonStyleOptions & {
    /** Shows a spinner and stops further presses. */
    loading?: boolean
  }

export function Button({
  variant,
  size,
  fullWidth,
  className,
  type = 'button',
  loading = false,
  disabled,
  children,
  onClick,
  ...props
}: ButtonProps) {
  const ref = useRef<HTMLButtonElement>(null)
  // A button that can't be pressed for a moment loses focus. It gets it back afterwards.
  useKeepFocus(ref, loading || !!disabled)

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={cn(buttonStyles({ variant, size, fullWidth }), className)}
      onClick={(event) => {
        // A little burst of hearts from every main button.
        if ((variant ?? 'primary') === 'primary') burstFromPress(event)
        onClick?.(event)
      }}
      {...props}
    >
      {loading && <LoaderCircle aria-hidden className="size-5 animate-spin" />}
      {/*
        Its own element, so the spinner has something to go in front of even when a browser
        translator has swapped the words out. A new label is drawn afresh, so it gets translated
        too. `contents` keeps icons and words spaced as before.
      */}
      <span key={typeof children === 'string' ? children : undefined} className="contents">
        {children}
      </span>
    </button>
  )
}

type ButtonLinkProps = ComponentProps<typeof Link> & ButtonStyleOptions

/** A link to another screen that looks like a button. */
export function ButtonLink({
  variant,
  size,
  fullWidth,
  className,
  onClick,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={cn(buttonStyles({ variant, size, fullWidth }), className)}
      onClick={(event) => {
        if ((variant ?? 'primary') === 'primary') burstFromPress(event)
        onClick?.(event)
      }}
      {...props}
    />
  )
}
