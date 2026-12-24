import { CheckCheck, Check, EyeOff, Flag, Hourglass } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNow } from '@/hooks/useNow'
import { useTranslation } from '@/hooks/useTranslation'
import { findAvatar } from '@/lib/avatars'
import { cn } from '@/lib/cn'
import { formatMessageTime } from '@/lib/dates'
import { prefersLessMotion } from '@/lib/motion'
import {
  reportGameResponse,
  withdrawGameResponse,
  type GameResponse,
} from '@/services/gameResponses'
import { RESPONSE_REPORT_REASONS } from '@/services/safety'
import { ReportForm } from '../safety/ReportForm'
import { Alert } from '../ui/Alert'
import { ConfirmButton } from '../ui/ConfirmButton'

export interface ResponsePlayer {
  id: string
  username: string
  avatarId: string | null
}

interface ResponseListProps {
  responses: GameResponse[]
  me: ResponsePlayer
  partner: ResponsePlayer
  /** A multiple choice's answers, by position: what a choice says. */
  choiceLabel?: (choice: number) => string | undefined
  /** Something changed here (taken back, reported): read the round again. */
  onChange: () => Promise<void> | void
}

/**
 * The answers sent in a round, each beside its author's picture: the player's own on the right,
 * with whether it was delivered, and the other player's on the left. Plain text, exactly as
 * written: never translated, never read as markup. The newest comes into view when it arrives.
 */
