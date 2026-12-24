import { useId, type ComponentProps, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface TextFieldProps extends ComponentProps<'input'> {
  label: string
  hint?: string
  error?: string
  /** A control shown inside the right edge of the input. */
  trailing?: ReactNode
}

/** Labelled text input. Use it inside a Card. An error message replaces the hint. */
export function TextField({
  label,
  hint,
  error,
  trailing,
  id,
  className,
  ...props
}: TextFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const messageId = `${inputId}-message`
  const message = error ?? hint

  return (
    <div className={className}>
      <label htmlFor={inputId} className="block font-semibold text-ink">
        {label}
      </label>
      {/* text-base keeps the font at 16px, which stops iOS Safari zooming in on focus. */}
      <div className="relative mt-1.5">
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={cn(
            'h-13 w-full min-w-0 appearance-none rounded-control border-[1.5px] bg-ivory px-4 text-base text-ink transition placeholder:text-ink-muted',
            'focus:bg-ivory-tint disabled:cursor-not-allowed disabled:bg-ivory-tint disabled:opacity-60',
            error ? 'border-heart' : 'border-field hover:border-crimson/70 focus:border-crimson',
            // Without this, iOS centres the value of date inputs.
            '[&::-webkit-date-and-time-value]:text-left',
            trailing ? 'pr-14' : null,
          )}
          {...props}
        />
        {trailing && <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>}
      </div>
      {message && (
        <p
          id={messageId}
          className={cn('mt-1.5 text-sm', error ? 'font-semibold text-heart' : 'text-ink-muted')}
        >
          {message}
        </p>
      )}
    </div>
  )
}
