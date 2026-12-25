import { TriangleAlert } from 'lucide-react'
import { useId, useState } from 'react'
import { Button } from './Button'

interface ConfirmButtonProps {
  /** What the button says at first. */
  label: string
  question: string
  /** Something else that happens too, said under the question while it's asked. */
  warning?: string | null
  confirmLabel: string
  keepLabel: string
  onConfirm: () => Promise<void>
  /** The first button's look: a text button by default, or an outlined one. */
  variant?: 'quiet' | 'secondary'
}

/** For things that can't be undone: pressing the button asks before doing it. */
export function ConfirmButton({
  label,
  question,
  warning,
  confirmLabel,
  keepLabel,
  onConfirm,
  variant = 'quiet',
}: ConfirmButtonProps) {
  const warningId = useId()
  const [asking, setAsking] = useState(false)
  const [hasAsked, setHasAsked] = useState(false)
  const [busy, setBusy] = useState(false)

  if (!asking) {
    return (
      <Button
        variant={variant}
        size="sm"
        // The buttons replace each other, so move focus along with them.
        autoFocus={hasAsked}
        // A text button lines its words up with the text above it.
        className={variant === 'quiet' ? 'sm:-ml-4 sm:justify-self-start' : 'justify-self-start'}
        onClick={() => setAsking(true)}
      >
        {label}
      </Button>
    )
  }

  async function confirm() {
    setBusy(true)
    await onConfirm()
    setBusy(false)
    setAsking(false)
    setHasAsked(true)
  }

  return (
    <div role="group" aria-label={question} aria-describedby={warning ? warningId : undefined}>
      <p className="font-semibold">{question}</p>
      {warning && (
        <p
          id={warningId}
          className="mt-2 flex items-start gap-2 rounded-control bg-crimson/10 px-3 py-2 text-sm font-semibold text-crimson ring-1 ring-crimson/20"
        >
          <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          {warning}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-3">
        <Button size="sm" loading={busy} onClick={() => void confirm()}>
          {confirmLabel}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          autoFocus
          disabled={busy}
          onClick={() => {
            setAsking(false)
            setHasAsked(true)
          }}
        >
          {keepLabel}
        </Button>
      </div>
    </div>
  )
}
