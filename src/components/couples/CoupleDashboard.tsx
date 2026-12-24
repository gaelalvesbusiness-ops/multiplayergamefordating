import {
  ChevronRight,
  Gem,
  History,
  LoaderPinwheel,
  Lock,
  Shuffle,
  Spade,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { Alert } from '@/components/ui/Alert'
import { Button, ButtonLink } from '@/components/ui/Button'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { Card } from '@/components/ui/Card'
import { HIGHEST_ACTIVITY_LEVEL } from '@/content/coupleActivities'
import { CATEGORY_CONTENT, categoryContent } from '@/content/quiz/categories'
import { isQuizCategory } from '@/content/quiz/types'
import { useCoupleDetails, type Loadable } from '@/hooks/useCoupleDetails'
import { useFeatures } from '@/hooks/useFeatures'
import { useQuiz } from '@/hooks/useQuiz'
import { useTruthOrDare } from '@/hooks/useTruthOrDare'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { formatDate } from '@/lib/dates'
import {
  newQuizPath,
  newTruthOrDarePath,
  paths,
  quizPath,
  roomPath,
  truthOrDarePath,
} from '@/routes/paths'
import {
  areActivitiesOpen,
  openCoupleRoom,
  type Couple,
  type CoupleHistoryEntry,
  type CoupleInsight,
  type CouplePartner,
} from '@/services/couples'
import { isQuizOver } from '@/services/quiz'
import { isTruthOrDareOver } from '@/services/truthOrDare'
import { CoupleChallengesPanel } from './CoupleChallengesPanel'
import { CoupleSection } from './CoupleBits'
import { CoupleSafety } from './CoupleSafety'
import { PartnerHero } from './PartnerHero'

/**
 * The couple's private dashboard, once both have confirmed: the partner, what's half-finished,
 * the games to play together, couples challenges, what they've played and discovered, the
 * private experiences open to them, and leaving or safety. Only the two of them ever see it.
 */
export function CoupleDashboard({
  couple,
  partner,
  onNotice,
}: {
  couple: Couple
  partner: CouplePartner
  onNotice: (text: string) => void
}) {
  const { t, language } = useTranslation()
  const { features } = useFeatures()
  const withChallenges = features?.coupleActivities === true
  const details = useCoupleDetails(couple.id, partner.id, withChallenges)
  const quiz = useQuiz()
  const truthOrDare = useTruthOrDare()
  const { username } = partner

  const quizzes =
    quiz.state.status === 'ready'
      ? quiz.state.quizzes.filter((session) => session.partner.id === partner.id)
      : []
  const openQuiz = quizzes.find(({ status }) => !isQuizOver(status))
  const completedQuizzes = quizzes.filter(({ status }) => status === 'completed')
  const openGame =
    truthOrDare.state.status === 'ready'
      ? truthOrDare.state.games.find(
          (game) => game.partner.id === partner.id && !isTruthOrDareOver(game.status),
        )
      : undefined
  const openSession =
    details.sessions.status === 'ready'
      ? details.sessions.value.find(({ status }) => status !== 'ended')
      : undefined
  const quizOn = quiz.state.status !== 'off' && quiz.state.status !== 'loading'
  const truthOrDareOn = truthOrDare.state.status !== 'off' && truthOrDare.state.status !== 'loading'

  const unfinished: { key: string; label: string; to: string; icon: LucideIcon }[] = []
  if (openQuiz) {
    unfinished.push({
      key: 'quiz',
      label: t('couples.dashboard.continue.quiz'),
      to: quizPath(openQuiz.id),
      icon: Shuffle,
    })
  }
  if (openGame) {
    unfinished.push({
      key: 'truthOrDare',
      label: t('couples.dashboard.continue.truthOrDare'),
      to: truthOrDarePath(openGame.id),
      icon: LoaderPinwheel,
    })
  }
  if (couple.roomId) {
    unfinished.push({
      key: 'cards',
      label: t('couples.dashboard.continue.cards'),
      to: roomPath(couple.roomId),
      icon: Spade,
    })
  }
  if (openSession && areActivitiesOpen(couple)) {
    unfinished.push({
      key: 'challenges',
      label: t('couples.dashboard.continue.challenges'),
      to: paths.coupleChallenges,
      icon: Sparkles,
    })
  }

  return (
    <div className="grid gap-10">
      <div className="grid gap-3">
        <PartnerHero couple={couple} partner={partner} live />
        <p className="text-sm text-velvet-200">{t('couples.privacy')}</p>
      </div>

      <CoupleSection id="couple-continue" title={t('couples.dashboard.continueHeading')}>
        {unfinished.length === 0 ? (
          <p className="text-velvet-200">{t('couples.dashboard.continueEmpty')}</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {unfinished.map(({ key, label, to, icon: Icon }) => (
              <li key={key}>
                <Link
                  to={to}
                  className="group flex min-h-16 items-center gap-3 rounded-card bg-ivory p-4 text-ink shadow-card ring-1 ring-white/40 transition duration-200 hover:-translate-y-0.5 hover:ring-champagne/60"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-wine text-champagne">
                    <Icon aria-hidden className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1 font-semibold">{label}</span>
                  <ChevronRight
                    aria-hidden
                    className="size-5 text-ink-muted transition group-hover:translate-x-0.5"
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CoupleSection>

      <CoupleSection id="couple-play" title={t('couples.dashboard.playHeading')}>
        <ul className="grid gap-4 sm:grid-cols-2">
          {quizOn && (
            <GameTile icon={Shuffle} title={t('quiz.name')} text={t('couples.dashboard.quiz.text')}>
              <ButtonLink to={openQuiz ? quizPath(openQuiz.id) : newQuizPath(partner.id)} size="sm">
                {openQuiz ? t('couples.dashboard.quiz.open') : t('couples.dashboard.quiz.start')}
              </ButtonLink>
            </GameTile>
          )}
          <GameTile
            icon={Spade}
            title={t('couples.dashboard.cards.title')}
            text={t(
              features?.seductionCards === true
                ? 'couples.dashboard.cards.seductionText'
                : 'couples.dashboard.cards.text',
            )}
          >
            <CardRoomButton couple={couple} />
          </GameTile>
          {truthOrDareOn && (
            <GameTile
              icon={LoaderPinwheel}
              title={t('truthOrDare.name')}
              text={t('couples.dashboard.truthOrDare.text')}
            >
              <ButtonLink
                to={openGame ? truthOrDarePath(openGame.id) : newTruthOrDarePath(partner.id)}
                size="sm"
              >
                {openGame
                  ? t('couples.dashboard.truthOrDare.open')
                  : t('couples.dashboard.truthOrDare.start')}
              </ButtonLink>
            </GameTile>
          )}
          {withChallenges && (
            <GameTile
              icon={Sparkles}
              title={t('couples.activities.name')}
              text={t('couples.dashboard.challenges.text')}
            >
              {areActivitiesOpen(couple) ? (
                <ButtonLink to={paths.coupleChallenges} size="sm">
                  {t('couples.dashboard.challenges.open')}
                </ButtonLink>
              ) : (
                <a href="#couple-challenges" className={buttonStyles({ size: 'sm' })}>
                  {t('couples.dashboard.challenges.agree')}
                </a>
              )}
            </GameTile>
          )}
        </ul>
      </CoupleSection>

      {withChallenges && (
        <CoupleChallengesPanel couple={couple} sessions={details.sessions} onNotice={onNotice} />
      )}

      <div className="grid gap-10 lg:grid-cols-2">
        <CoupleSection id="couple-history" title={t('couples.dashboard.historyHeading')}>
          <Shown
            loadable={details.history}
            failed={(reason) => t('couples.dashboard.historyFailed', { reason })}
          >
            {(entries) =>
              entries.length === 0 ? (
                <p className="text-velvet-200">{t('couples.dashboard.historyEmpty')}</p>
              ) : (
                <HistoryList entries={entries} username={username} />
              )
            }
          </Shown>
        </CoupleSection>

        <CoupleSection
          id="couple-insights"
          title={t('couples.dashboard.insightsHeading')}
          description={t('couples.dashboard.insightsText')}
        >
          <Shown
            loadable={details.insights}
            failed={(reason) => t('couples.dashboard.historyFailed', { reason })}
          >
            {(insights) =>
              insights.length === 0 ? (
                <p className="text-velvet-200">{t('couples.dashboard.insightsEmpty')}</p>
              ) : (
                <Insights insights={insights} />
              )
            }
          </Shown>
        </CoupleSection>
      </div>

      {quizOn && (
        <CoupleSection id="couple-quizzes" title={t('couples.dashboard.quizzesHeading')}>
          {completedQuizzes.length === 0 ? (
            <p className="text-velvet-200">{t('couples.dashboard.quizzesEmpty')}</p>
          ) : (
            <Card className="p-0">
              <ul className="divide-y divide-ivory-edge">
                {completedQuizzes.map((session) => (
                  <li
                    key={session.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-5"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold">
                        {categoryContent(session.category).name[language]}
                      </p>
                      {session.completedAt && (
                        <p className="text-sm text-ink-muted">{formatDate(session.completedAt)}</p>
                      )}
                    </div>
                    <ButtonLink to={quizPath(session.id)} variant="secondary" size="sm">
                      {t('couples.dashboard.seeAnswers')}
                    </ButtonLink>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </CoupleSection>
      )}

      <PrivateExperiences couple={couple} withChallenges={withChallenges} />

      <CoupleSafety couple={couple} partner={partner} onNotice={onNotice} />
    </div>
  )
}

function GameTile({
  icon: Icon,
  title,
  text,
  children,
}: {
  icon: LucideIcon
  title: string
  text: string
  children: ReactNode
}) {
  return (
    <li>
      <Card className="grid h-full content-start gap-4 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span
            aria-hidden
            className="grid size-12 shrink-0 place-items-center rounded-control bg-wine text-champagne ring-1 ring-champagne/30"
          >
            <Icon className="size-6" />
          </span>
          <div className="grid min-w-0 gap-0.5">
            <h3 className="font-display text-xl font-semibold">{title}</h3>
            <p className="text-sm text-ink-muted">{text}</p>
          </div>
        </div>
        <div className="mt-auto">{children}</div>
      </Card>
    </li>
  )
}

/** The usual card game, in a room for the two: their open one, or a new one. */
function CardRoomButton({ couple }: { couple: Couple }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  async function open() {
    setBusy(true)
    setProblem(null)
    const { data, failure } = await openCoupleRoom(couple.id)
    setBusy(false)
    if (failure) return setProblem(failure.message)
    void navigate(roomPath(data))
  }

  return (
    <div className="grid justify-items-start gap-3">
      {problem && <Alert>{problem}</Alert>}
      <Button size="sm" loading={busy} onClick={() => void open()}>
        {t('couples.dashboard.cards.open')}
      </Button>
    </div>
  )
}

/** Something read for the dashboard: nothing while it loads, the reason if it couldn't be. */
function Shown<T>({
  loadable,
  failed,
  children,
}: {
  loadable: Loadable<T>
  failed: (reason: string) => string
  children: (value: T) => ReactNode
}) {
  if (loadable.status === 'loading') {
    return <div aria-hidden className="h-24 rounded-card bg-white/5 ring-1 ring-white/10" />
  }
  if (loadable.status === 'failed') return <Alert>{failed(loadable.message)}</Alert>
  return children(loadable.value)
}

function HistoryList({ entries, username }: { entries: CoupleHistoryEntry[]; username: string }) {
  const { t } = useTranslation()
  return (
    <Card className="p-0">
      <ol className="divide-y divide-ivory-edge">
        {entries.map((entry) => {
          let detail: string | null = null
          if (entry.detail !== null && entry.game === 'quiz') {
            detail = t('couples.dashboard.history.same', { count: entry.detail })
          } else if (
            entry.detail !== null &&
            (entry.game === 'truth_or_dare' || entry.game === 'couple_activities')
          ) {
            detail = t('couples.dashboard.history.done', { count: entry.detail })
          }
          return (
            <li key={`${entry.game}:${entry.id}`} className="flex items-start gap-3 p-4 sm:px-5">
              <History aria-hidden className="mt-0.5 size-4.5 shrink-0 text-crimson" />
              <div className="grid min-w-0 flex-1 gap-0.5">
                <p className="font-semibold">
                  {t(`couples.dashboard.history.games.${entry.game}`)}
                </p>
                <p className="text-sm text-ink-muted">
                  {t(`couples.dashboard.history.results.${entry.result}`, { username })}
                  {detail && ` · ${detail}`} · {formatDate(entry.finishedAt)}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </Card>
  )
}

function Insights({ insights }: { insights: CoupleInsight[] }) {
  const { t, language } = useTranslation()
  return (
    <Card className="grid gap-4">
      {insights.map((insight) => {
        if (!isQuizCategory(insight.categoryId)) return null
        const share = insight.questions > 0 ? insight.same / insight.questions : 0
        return (
          <div key={insight.categoryId} className="grid gap-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <p className="font-semibold">{CATEGORY_CONTENT[insight.categoryId].name[language]}</p>
              <p className="text-sm text-ink-muted">
                {t('couples.dashboard.insight', {
                  same: insight.same,
                  questions: insight.questions,
                })}{' '}
                {t('couples.dashboard.insightQuizzes', { count: insight.quizzes })}
              </p>
            </div>
            <div
              aria-hidden
              className="h-2 overflow-hidden rounded-full bg-ivory-tint ring-1 ring-ivory-edge"
            >
              <div
                className="h-full rounded-full bg-linear-to-r from-crimson to-wine"
                style={{ width: `${Math.round(share * 100)}%` }}
              />
            </div>
          </div>
        )
      })}
    </Card>
  )
}

/**
 * What's open to the two, depending on each one's checks: the couples challenges' Intimate level
 * (both verified adults in the 18+ area, and only in a build that has its activities), and the
 * 18+ area's themed experiences, which are only for matches.
 */
function PrivateExperiences({
  couple,
  withChallenges,
}: {
  couple: Couple
  withChallenges: boolean
}) {
  const { t } = useTranslation()
  let intimate: string
  if (HIGHEST_ACTIVITY_LEVEL < 3) intimate = t('couples.dashboard.private.intimateNotHere')
  else if (couple.bothInArea) intimate = t('couples.dashboard.private.intimateOn')
  else intimate = t('couples.dashboard.private.intimateOff')
  const intimateOpen = HIGHEST_ACTIVITY_LEVEL >= 3 && couple.bothInArea

  return (
    <CoupleSection
      id="couple-private"
      title={t('couples.dashboard.privateHeading')}
      description={t('couples.dashboard.privateText')}
    >
      <ul className="grid gap-4 sm:grid-cols-2">
        {withChallenges && (
          <li>
            <Card className="grid h-full content-start gap-2 p-4 sm:p-5">
              <p className="flex items-center gap-2 font-display text-lg font-semibold">
                {intimateOpen ? (
                  <Gem aria-hidden className="size-5 text-crimson" />
                ) : (
                  <Lock aria-hidden className="size-5 text-ink-muted" />
                )}
                {t('couples.dashboard.private.intimateTitle')}
              </p>
              <p className="text-sm text-ink-muted">{intimate}</p>
              {intimateOpen && (
                <p className="text-sm text-ink-muted">
                  {t('couples.dashboard.private.intimateReview')}
                </p>
              )}
            </Card>
          </li>
        )}
        <li>
          <Card className="grid h-full content-start gap-2 p-4 sm:p-5">
            <p
              className={cn(
                'flex items-center gap-2 font-display text-lg font-semibold',
                !couple.matchId && 'text-ink',
              )}
            >
              {couple.matchId ? (
                <Gem aria-hidden className="size-5 text-crimson" />
              ) : (
                <Lock aria-hidden className="size-5 text-ink-muted" />
              )}
              {t('couples.dashboard.private.experiencesTitle')}
            </p>
            <p className="text-sm text-ink-muted">
              {couple.matchId
                ? t('couples.dashboard.private.experiencesMatch')
                : t('couples.dashboard.private.experiencesNone')}
            </p>
            {couple.matchId && (
              <ButtonLink
                to={paths.area}
                variant="secondary"
                size="sm"
                className="mt-1 justify-self-start"
              >
                {t('couples.dashboard.private.open')}
              </ButtonLink>
            )}
          </Card>
        </li>
      </ul>
    </CoupleSection>
  )
}
