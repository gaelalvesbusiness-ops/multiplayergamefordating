import { DoorOpen, Grid3x3 } from 'lucide-react'
import { useId } from 'react'
import { LoadFailure } from '@/components/LoadFailure'
import { ButtonLink } from '@/components/ui/Button'
import { LinkCard } from '@/components/ui/LinkCard'
import { useGames } from '@/hooks/useGames'
import { useTranslation } from '@/hooks/useTranslation'
import { formatDateTime } from '@/lib/dates'
import { paths, roomPath } from '@/routes/paths'

/** The rooms a player can go back to, and the way to start another. */
export function OpenRooms() {
  const { t } = useTranslation()
  const headingId = useId()
  const { state, refresh } = useGames()
  const rooms =
    state.status === 'ready' ? state.rooms.filter(({ status }) => status === 'active') : []

  return (
    <section aria-labelledby={headingId}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id={headingId} className="font-display text-2xl font-semibold text-white">
            {t('games.rooms.heading')}
          </h2>
          <p className="mt-1 text-velvet-200">{t('games.rooms.description')}</p>
        </div>
        <ButtonLink to={paths.invitations} className="w-full sm:w-auto">
          {t('games.inviteSomeone')}
        </ButtonLink>
      </div>

      <div className="mt-5">
        {state.status === 'failed' && (
          <LoadFailure
            message={t('games.rooms.loadFailed', { reason: state.message })}
            onRetry={() => void refresh()}
          />
        )}
        {state.status === 'ready' && rooms.length === 0 && (
          <p className="rounded-card border-2 border-dashed border-white/15 bg-white/5 p-5 text-velvet-200">
            {t('games.rooms.empty')}
          </p>
        )}
        <ul className="grid gap-3 empty:hidden md:grid-cols-2 md:gap-4">
          {rooms.map((room) => (
            <li key={room.id}>
              <LinkCard
                to={roomPath(room.id)}
                title={
                  room.game === 'tic_tac_toe'
                    ? t('games.rooms.ticTacToeRoom')
                    : t('games.rooms.privateRoom')
                }
                description={t('games.rooms.openedAt', { date: formatDateTime(room.createdAt) })}
                icon={room.game === 'tic_tac_toe' ? Grid3x3 : DoorOpen}
                accent="text-club"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
