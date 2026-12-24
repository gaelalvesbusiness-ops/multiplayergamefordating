import { Grid3x3, Spade } from 'lucide-react'
import { useCallback, useEffect, useId, useState } from 'react'
import { LoadFailure } from '@/components/LoadFailure'
import { Card } from '@/components/ui/Card'
import { useAutoRefresh } from '@/hooks/useAutoRefresh'
import { useInteractions } from '@/hooks/useInteractions'
import { useTranslation, type Translation } from '@/hooks/useTranslation'
import { formatDateTime } from '@/lib/dates'
import type { Match } from '@/services/discovery'
import type { Result } from '@/services/failures'
import { getMatchGameHistory, type FinishedGame } from '@/services/gameHistory'

type HistoryState =
  | { status: 'loading' }
  | { status: 'ready'; games: FinishedGame[] }
  | { status: 'failed'; message: string }
  // The database doesn't keep a history yet.
  | { status: 'missing' }

/** The games the player and their match finished together, newest first. */
export function MatchGameHistory({ match }: { match: Match }) {
  const { t } = useTranslation()
  const headingId = useId()
  // Read again when their interactions change, as when the players leave a game's room. A game
  // finished while they're still in the room shows when they come back, or within a minute.
  const { changes } = useInteractions()
  const [state, setState] = useState<HistoryState>({ status: 'loading' })

  const show = useCallback(({ data, failure }: Result<FinishedGame[] | null>) => {
    if (failure) {
      setState((current) =>
        // A history already shown stays, rather than a failure to refresh it.
        current.status === 'ready' ? current : { status: 'failed', message: failure.message },
      )
      return
    }
    setState(data ? { status: 'ready', games: data } : { status: 'missing' })
  }, [])

  const load = useCallback(async () => {
    show(await getMatchGameHistory(match.id))
  }, [match.id, show])

  useEffect(() => {
    let stale = false
    void getMatchGameHistory(match.id).then((result) => {
      if (!stale) show(result)
    })
    return () => {
      stale = true
    }
  }, [match.id, changes, show])
  useAutoRefresh(load, true)

  if (state.status === 'missing' || state.status === 'loading') return null

  return (
    <section aria-labelledby={headingId} className="grid gap-4">
      <h2 id={headingId} className="font-display text-2xl font-semibold text-white">
        {t('matches.history.title')}
      </h2>
      {state.status === 'failed' ? (
        <LoadFailure
          message={t('matches.history.loadFailed', { reason: state.message })}
          onRetry={() => void load()}
        />
      ) : state.games.length === 0 ? (
        <p className="text-velvet-200">{t('matches.history.empty')}</p>
      ) : (
        <Card className="p-0 sm:p-0">
          <ul className="divide-y divide-ink/10">
            {state.games.map((game) => (
              <FinishedGameRow
                key={`${game.roomId}-${game.round ?? 'cards'}-${game.finishedAt}`}
                game={game}
                username={match.player.username}
                t={t}
              />
            ))}
          </ul>
        </Card>
      )}
    </section>
  )
}

function FinishedGameRow({
  game,
  username,
  t,
}: {
  game: FinishedGame
  username: string
  t: Translation['t']
}) {
  const Icon = game.game === 'tic_tac_toe' ? Grid3x3 : Spade
  const name =
    game.game === 'cards'
      ? t('matches.history.cards')
      : game.round && game.round > 1
        ? t('matches.history.ticTacToeRound', { round: game.round })
        : t('matches.history.ticTacToe')
  return (
    <li className="flex items-center gap-3 px-5 py-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-heart/10 text-heart">
        <Icon aria-hidden className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold wrap-anywhere">{name}</p>
        <p className="text-sm wrap-anywhere text-ink-muted">
          {t(`matches.history.${game.result}`, { username })}
          {' · '}
          <time dateTime={game.finishedAt}>{formatDateTime(game.finishedAt)}</time>
        </p>
      </div>
    </li>
  )
}
