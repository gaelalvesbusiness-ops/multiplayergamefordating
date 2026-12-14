import { useLocation } from 'react-router'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useGames } from '@/hooks/useGames'
import { useTranslation } from '@/hooks/useTranslation'
import { roomPath } from '@/routes/paths'

/** Lets a player know, on any screen, that a friend has accepted their invitation. */
export function RoomNotice() {
  const { t } = useTranslation()
  const { newRoom, dismissNewRoom } = useGames()
  const { pathname } = useLocation()

  const path = newRoom && roomPath(newRoom.id)
  const isShown = path && pathname !== path

  return (
    // Always on the page, so screen readers notice when something appears in it.
    <div role="status">
      {isShown && (
        <Card className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <p className="font-semibold">{t('games.roomNotice.accepted')}</p>
          <div className="flex gap-2">
            <ButtonLink to={path} size="sm" onClick={dismissNewRoom}>
              {t('games.roomNotice.goToRoom')}
            </ButtonLink>
            <Button variant="quiet" size="sm" onClick={dismissNewRoom}>
              {t('games.roomNotice.notNow')}
            </Button>
          </div>
        </Card>
      )}
    </div>
  )
}
