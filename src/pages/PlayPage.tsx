import { Grid3x3, HeartHandshake, LoaderPinwheel, Shuffle } from 'lucide-react'
import { HowToPlay } from '@/components/cardGame/HowToPlay'
import { OpenRooms } from '@/components/games/OpenRooms'
import { PageHeader } from '@/components/PageHeader'
import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useCouple } from '@/hooks/useCouple'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useQuiz } from '@/hooks/useQuiz'
import { useTruthOrDare } from '@/hooks/useTruthOrDare'
import { useTranslation } from '@/hooks/useTranslation'
import { paths } from '@/routes/paths'

export function PlayPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('nav.play.label'))
  const quiz = useQuiz()
  const truthOrDare = useTruthOrDare()
  const couple = useCouple()

  return (
    <>
      <PageHeader title={t('nav.play.label')} description={t('games.play.description')} />
      <div className="mt-8 grid gap-10">
        <OpenRooms />
        {/* Only once it's switched on and the player can use it. */}
        {couple.state.status !== 'off' && couple.state.status !== 'loading' && (
          <section aria-labelledby="couple-heading">
            <h2 id="couple-heading" className="font-display text-2xl font-semibold text-white">
              {t('couples.name')}
            </h2>
            <p className="mt-1 text-velvet-200">{t('couples.description')}</p>
            <Card className="mt-5 flex max-w-2xl flex-col gap-4 sm:flex-row sm:items-center">
              <span
                aria-hidden
                className="grid size-14 shrink-0 place-items-center rounded-control bg-wine text-champagne ring-1 ring-champagne/30"
              >
                <HeartHandshake className="size-7" />
              </span>
              <div className="min-w-0 flex-1">
                <p>{t('couples.play.text')}</p>
                {couple.attention > 0 && (
                  <p className="mt-1 text-sm font-semibold text-crimson">
                    {t('couples.play.updates', { count: couple.attention })}
                  </p>
                )}
              </div>
              <ButtonLink to={paths.couple} className="shrink-0">
                {t('couples.play.open')}
              </ButtonLink>
            </Card>
          </section>
        )}
        {/* Only once it's switched on and the player can use it. */}
        {quiz.state.status !== 'off' && quiz.state.status !== 'loading' && (
          <section aria-labelledby="quiz-heading">
            <h2 id="quiz-heading" className="font-display text-2xl font-semibold text-white">
              {t('quiz.name')}
            </h2>
            <p className="mt-1 text-velvet-200">{t('quiz.description')}</p>
            <Card className="mt-5 flex max-w-2xl flex-col gap-4 sm:flex-row sm:items-center">
              <span
                aria-hidden
                className="grid size-14 shrink-0 place-items-center rounded-control bg-wine text-champagne ring-1 ring-champagne/30"
              >
                <Shuffle className="size-7" />
              </span>
              <div className="min-w-0 flex-1">
                <p>{t('quiz.play.text')}</p>
                {quiz.attention > 0 && (
                  <p className="mt-1 text-sm font-semibold text-crimson">
                    {t('nav.quizUpdates', { count: quiz.attention })}
                  </p>
                )}
              </div>
              <ButtonLink to={paths.quiz} className="shrink-0">
                {t('quiz.play.open')}
              </ButtonLink>
            </Card>
          </section>
        )}
        {/* Only once it's switched on and the player can use it. */}
        {truthOrDare.state.status !== 'off' && truthOrDare.state.status !== 'loading' && (
          <section aria-labelledby="truth-or-dare-heading">
            <h2
              id="truth-or-dare-heading"
              className="font-display text-2xl font-semibold text-white"
            >
              {t('truthOrDare.name')}
            </h2>
            <p className="mt-1 text-velvet-200">{t('truthOrDare.description')}</p>
            <Card className="mt-5 flex max-w-2xl flex-col gap-4 sm:flex-row sm:items-center">
              <span
                aria-hidden
                className="grid size-14 shrink-0 place-items-center rounded-control bg-wine text-champagne ring-1 ring-champagne/30"
              >
                <LoaderPinwheel className="size-7" />
              </span>
              <div className="min-w-0 flex-1">
                <p>{t('truthOrDare.play.text')}</p>
                {truthOrDare.attention > 0 && (
                  <p className="mt-1 text-sm font-semibold text-crimson">
                    {t('nav.truthOrDareUpdates', { count: truthOrDare.attention })}
                  </p>
                )}
              </div>
              <ButtonLink to={paths.truthOrDare} className="shrink-0">
                {t('truthOrDare.play.open')}
              </ButtonLink>
            </Card>
          </section>
        )}
        <section aria-labelledby="tic-tac-toe-heading">
          <h2 id="tic-tac-toe-heading" className="font-display text-2xl font-semibold text-white">
            {t('ticTacToe.play.heading')}
          </h2>
          <p className="mt-1 text-velvet-200">{t('ticTacToe.play.description')}</p>
          <Card className="mt-5 flex max-w-2xl flex-col gap-4 sm:flex-row sm:items-center">
            <span
              aria-hidden
              className="grid size-14 shrink-0 place-items-center rounded-control bg-wine text-champagne ring-1 ring-champagne/30"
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
          <h2 id="game-heading" className="font-display text-2xl font-semibold text-white">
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
