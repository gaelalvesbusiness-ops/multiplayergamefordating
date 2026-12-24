import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useInteractions, type InteractionNoticeItem } from '@/hooks/useInteractions'
import { useTranslation, type Translation } from '@/hooks/useTranslation'
import { matchPath, roomPath, talkPath } from '@/routes/paths'
import { isRoomKind } from '@/services/interactions'
import { kindIcons } from './interactionIcons'

/**
 * Lets a player know, on any screen but a game's, what a match did: asked for something, answered,
 * ended it, or sent a message. Only that it happened: the message itself is read in the
 * conversation.
 */
export function InteractionNotice() {
  const { t } = useTranslation()
  const { notice, dismissNotice } = useInteractions()
  const { pathname } = useLocation()

  const target = notice && noticeTarget(notice)
  const isThere = target !== null && pathname === target

  // Going there, by the notice or any other way, is seeing it.
  useEffect(() => {
    if (isThere) dismissNotice()
  }, [isThere, dismissNotice])

  const Icon = notice && kindIcons[notice.interaction.kind]

  return (
    // Always on the page, so screen readers notice when something appears in it.
    <div role="status">
      {notice && target && Icon && !isThere && (
        <Card className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <p className="flex items-center gap-3 font-semibold">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-wine text-champagne ring-1 ring-champagne/30">
              <Icon aria-hidden className="size-4.5" />
            </span>
            {noticeText(t, notice)}
          </p>
          <div className="flex gap-2">
            <ButtonLink to={target} size="sm" onClick={dismissNotice}>
              {t('interactions.notices.view')}
            </ButtonLink>
            <Button variant="quiet" size="sm" onClick={dismissNotice}>
              {t('interactions.notices.dismiss')}
            </Button>
          </div>
        </Card>
      )}
    </div>
  )
}

function noticeText(t: Translation['t'], { event, interaction, username }: InteractionNoticeItem) {
  const { kind } = interaction
  switch (event) {
    case 'requested':
      return t(`interactions.kinds.${kind}.incoming`, { username })
    case 'accepted':
      return t(`interactions.notices.accepted.${kind}`, { username })
    case 'declined':
      return t('interactions.notices.declined', { username })
    case 'cancelled':
      return t('interactions.notices.cancelled', { username })
    case 'ended':
      return t(`interactions.notices.ended.${kind}`, { username })
    case 'message':
      return t(
        kind === 'social' ? 'interactions.notices.gesture' : 'interactions.notices.message',
        {
          username,
        },
      )
  }
}

/** Where the player sees what happened. */
function noticeTarget({ event, interaction }: InteractionNoticeItem): string | null {
  const { kind, matchId, roomId } = interaction
  if (isRoomKind(kind)) {
    return event === 'accepted' && roomId ? roomPath(roomId) : matchPath(matchId)
  }
  return event === 'accepted' || event === 'message' ? talkPath(matchId, kind) : matchPath(matchId)
}
