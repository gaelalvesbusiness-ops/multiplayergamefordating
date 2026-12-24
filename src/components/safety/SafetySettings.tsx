import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { LoadFailure } from '@/components/LoadFailure'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useDiscovery } from '@/hooks/useDiscovery'
import { useTranslation } from '@/hooks/useTranslation'
import { findAvatar } from '@/lib/avatars'
import { cn } from '@/lib/cn'
import { formatDate } from '@/lib/dates'
import type { Result } from '@/services/failures'
import {
  getBlockedPlayers,
  getMyReports,
  unblockPlayer,
  type BlockedPlayer,
  type ReportStatus,
  type SentReport,
} from '@/services/safety'

type ListState<T> =
  { status: 'loading' } | { status: 'failed'; message: string } | { status: 'ready'; items: T[] }

/** The players this one has blocked, and the reports they've sent. Only they can see either. */
export function SafetySettings() {
  const { t } = useTranslation()
  const headingId = useId()
  const { state } = useDiscovery()

  // Blocking and reporting come with discovery, so neither is here until the database has it.
  if (state.status !== 'ready') return null

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className="font-display text-2xl font-semibold text-white">
        {t('safety.title')}
      </h2>
      <p className="mt-1 text-velvet-200">{t('safety.description')}</p>
      <Card className="mt-4 grid gap-8">
        <BlockedPlayers />
        <Reports />
      </Card>
    </section>
  )
}

function useList<T>(load: () => Promise<Result<T[]>>) {
  const [state, setState] = useState<ListState<T>>({ status: 'loading' })
  const [attempt, setAttempt] = useState(1)

  useEffect(() => {
    let outdated = false
    void load().then(({ data, failure }) => {
      if (outdated) return
      setState(
        failure ? { status: 'failed', message: failure.message } : { status: 'ready', items: data },
      )
    })
    return () => {
      outdated = true
    }
  }, [load, attempt])

  const retry = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((count) => count + 1)
  }, [])

  return { state, setState, retry }
}

function BlockedPlayers() {
  const { t } = useTranslation()
  const headingId = useId()
  const { state, setState, retry } = useList(getBlockedPlayers)
  const [busy, setBusy] = useState<string | null>(null)
  const [message, setMessage] = useState<{ text: string; failed: boolean } | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  async function unblock(player: BlockedPlayer) {
    setBusy(player.id)
    setMessage(null)
    const failure = await unblockPlayer(player.id)
    setBusy(null)
    if (failure) return setMessage({ text: failure.message, failed: true })
    setState((current) =>
      current.status === 'ready'
        ? { status: 'ready', items: current.items.filter((item) => item.id !== player.id) }
        : current,
    )
    setMessage({
      text: t('safety.blocked.unblocked', { username: player.username }),
      failed: false,
    })
    // Their row goes, and its button with it, so focus moves to the top of the list.
    headingRef.current?.focus()
  }

  return (
    <div aria-labelledby={headingId} role="group">
      <h3 ref={headingRef} id={headingId} tabIndex={-1} className="font-semibold outline-none">
        {t('safety.blocked.title')}
      </h3>
      <p className="mt-1 text-sm text-ink-muted">{t('safety.blocked.description')}</p>

      <div className="mt-3">
        {state.status === 'loading' && <p role="status">{t('common.loading')}</p>}
        {state.status === 'failed' && (
          <LoadFailure
            message={t('safety.blocked.loadFailed', { reason: state.message })}
            onRetry={retry}
          />
        )}
        {state.status === 'ready' && state.items.length === 0 && (
          <p className="text-ink-muted">{t('safety.blocked.none')}</p>
        )}
        {state.status === 'ready' && state.items.length > 0 && (
          <ul className="grid gap-2">
            {state.items.map((player) => (
              <li
                key={player.id}
                className="flex flex-wrap items-center gap-3 rounded-control bg-ivory-tint p-3 ring-1 ring-ivory-edge"
              >
                <SmallAvatar avatarId={player.avatarId} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold wrap-anywhere">{player.username}</p>
                  <p className="text-sm text-ink-muted">
                    {t('safety.blocked.since', { date: formatDate(player.blockedAt) })}
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  loading={busy === player.id}
                  disabled={busy !== null && busy !== player.id}
                  aria-label={t('safety.blocked.unblockName', { username: player.username })}
                  onClick={() => void unblock(player)}
                >
                  {t('safety.blocked.unblock')}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p role="status" className="mt-2 text-sm empty:hidden">
        {message && (
          <span className={cn('font-semibold', message.failed ? 'text-heart' : 'text-club')}>
            {message.text}
            {!message.failed && (
              <span className="block font-normal text-ink-muted">{t('safety.blocked.hint')}</span>
            )}
          </span>
        )}
      </p>
    </div>
  )
}

const statusStyles: Record<ReportStatus, string> = {
  open: 'bg-ivory text-ink ring-1 ring-ivory-edge',
  reviewing: 'passion-gradient text-white',
  actioned: 'bg-club/10 text-club',
  dismissed: 'bg-ivory text-ink-muted ring-1 ring-ivory-edge',
}

function Reports() {
  const { t } = useTranslation()
  const headingId = useId()
  const { state, retry } = useList<SentReport>(getMyReports)

  return (
    <div aria-labelledby={headingId} role="group">
      <h3 id={headingId} className="font-semibold">
        {t('safety.reports.title')}
      </h3>
      <p className="mt-1 text-sm text-ink-muted">{t('safety.reports.description')}</p>

      <div className="mt-3">
        {state.status === 'loading' && <p role="status">{t('common.loading')}</p>}
        {state.status === 'failed' && (
          <LoadFailure
            message={t('safety.reports.loadFailed', { reason: state.message })}
            onRetry={retry}
          />
        )}
        {state.status === 'ready' && state.items.length === 0 && (
          <p className="text-ink-muted">{t('safety.reports.none')}</p>
        )}
        {state.status === 'ready' && state.items.length > 0 && (
          <ul className="grid gap-2">
            {state.items.map((report) => (
              <li
                key={report.id}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-control bg-ivory-tint p-3 ring-1 ring-ivory-edge"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-semibold wrap-anywhere">
                    {report.username ?? t('safety.reports.deleted')}
                  </p>
                  <p className="text-sm text-ink-muted">
                    {t(`safety.report.reasons.${report.reason}`)} ·{' '}
                    {t('safety.reports.sentOn', { date: formatDate(report.createdAt) })}
                  </p>
                </div>
                <span
                  className={cn(
                    'rounded-full px-2.5 py-1 text-sm font-semibold',
                    statusStyles[report.status],
                  )}
                >
                  {t(`safety.reports.status.${report.status}`)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function SmallAvatar({ avatarId }: { avatarId: string }) {
  const { t } = useTranslation()
  const avatar = findAvatar(avatarId)
  return avatar ? (
    <img
      src={avatar.src}
      alt={t(avatar.description)}
      className="size-11 shrink-0 rounded-full bg-velvet-900 object-cover ring-2 ring-champagne/60"
    />
  ) : (
    <span aria-hidden className="size-11 shrink-0 rounded-full bg-velvet-800" />
  )
}
