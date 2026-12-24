import { useId, useState } from 'react'
import { useNavigate } from 'react-router'
import { LoadFailure } from '@/components/LoadFailure'
import { Alert } from '@/components/ui/Alert'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmButton } from '@/components/ui/ConfirmButton'
import { useDiscovery } from '@/hooks/useDiscovery'
import { useFeatures } from '@/hooks/useFeatures'
import {
  currentInteraction,
  useInteractions,
  type InteractionsState,
} from '@/hooks/useInteractions'
import { useNow } from '@/hooks/useNow'
import { useTranslation, type Translation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { formatDeadline, formatTimeUntil } from '@/lib/dates'
import { roomPath, talkPath } from '@/routes/paths'
import type { Match } from '@/services/discovery'
import type { Failure, Result } from '@/services/failures'
import type { Features } from '@/services/features'
import {
  acceptInteraction,
  cancelInteraction,
  declineInteraction,
  endInteraction,
  INTERACTION_KINDS,
  isOpen,
  isRoomKind,
  requestInteraction,
  type Interaction,
  type InteractionKind,
  type Outcome,
} from '@/services/interactions'
import { kindIcons } from './interactionIcons'

/** How long a player waits to ask again after being told "not now". The database says the same. */
const COOLDOWN = 60 * 60_000

/** What two matched players can do together, each needing a yes from both. */
export function InteractionOptions({ match }: { match: Match }) {
  const { t } = useTranslation()
  const { state, refresh } = useInteractions()
  const { features } = useFeatures()
  const headingId = useId()

  if (state.status === 'unavailable') return null

  const kinds = INTERACTION_KINDS.filter((kind) => isOffered(kind, features, state, match.id))

  return (
    <section aria-labelledby={headingId} className="grid gap-4">
      <div>
        <h2 id={headingId} className="font-display text-2xl font-semibold text-white">
          {t('interactions.heading')}
        </h2>
        <p className="mt-1 text-velvet-200">{t('interactions.intro')}</p>
      </div>
      {state.status === 'failed' ? (
        <LoadFailure
          message={t('interactions.loadFailed', { reason: state.message })}
          onRetry={() => void refresh()}
        />
      ) : (
        <ul className={cn('grid gap-4', kinds.length > 3 ? 'md:grid-cols-2' : 'xl:grid-cols-3')}>
          {kinds.map((kind) => (
            <li key={kind}>
              <InteractionOption
                match={match}
                kind={kind}
                loading={state.status === 'loading'}
                interaction={currentInteraction(state, match.id, kind)}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

/**
 * Whether to show a kind. Tic-tac-toe is shown while it's switched on, or while there's one going
 * on to end, or a request to answer, which a match may have made before it was switched off.
 */
function isOffered(
  kind: InteractionKind,
  features: Features | null,
  state: InteractionsState,
  matchId: string,
): boolean {
  if (kind !== 'tic_tac_toe') return true
  if (features?.ticTacToe) return true
  const latest = currentInteraction(state, matchId, kind)
  return latest !== null && isOpen(latest)
}

type Action = 'ask' | 'accept' | 'decline' | 'cancel'

export interface InteractionOptionProps {
  match: Match
  kind: InteractionKind
  loading: boolean
  /** The open one, or else the latest. */
  interaction: Interaction | null
  /** Whether to move focus to its button as it appears, such as after ending what it replaces. */
  autoFocus?: boolean
  /** Said first, such as why nothing can be sent on the screen it's on. */
  note?: string | null
  /** Without its name and description, where the screen already says what it is. */
  compact?: boolean
}

export function InteractionOption({
  match,
  kind,
  loading,
  interaction,
  autoFocus = false,
  note = null,
  compact = false,
}: InteractionOptionProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { refresh } = useInteractions()
  const discovery = useDiscovery()
  const now = useNow()
  const titleId = useId()
  const [busy, setBusy] = useState<Action | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  // The buttons replace each other, so focus moves along with them once the player has acted.
  const [acted, setActed] = useState(autoFocus)

  const username = match.player.username
  const Icon = kindIcons[kind]

  // A request can run out while the screen is open.
  const isExpired = interaction?.status === 'pending' && Date.parse(interaction.expiresAt) <= now
  const open = interaction && isOpen(interaction) && !isExpired ? interaction : null
  const last = interaction && !open ? interaction : null

  // Told "not now", the player waits a while before asking again.
  const askAgainAt =
    last?.status === 'declined' && last.isMine && last.closedAt
      ? Date.parse(last.closedAt) + COOLDOWN
      : 0
  const coolingDown = askAgainAt > now

  /** Where the interaction goes on, once it has started. */
  function placeOf(roomId: string | null): string | null {
    if (isRoomKind(kind)) return roomId && roomPath(roomId)
    return talkPath(match.id, kind)
  }

  async function run(action: Action, work: () => Promise<Failure | null | Result<Outcome>>) {
    setBusy(action)
    setProblem(null)
    const result = await work()
    const failure = result && 'failure' in result ? result.failure : result
    setBusy(null)
    setActed(true)

    if (failure) {
      setProblem(failure.message)
      // The match may have gone, such as after a block.
      if (failure.code === 'match_not_found' || failure.code === 'discovery_unavailable') {
        void discovery.refresh()
      }
    } else if (result && 'data' in result && result.data?.status === 'accepted') {
      // Accepting, or asking for what the other player had already asked for, starts it.
      const place = placeOf(result.data.roomId)
      if (place) void navigate(place)
    }
    await refresh()
  }

  const ask = () => run('ask', () => requestInteraction(match.id, kind))

  let statusText: string | null = null
  // By when an incoming request must be answered. The database set it, and refuses a late answer.
  let deadlineText: string | null = null
  let actions
  if (loading) {
    actions = null
  } else if (open?.status === 'pending' && open.isMine) {
    statusText = t('interactions.status.waiting', {
      username,
      date: formatDeadline(open.expiresAt),
      time: formatTimeUntil(open.expiresAt, now),
    })
    actions = (
      <Button
        variant="secondary"
        size="sm"
        autoFocus={acted}
        loading={busy === 'cancel'}
        disabled={busy !== null}
        onClick={() => void run('cancel', () => cancelInteraction(open.id))}
      >
        {t('interactions.actions.cancel')}
      </Button>
    )
  } else if (open?.status === 'pending') {
    statusText = t(`interactions.kinds.${kind}.incoming`, { username })
    deadlineText = t('interactions.status.answerBy', {
      date: formatDeadline(open.expiresAt),
      time: formatTimeUntil(open.expiresAt, now),
    })
    actions = (
      <>
        <Button
          size="sm"
          autoFocus={acted}
          loading={busy === 'accept'}
          disabled={busy !== null}
          onClick={() => void run('accept', () => acceptInteraction(open.id))}
        >
          {t('interactions.actions.accept')}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          loading={busy === 'decline'}
          disabled={busy !== null}
          onClick={() => void run('decline', () => declineInteraction(open.id))}
        >
          {t('interactions.actions.decline')}
        </Button>
      </>
    )
  } else if (open) {
    const place = placeOf(open.roomId)
    statusText = t(`interactions.kinds.${kind}.accepted`)
    actions = (
      <>
        {place && (
          <ButtonLink to={place} size="sm" autoFocus={acted}>
            {t(`interactions.kinds.${kind}.open`)}
          </ButtonLink>
        )}
        <div className="basis-full">
          <ConfirmButton
            label={t(`interactions.kinds.${kind}.end`)}
            question={t(`interactions.kinds.${kind}.endQuestion`)}
            confirmLabel={t('interactions.actions.confirmEnd')}
            keepLabel={t('interactions.actions.keep')}
            onConfirm={async () => {
              const failure = await endInteraction(open.id)
              if (failure) setProblem(failure.message)
              // The Ask button takes the End button's place: focus goes to it.
              else setActed(true)
              await refresh()
            }}
          />
        </div>
      </>
    )
  } else {
    statusText = last && closedText(t, last, isExpired, username)
    // Earlier messages can still be read once it has ended.
    const history = !isRoomKind(kind) && last?.acceptedAt ? talkPath(match.id, kind) : null
    actions = (
      <>
        <Button
          size="sm"
          autoFocus={acted}
          loading={busy === 'ask'}
          disabled={busy !== null || coolingDown}
          onClick={() => void ask()}
        >
          {t(`interactions.kinds.${kind}.ask`)}
        </Button>
        {history && (
          <ButtonLink to={history} variant="secondary" size="sm">
            {t(`interactions.kinds.${kind}.open`)}
          </ButtonLink>
        )}
      </>
    )
  }

  const unread = interaction && interaction.unreadCount > 0 ? interaction.unreadCount : 0

  return (
    <Card
      role="group"
      aria-labelledby={titleId}
      aria-busy={loading}
      className={cn('grid h-full content-start', compact ? 'gap-3 p-4 sm:p-5' : 'gap-4')}
    >
      <div className={cn('flex items-start gap-3', compact && 'sr-only')}>
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-wine text-champagne ring-1 ring-champagne/30">
          <Icon aria-hidden className="size-5" />
        </span>
        <div className="min-w-0">
          <h3 id={titleId} className="font-display text-xl font-semibold">
            {t(`interactions.kinds.${kind}.name`)}
          </h3>
          <p className="text-sm text-ink-muted">{t(`interactions.kinds.${kind}.description`)}</p>
        </div>
      </div>

      {/* Read out when it changes, such as when the other player answers. */}
      <div aria-live="polite" className="grid gap-1 empty:hidden">
        {note && <p className="font-semibold wrap-anywhere text-wine">{note}</p>}
        {statusText && <p className="font-semibold wrap-anywhere">{statusText}</p>}
        {deadlineText && <p className="text-sm text-ink-muted">{deadlineText}</p>}
        {coolingDown && !open && (
          <p className="text-sm text-ink-muted">
            {t('interactions.status.askAgainAt', {
              time: formatTimeUntil(new Date(askAgainAt).toISOString(), now),
            })}
          </p>
        )}
        {unread > 0 && (
          <p className="justify-self-start rounded-full bg-crimson px-2.5 py-0.5 text-sm font-bold text-white">
            {t('interactions.list.unread', { count: unread })}
          </p>
        )}
      </div>

      {problem && <Alert>{problem}</Alert>}
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </Card>
  )
}

/** How a request or interaction that's over ended. */
function closedText(
  t: Translation['t'],
  last: Interaction,
  isExpired: boolean,
  username: string,
): string {
  if (isExpired || last.status === 'expired') return t('interactions.status.expired')
  switch (last.status) {
    case 'declined':
      return last.isMine
        ? t('interactions.status.declinedByThem', { username })
        : t('interactions.status.declinedByMe')
    case 'cancelled':
      if (last.closedByMe) return t('interactions.status.cancelledByMe')
      return last.isMine
        ? t('interactions.status.ended')
        : t('interactions.status.cancelledByThem', { username })
    default:
      return last.closedByMe
        ? t('interactions.status.endedByMe')
        : t('interactions.status.endedByThem', { username })
  }
}
