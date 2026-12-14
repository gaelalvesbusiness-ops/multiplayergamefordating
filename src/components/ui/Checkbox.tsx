import { useId, type ComponentProps } from 'react'

interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type'> {
  label: string
  error?: string
}

/** Labelled checkbox. Use it inside a Card. */
export function Checkbox({ label, error, className, ...props }: CheckboxProps) {
  const errorId = useId()

  return (
    <div className={className}>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-ink">
        <input
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="size-6 shrink-0 cursor-pointer accent-crimson"
          {...props}
        />
        <span>{label}</span>
      </label>
      {error && (
        <p id={errorId} className="mt-1 text-sm font-semibold text-heart">
          {error}
        </p>
      )}
    </div>
  )
}
