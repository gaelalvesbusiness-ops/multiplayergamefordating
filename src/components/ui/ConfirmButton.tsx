import { useState } from 'react'
import { Button } from './Button'

interface ConfirmButtonProps {
  /** What the button says at first. */
  label: string
  question: string
  confirmLabel: string
  keepLabel: string
  onConfirm: () => Promise<void>
}

/** For things that can't be undone: pressing the button asks before doing it. */
export function ConfirmButton({
  label,
  question,
  confirmLabel,
  keepLabel,
  onConfirm,
}: ConfirmButtonProps) {
  const [asking, setAsking] = useState(false)
  const [hasAsked, setHasAsked] = useState(false)
  const [busy, setBusy] = useState(false)

  if (!asking) {
    return (
      <Button
        variant="quiet"
        size="sm"
        // The buttons replace each other, so move focus along with them.
        autoFocus={hasAsked}
        className="sm:-ml-4 sm:justify-self-start"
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
    <div role="group" aria-label={question}>
      <p className="font-semibold">{question}</p>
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
