import { Grid3x3 } from 'lucide-react'
import { HowToPlay } from '@/components/cardGame/HowToPlay'
import { OpenRooms } from '@/components/games/OpenRooms'
import { PageHeader } from '@/components/PageHeader'
import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useTranslation } from '@/hooks/useTranslation'
import { paths } from '@/routes/paths'

export function PlayPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('nav.play.label'))

  return (
    <>
      <PageHeader title={t('nav.play.label')} description={t('games.play.description')} />
      <div className="mt-8 grid gap-10">
        <OpenRooms />
        <section aria-labelledby="tic-tac-toe-heading">
          <h2 id="tic-tac-toe-heading" className="font-display text-2xl font-bold text-white">
            {t('ticTacToe.play.heading')}
          </h2>
          <p className="mt-1 text-velvet-200">{t('ticTacToe.play.description')}</p>
          <Card className="mt-5 flex max-w-2xl flex-col gap-4 sm:flex-row sm:items-center">
            <span
              aria-hidden
              className="grid size-14 shrink-0 place-items-center rounded-2xl passion-gradient text-white shadow-glow"
            >
              <Grid3x3 className="size-7" />
            </span>
            <div className="min-w-0 flex-1">
              <p>{t('ticTacToe.play.vsComputerText')}</p>
              <p className="mt-1 text-sm text-ink-muted">{t('ticTacToe.play.withMatch')}</p>
            </div>
            <ButtonLink to={paths.ticTacToe} className="shrink-0">
              {t('ticTacToe.play.vsComputer')}
            </ButtonLink>
          </Card>
        </section>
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
