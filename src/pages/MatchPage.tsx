import { ArrowLeft, Flag } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { MatchGone } from '@/components/discovery/MatchGone'
import { CoupleOptionCard } from '@/components/couples/CoupleOption'
import { PlayerFacts } from '@/components/discovery/PlayerFacts'
import { QuizOption } from '@/components/quiz/QuizOption'
import { TruthOrDareOption } from '@/components/truthOrDare/TruthOrDareOption'
import { ExperienceOption } from '@/components/experiences/ExperienceOption'
import { MatchGameHistory } from '@/components/games/MatchGameHistory'
import { InteractionOptions } from '@/components/interactions/InteractionOptions'
import { LoadingScreen } from '@/components/LoadingScreen'
import { PlayerCard } from '@/components/profile/PlayerCard'
import { ReportForm } from '@/components/safety/ReportForm'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmButton } from '@/components/ui/ConfirmButton'
import { SuccessNotice } from '@/components/ui/SuccessNotice'
import { couplesOf, useCouple } from '@/hooks/useCouple'
import { useDiscovery } from '@/hooks/useDiscovery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useTranslation } from '@/hooks/useTranslation'
import { coupleEndedBy } from '@/lib/coupleEndings'
import { formatDate } from '@/lib/dates'
import { paths } from '@/routes/paths'
import { removeMatch, type Match } from '@/services/discovery'
import { blockPlayer } from '@/services/safety'
import type { MatchesNotice } from './MatchesPage'

export function MatchPage() {
  const { t } = useTranslation()
  const { matchId } = useParams()
  const { state, matches } = useDiscovery()
  const match =
    matches.status === 'ready' ? matches.matches.find((found) => found.id === matchId) : undefined
  useDocumentTitle(match ? match.player.username : t('matches.title'))

  const loading =
    state.status === 'loading' || (state.status === 'ready' && matches.status === 'loading')
  if (loading) return <LoadingScreen />

  return (
    <div className="pt-4 md:pt-8">
      <Link
        to={paths.matches}
        className="inline-flex min-h-11 items-center gap-2 font-semibold text-velvet-100 hover:text-white"
      >
        <ArrowLeft aria-hidden className="size-5" />
        {t('matches.back')}
      </Link>
      <div className="mt-4">{match ? <MatchDetails match={match} /> : <MatchGone />}</div>
    </div>
  )
}

function MatchDetails({ match }: { match: Match }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { forgetMatch, markSeen, refresh } = useDiscovery()
  const [reporting, setReporting] = useState(false)
  // The report form was closed without sending, so focus goes back to the Report button.
  const [reportCancelled, setReportCancelled] = useState(false)
  const [reported, setReported] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const { player } = match
  // Modo Casal with them ends too: said before it's confirmed.
  const couple = useCouple()
  const endsCouple = (ending: 'match' | 'block') =>
    coupleEndedBy(couplesOf(couple.state), player.id, ending)
      ? t(`couples.warning.${ending}`, { username: player.username })
      : null

  // Looking at it is seeing it.
  const isNew = match.isNew
  useEffect(() => {
    if (isNew) markSeen([match.id])
  }, [isNew, match.id, markSeen])

  /** The match has ended: back to the list, saying so. */
  function ended(notice: string) {
    forgetMatch(match.id)
    void refresh()
    void navigate(paths.matches, { replace: true, state: { notice } satisfies MatchesNotice })
  }

  async function remove() {
    setProblem(null)
    const failure = await removeMatch(match.id)
    if (failure && failure.code !== 'match_not_found') return setProblem(failure.message)
    ended(t('matches.remove.done'))
  }

  async function block() {
    setProblem(null)
    const failure = await blockPlayer(player.id)
    if (failure) return setProblem(failure.message)
    ended(t('matches.block.done', { username: player.username }))
  }

  return (
    <div className="grid gap-8 md:grid-cols-[15rem_1fr] md:items-start md:gap-12">
      <div className="md:sticky md:top-8">
        <PlayerCard
          username={player.username}
          avatarId={player.avatarId}
          playerId={player.id}
          className="mx-auto w-56 md:w-full"
        />
      </div>
      <div className="grid min-w-0 gap-6">
        {reported && <SuccessNotice>{t('safety.report.sent')}</SuccessNotice>}
        <div>
          <h1 className="font-display text-4xl leading-none font-semibold tracking-tight wrap-anywhere text-white">
            {player.username}
          </h1>
          <p className="mt-3 text-velvet-200">
            {t('matches.since', { date: formatDate(match.createdAt) })}
          </p>
          <PlayerFacts player={player} tone="dark" className="mt-3" />
        </div>

        <InteractionOptions match={match} />

        {/* Only for players who can enter the 18+ area. */}
        <ExperienceOption match={match} />

        {/* Only once Entre Nós is switched on. */}
        <QuizOption partnerId={player.id} username={player.username} />

        {/* Only once Verdade ou Desafio is switched on. */}
        <TruthOrDareOption partnerId={player.id} username={player.username} />

        {/* Only once Modo Casal is switched on, and while both can meet players. */}
        <CoupleOptionCard partnerId={player.id} username={player.username} />

        <MatchGameHistory match={match} />

        {reporting ? (
          <ReportForm
            player={{ id: player.id, username: player.username }}
            context="match"
            onCancel={() => {
              setReporting(false)
              setReportCancelled(true)
            }}
            onDone={({ blocked }) => {
              setReporting(false)
              setReportCancelled(false)
              if (blocked) {
                ended(t('safety.report.sentAndBlocked', { username: player.username }))
              } else {
                setReported(true)
              }
            }}
          />
        ) : (
          <Card className="grid justify-items-start gap-5">
            {problem && <Alert>{problem}</Alert>}
            <ConfirmButton
              label={t('matches.remove.label')}
              question={t('matches.remove.question')}
              warning={endsCouple('match')}
              confirmLabel={t('matches.remove.confirm')}
              keepLabel={t('matches.remove.keep')}
              onConfirm={remove}
            />
            <ConfirmButton
              label={t('matches.block.label')}
              question={t('matches.block.question', { username: player.username })}
              warning={endsCouple('block')}
              confirmLabel={t('matches.block.confirm')}
              keepLabel={t('matches.block.keep')}
              onConfirm={block}
            />
            <Button
              variant="quiet"
              size="sm"
              autoFocus={reportCancelled}
              onClick={() => setReporting(true)}
              className="sm:-ml-4 sm:justify-self-start"
            >
              <Flag aria-hidden className="size-4" />
              {t('matches.report')}
            </Button>
          </Card>
        )}
      </div>
    </div>
  )
}
