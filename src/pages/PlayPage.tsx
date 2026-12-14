import { HowToPlay } from '@/components/cardGame/HowToPlay'
import { OpenRooms } from '@/components/games/OpenRooms'
import { PageHeader } from '@/components/PageHeader'
import { Card } from '@/components/ui/Card'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useTranslation } from '@/hooks/useTranslation'

export function PlayPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('nav.play.label'))

  return (
    <>
      <PageHeader title={t('nav.play.label')} description={t('games.play.description')} />
      <div className="mt-8 grid gap-10">
        <OpenRooms />
        <section aria-labelledby="game-heading">
          <h2 id="game-heading" className="font-display text-2xl font-bold text-white">
            {t('games.play.gameHeading')}
          </h2>
          <p className="mt-1 text-velvet-200">{t('games.play.gameDescription')}</p>
          <Card className="mt-5 max-w-2xl">
            <HowToPlay />
          </Card>
        </section>
      </div>
    </>
  )
}
