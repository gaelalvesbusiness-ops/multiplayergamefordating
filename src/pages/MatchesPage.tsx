import { HeartHandshake } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { PlayerFacts } from '@/components/discovery/PlayerFacts'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { PageHeader } from '@/components/PageHeader'
import { AvatarPicture } from '@/components/profile/AvatarPicture'
import { portraitFrame } from '@/components/profile/portraitStyles'
import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { SuccessNotice } from '@/components/ui/SuccessNotice'
import { useDiscovery } from '@/hooks/useDiscovery'
import { useInteractions } from '@/hooks/useInteractions'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useTranslation } from '@/hooks/useTranslation'
import { findAvatar } from '@/lib/avatars'
import { formatDate } from '@/lib/dates'
import { matchPath, paths } from '@/routes/paths'
import type { Match } from '@/services/discovery'

/** A message from MatchPage, after a match was removed or the player blocked. */
export interface MatchesNotice {
  notice: string
}

function readNotice(state: unknown): string | null {
  if (typeof state === 'object' && state !== null && 'notice' in state) {
    return typeof state.notice === 'string' ? state.notice : null
  }
  return null
}

export function MatchesPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('matches.title'))
  const { state, matches, refresh } = useDiscovery()
  const notice = readNotice(useLocation().state)

  let content
  if (state.status === 'loading' || matches.status === 'loading') {
    content = <LoadingScreen />
  } else if (state.status === 'failed') {
    content = (
      <LoadFailure
        message={t('matches.loadFailed', { reason: state.failure.message })}
        onRetry={() => void refresh()}
      />
    )
  } else if (matches.status === 'unavailable') {
    content = (
      <Card className="grid max-w-xl gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold">{t('matches.unavailable.title')}</h2>
          <p className="mt-1 text-ink-muted">{t('matches.unavailable.text')}</p>
        </div>
        <ButtonLink to={paths.discover} className="sm:justify-self-start">
          {t('matches.unavailable.action')}
        </ButtonLink>
      </Card>
    )
  } else if (matches.status === 'failed') {
    content = (
      <LoadFailure
        message={t('matches.loadFailed', { reason: matches.message })}
        onRetry={() => void refresh()}
      />
    )
  } else {
    content = <MatchList matches={matches.matches} />
  }

  return (
    <>
      <PageHeader title={t('matches.title')} description={t('matches.description')} />
      <div className="mt-6 grid gap-6">
        {notice && <SuccessNotice>{notice}</SuccessNotice>}
        {content}
      </div>
    </>
  )
}

function MatchList({ matches }: { matches: Match[] }) {
  const { t } = useTranslation()
  const { markSeen } = useDiscovery()
  const interactions = useInteractions()
  const unseenKey = matches
    .filter((match) => match.isNew)
    .map((match) => match.id)
    .join(',')

  // Matches that were new while the screen is open keep their label until the player leaves,
  // although they're marked as seen straight away.
  const [newIds, setNewIds] = useState<{ key: string; ids: string[] }>({ key: '', ids: [] })
  if (unseenKey && unseenKey !== newIds.key) {
    const arrived = unseenKey.split(',').filter((id) => !newIds.ids.includes(id))
    setNewIds({ key: unseenKey, ids: [...newIds.ids, ...arrived] })
  }

  // Being on this screen is seeing them, including any that arrive while it's open.
  useEffect(() => {
    if (unseenKey) markSeen(unseenKey.split(','))
  }, [unseenKey, markSeen])

  if (matches.length === 0) {
    return (
      <Card className="grid max-w-xl justify-items-start gap-4 motion-safe:animate-rise">
        <span className="grid size-12 place-items-center rounded-full passion-gradient text-white shadow-glow">
          <HeartHandshake aria-hidden className="size-6" />
        </span>
        <div>
          <h2 className="font-display text-2xl font-bold">{t('matches.empty.title')}</h2>
          <p className="mt-1 text-ink-muted">{t('matches.empty.text')}</p>
        </div>
        <ButtonLink to={paths.discover}>{t('matches.empty.action')}</ButtonLink>
      </Card>
    )
  }

  return (
    <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {matches.map((match) => {
        const isNew = newIds.ids.includes(match.id) || match.isNew
        // What's waiting for this player in the match: requests to answer, and unread messages.
        const theirs =
          interactions.state.status === 'ready'
            ? interactions.state.interactions.filter((found) => found.matchId === match.id)
            : []
        const requests = theirs.filter(
          (found) => found.status === 'pending' && !found.isMine,
        ).length
        const unread = theirs.reduce((total, found) => total + found.unreadCount, 0)
        return (
          <li key={match.id}>
            <Card className="flex h-full gap-4 p-4 sm:p-4">
              <div className={`${portraitFrame} w-20 shrink-0 self-start sm:w-24`}>
                <AvatarPicture avatar={findAvatar(match.player.avatarId)} />
              </div>
              <div className="grid min-w-0 flex-1 content-start gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-xl font-bold wrap-anywhere">
                    {match.player.username}
                  </h2>
                  {isNew && (
                    <span className="rounded-full passion-gradient px-2 py-0.5 text-xs font-bold text-white shadow-glow">
                      {t('matches.new')}
                    </span>
                  )}
                </div>
                {(requests > 0 || unread > 0) && (
                  <ul className="flex flex-wrap gap-1.5">
                    {requests > 0 && (
                      <li className="rounded-full bg-velvet-900 px-2.5 py-0.5 text-xs font-bold text-white">
                        {t('interactions.list.requests', { count: requests })}
                      </li>
                    )}
                    {unread > 0 && (
                      <li className="rounded-full bg-champagne px-2.5 py-0.5 text-xs font-bold text-velvet-950">
                        {t('interactions.list.unread', { count: unread })}
                      </li>
                    )}
                  </ul>
                )}
                <PlayerFacts player={match.player} tone="light" />
                <p className="text-sm text-ink-muted">
                  {t('matches.since', { date: formatDate(match.createdAt) })}
                </p>
                <ButtonLink
                  to={matchPath(match.id)}
                  variant="secondary"
                  size="sm"
                  aria-label={t('matches.openName', { username: match.player.username })}
                  className="justify-self-start"
                >
                  {t('matches.open')}
                </ButtonLink>
              </div>
            </Card>
          </li>
        )
      })}
    </ul>
  )
}