export function ResponseList({ responses, me, partner, choiceLabel, onChange }: ResponseListProps) {
  const { t } = useTranslation()
  const now = useNow(60_000)
  const [reporting, setReporting] = useState<string | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const list = useRef<HTMLOListElement>(null)

  // A new answer, from either player, comes into view: the last one, not the page's top.
  const count = responses.length
  useEffect(() => {
    if (count === 0) return
    list.current?.lastElementChild?.scrollIntoView({
      block: 'nearest',
      behavior: prefersLessMotion() ? 'auto' : 'smooth',
    })
  }, [count])

  if (responses.length === 0) return null

  return (
    <div className="grid gap-2">
      {problem && <Alert>{problem}</Alert>}
      <ol ref={list} aria-label={t('responses.listLabel')} className="grid gap-3">
        {responses.map((response) => {
          const author = response.byMe ? me : partner
          const avatar = findAvatar(author.avatarId)
          if (reporting === response.id) {
            return (
              <li key={response.id}>
                <ReportForm
                  player={{ id: partner.id, username: partner.username }}
                  context="response"
                  reasons={RESPONSE_REPORT_REASONS}
                  send={async (report) => {
                    const { failure } = await reportGameResponse(
                      response.id,
                      report.reason,
                      report.details,
                    )
                    return failure
                  }}
                  onCancel={() => setReporting(null)}
                  onDone={() => {
                    setReporting(null)
                    void onChange()
                  }}
                />
              </li>
            )
          }
          const choice = response.choice !== null ? choiceLabel?.(response.choice) : undefined
          return (
            <li
              key={response.id}
              className={cn(
                'flex items-end gap-2.5 motion-safe:animate-rise',
                response.byMe && 'flex-row-reverse',
              )}
            >
              {avatar ? (
                <img
                  src={avatar.src}
                  alt=""
                  className="block size-9 shrink-0 rounded-full ring-2 ring-champagne/70 sm:size-10"
                />
              ) : (
                <span
                  aria-hidden
                  className="block size-9 shrink-0 rounded-full card-back sm:size-10"
                />
              )}
              <div
                className={cn(
                  'grid max-w-[min(85%,32rem)] min-w-0 gap-1 rounded-card px-4 py-3 shadow-card',
                  response.byMe
                    ? 'rounded-br-sm bg-wine text-white'
                    : 'rounded-bl-sm bg-ivory-tint text-ink ring-1 ring-ivory-edge',
                )}
              >
                <p
                  className={cn(
                    'text-xs font-semibold tracking-wide uppercase',
                    response.byMe ? 'text-champagne' : 'text-crimson',
                  )}
                >
                  {response.byMe ? t('responses.yourAnswer') : t('responses.partnerAnswer')}
                  <span className="font-normal tracking-normal normal-case">
                    {' · '}
                    {response.byMe ? t('responses.you') : partner.username}
                  </span>
                </p>
                {response.hidden ? (
                  <p className="flex items-start gap-2 text-sm italic">
                    <EyeOff aria-hidden className="mt-0.5 size-4 shrink-0" />
                    {t('responses.hiddenAnswer', { username: partner.username })}
                  </p>
                ) : response.reported ? (
                  <p className="flex items-start gap-2 text-sm italic">
                    <Flag aria-hidden className="mt-0.5 size-4 shrink-0" />
                    {t('responses.reportedAnswer')}
                  </p>
                ) : (
                  <>
                    {choice && <p className="font-display text-lg font-semibold">{choice}</p>}
                    {response.body && (
                      // Text, never markup: React shows it as it was written.
                      <p className="text-base leading-relaxed wrap-anywhere whitespace-pre-wrap">
                        {response.body}
                      </p>
                    )}
                  </>
                )}
                <p
                  className={cn(
                    'flex flex-wrap items-center gap-x-2 text-xs',
                    response.byMe ? 'justify-end text-velvet-100' : 'text-ink-muted',
                  )}
                >
                  <time dateTime={response.sentAt}>{formatMessageTime(response.sentAt, now)}</time>
                  {response.byMe && (
                    <span className="flex items-center gap-1 font-semibold">
                      {response.deliveredAt ? (
                        <>
                          <CheckCheck aria-hidden className="size-3.5 text-champagne" />
                          {t('responses.delivered')}
                        </>
                      ) : (
                        <>
                          <Check aria-hidden className="size-3.5" />
                          {t('responses.sent')}
                        </>
                      )}
                    </span>
                  )}
                </p>
                {response.byMe ? (
                  <div className="-mb-1 text-white [&_button]:text-velvet-100">
                    <ConfirmButton
                      label={t('responses.withdraw')}
                      question={t('responses.withdrawQuestion')}
                      confirmLabel={t('responses.withdrawConfirm')}
                      keepLabel={t('responses.withdrawKeep')}
                      onConfirm={async () => {
                        setProblem(null)
                        const { failure } = await withdrawGameResponse(response.id)
                        if (failure) setProblem(failure.message)
                        await onChange()
                      }}
                    />
                  </div>
                ) : (
                  !response.hidden &&
                  !response.reported && (
                    <button
                      type="button"
                      onClick={() => setReporting(response.id)}
                      className="-mb-1 flex min-h-11 items-center gap-1.5 justify-self-start rounded-control text-sm font-semibold text-ink-muted underline-offset-4 outline-none hover:text-crimson hover:underline focus-visible:ring-4 focus-visible:ring-champagne"
                    >
                      <Flag aria-hidden className="size-4" />
                      {t('responses.report')}
                    </button>
                  )
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** Who still has to answer a round, as a line under it. */
export function PendingResponses({
  pending,
  partnerName,
}: {
  pending: 'none' | 'mine' | 'theirs' | 'both'
  partnerName: string
}) {
  const { t } = useTranslation()
  if (pending === 'none') return null
  return (
    <p
      role="status"
      className="flex items-start gap-2 rounded-control bg-crimson/8 px-3 py-2 font-semibold text-crimson ring-1 ring-crimson/15"
    >
      <Hourglass aria-hidden className="mt-0.5 size-4.5 shrink-0" />
      {pending === 'mine'
        ? t('responses.pending.mine')
        : pending === 'theirs'
          ? `${t('responses.waitingPartner')} (${partnerName})`
          : t('responses.pending.both')}
    </p>
  )
}
