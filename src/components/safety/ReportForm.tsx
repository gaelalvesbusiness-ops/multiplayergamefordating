import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Checkbox } from '@/components/ui/Checkbox'
import { useTranslation } from '@/hooks/useTranslation'
import { formatNumber } from '@/i18n/translate'
import { cn } from '@/lib/cn'
import {
  blockPlayer,
  MAX_REPORT_DETAILS,
  REPORT_REASONS,
  reportPlayer,
  type ReportContext,
  type ReportReason,
} from '@/services/safety'
import type { Failure } from '@/services/failures'

interface ReportFormProps {
  player: { id: string; username: string }
  context: ReportContext
  /** The reasons to choose from. The usual ones unless given. */
  reasons?: readonly ReportReason[]
  /**
   * Sends the report some other way than report_player(), when what's reported has its own
   * function: a view-once photo, which the report then keeps for moderators.
   */
  send?: (report: { reason: ReportReason; details: string }) => Promise<Failure | null>
  /** What's reported, when it's something the player saw rather than the player: a question. */
  heading?: { title: string; intro: string }
  onCancel: () => void
  /** The report has been sent. `blocked` says whether the player was blocked too. */
  onDone: (outcome: { blocked: boolean }) => void
  className?: string
}

/**
 * Reports a player to the people who look after the game. Only they can read it: the player
 * reported isn't told, and can't find out who sent it.
 */
export function ReportForm({
  player,
  context,
  reasons = REPORT_REASONS,
  send: sendReport,
  heading,
  onCancel,
  onDone,
  className,
}: ReportFormProps) {
  const { t } = useTranslation()
  const id = useId()
  const [reason, setReason] = useState<ReportReason | null>(null)
  const [details, setDetails] = useState('')
  const [alsoBlock, setAlsoBlock] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [reasonMissing, setReasonMissing] = useState(false)

  // The form replaces the button that opened it, so move here for keyboards and screen readers.
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => headingRef.current?.focus(), [])

  // Escape leaves, as Cancel does, unless it's already being sent.
  function onKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key !== 'Escape' || event.defaultPrevented || busy) return
    event.preventDefault()
    onCancel()
  }

  async function send(event: FormEvent) {
    event.preventDefault()
    if (!reason) {
      setReasonMissing(true)
      document.getElementById(`${id}-reason-${reasons[0]}`)?.focus()
      return
    }
    setBusy(true)
    setProblem(null)
    const failure = sendReport
      ? await sendReport({ reason, details })
      : await reportPlayer({ playerId: player.id, reason, details, context })
    // Already reported still means the team knows; blocking can go ahead.
    if (failure && failure.code !== 'already_reported') {
      setBusy(false)
      setProblem(failure.message)
      return
    }
    if (alsoBlock) {
      const blockFailure = await blockPlayer(player.id)
      if (blockFailure) {
        setBusy(false)
        setProblem(blockFailure.message)
        return
      }
    }
    setBusy(false)
    onDone({ blocked: alsoBlock })
  }

  return (
    <Card className={cn('motion-safe:animate-rise', className)}>
      <form
        noValidate
        onSubmit={(event) => void send(event)}
        onKeyDown={onKeyDown}
        className="grid gap-5"
      >
        <div>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="font-display text-2xl font-semibold wrap-anywhere outline-none"
          >
            {heading?.title ?? t('safety.report.title', { username: player.username })}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            {heading?.intro ?? t('safety.report.intro', { username: player.username })}
          </p>
        </div>

        <fieldset aria-describedby={reasonMissing ? `${id}-reason-error` : undefined}>
          <legend className="font-semibold">{t('safety.report.reason')}</legend>
          <div className="mt-2 grid gap-1.5">
            {reasons.map((option) => (
              <label
                key={option}
                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-control border-[1.5px] border-field px-3 py-2 transition hover:border-crimson/70 has-checked:border-crimson has-checked:bg-crimson/6"
              >
                <input
                  id={`${id}-reason-${option}`}
                  type="radio"
                  name={`${id}-reason`}
                  value={option}
                  checked={reason === option}
                  onChange={() => {
                    setReason(option)
                    setReasonMissing(false)
                  }}
                  className="size-5 shrink-0 cursor-pointer accent-crimson"
                />
                <span>{t(`safety.report.reasons.${option}`)}</span>
              </label>
            ))}
          </div>
          {reasonMissing && (
            <p id={`${id}-reason-error`} className="mt-2 text-sm font-semibold text-heart">
              {t('safety.report.chooseReason')}
            </p>
          )}
        </fieldset>

        <div>
          <label htmlFor={`${id}-details`} className="block font-semibold">
            {t('safety.report.details')}
          </label>
          <textarea
            id={`${id}-details`}
            value={details}
            maxLength={MAX_REPORT_DETAILS}
            rows={3}
            aria-describedby={`${id}-details-hint`}
            onChange={(event) => setDetails(event.target.value)}
            className="mt-1.5 w-full min-w-0 rounded-control border-[1.5px] border-field bg-ivory px-4 py-3 text-base text-ink transition hover:border-crimson/70 focus:border-crimson focus:bg-ivory-tint"
          />
          <p id={`${id}-details-hint`} className="mt-1 text-sm text-ink-muted">
            {t('safety.report.detailsHint', { count: formatNumber(MAX_REPORT_DETAILS) })}
          </p>
        </div>

        <Checkbox
          label={t('safety.report.alsoBlock', { username: player.username })}
          checked={alsoBlock}
          onChange={(event) => setAlsoBlock(event.target.checked)}
        />

        <p className="text-sm text-ink-muted">{t('safety.report.emergency')}</p>

        {problem && <Alert>{problem}</Alert>}

        <div className="flex flex-wrap gap-3">
          <Button type="submit" loading={busy}>
            {t('safety.report.send')}
          </Button>
          <Button variant="secondary" disabled={busy} onClick={onCancel}>
            {t('safety.report.cancel')}
          </Button>
        </div>
      </form>
    </Card>
  )
}
