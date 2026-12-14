import { Mail } from 'lucide-react'
import { PageHeader } from '@/components/PageHeader'
import { PlaceholderSection } from '@/components/PlaceholderSection'
import { LinkCard } from '@/components/ui/LinkCard'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useGames } from '@/hooks/useGames'
import { useTranslation } from '@/hooks/useTranslation'
import { paths } from '@/routes/paths'

export function FriendsPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('nav.friends.label'))
  const { state } = useGames()
  const pending =
    state.status === 'ready'
      ? state.invitations.filter(({ status }) => status === 'pending').length
      : 0

  return (
    <>
      <PageHeader title={t('nav.friends.label')} description={t('games.friends.description')} />
      <div className="mt-8 grid gap-10 md:grid-cols-2">
        <section aria-labelledby="invitations-heading">
          <h2 id="invitations-heading" className="font-display text-2xl font-bold text-white">
            {t('games.invitations.title')}
          </h2>
          <p className="mt-1 text-velvet-200">{t('games.friends.invitationsDescription')}</p>
          <div className="mt-4">
            <LinkCard
              to={paths.invitations}
              title={pending > 0 ? t('games.friends.yourInvitations') : t('games.inviteSomeone')}
              description={
                pending > 0
                  ? t('games.friends.pendingCount', { count: pending })
                  : t('games.friends.sendLink')
              }
              icon={Mail}
              accent="text-heart"
            />
          </div>
        </section>
        <PlaceholderSection
          title={t('games.friends.yourFriends')}
          description={t('games.friends.yourFriendsDescription')}
        />
      </div>
    </>
  )
}
