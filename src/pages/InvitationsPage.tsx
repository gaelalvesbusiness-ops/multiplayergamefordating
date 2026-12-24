import { useState } from 'react'
import { CreateInvitation } from '@/components/games/CreateInvitation'
import { PastInvitation } from '@/components/games/PastInvitation'
import { PendingInvitation } from '@/components/games/PendingInvitation'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { PageHeader } from '@/components/PageHeader'
import { SuccessNotice } from '@/components/ui/SuccessNotice'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useGames } from '@/hooks/useGames'
import { useTranslation } from '@/hooks/useTranslation'
import type { MessageKey } from '@/i18n/types'
import type { Invitation } from '@/services/invitations'
import type { Room } from '@/services/rooms'

export function InvitationsPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('games.invitations.title'))
  const { state, refresh } = useGames()

  return (
    <>
      <PageHeader
        title={t('games.invitations.title')}
        description={t('games.invitations.description')}
      />
      <div className="mt-6">
        {state.status === 'loading' && <LoadingScreen />}
        {state.status === 'failed' && (
          <LoadFailure
            message={t('games.invitations.loadFailed', { reason: state.message })}
            onRetry={() => void refresh()}
          />
        )}
        {state.status === 'ready' && <Invitations {...state} refresh={refresh} />}
      </div>
    </>
  )
}

interface InvitationsProps {
  invitations: Invitation[]
  rooms: Room[]
  updatedAt: number
  refresh: () => Promise<void>
}

function Invitations({ invitations, rooms, updatedAt, refresh }: InvitationsProps) {
  const { t } = useTranslation()
  // Counted so that a repeat of the same message is announced again. The message is kept as its
  // key, so it follows the language.
  const [notice, setNotice] = useState<{ count: number; message: MessageKey | null }>({
    count: 0,
    message: null,
  })
  const pending = invitations.filter(({ status }) => status === 'pending')
  const past = invitations.filter(({ status }) => status !== 'pending')

  async function showChange(message: MessageKey) {
    await refresh()
    setNotice(({ count }) => ({ count: count + 1, message }))
  }

  return (
    <div className="grid gap-6">
      {notice.message && <SuccessNotice key={notice.count}>{t(notice.message)}</SuccessNotice>}

      <div className="grid gap-8 md:grid-cols-2 md:items-start">
        <CreateInvitation onCreated={() => showChange('games.invitations.created')} />

        <div className="grid gap-8">
          <section aria-labelledby="pending-heading">
            <h2 id="pending-heading" className="font-display text-2xl font-semibold text-white">
              {t('games.invitations.pendingHeading')}
            </h2>
            {pending.length === 0 && (
              <p className="mt-1 text-velvet-200">{t('games.invitations.pendingEmpty')}</p>
            )}
            <ul className="mt-4 grid gap-4 empty:hidden">
              {pending.map((invitation) => (
                <li key={invitation.id}>
                  <PendingInvitation
                    invitation={invitation}
                    now={updatedAt}
                    onCancelled={() => void showChange('games.invitations.cancelled')}
                  />
                </li>
              ))}
            </ul>
          </section>

          {past.length > 0 && (
            <section aria-labelledby="past-heading">
              <h2 id="past-heading" className="font-display text-2xl font-semibold text-white">
                {t('games.invitations.pastHeading')}
              </h2>
              <ul className="mt-4 grid gap-3">
                {past.map((invitation) => (
                  <li key={invitation.id}>
                    <PastInvitation
                      invitation={invitation}
                      room={rooms.find((room) => room.invitationId === invitation.id)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
