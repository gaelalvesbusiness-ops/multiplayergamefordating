import { ChevronRight, Plus } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { PageHeader } from '@/components/PageHeader'
import { AvatarPicture } from '@/components/profile/AvatarPicture'
import { portraitFrame } from '@/components/profile/portraitStyles'
import { LevelDots } from '@/components/truthOrDare/LevelSetup'
import { TruthOrDareMedallion } from '@/components/truthOrDare/TruthOrDareMedallion'
import { TruthOrDareUnavailable } from '@/components/truthOrDare/TruthOrDareUnavailable'
import { Alert } from '@/components/ui/Alert'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { LEVEL_CONTENT } from '@/content/truthOrDare'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useTruthOrDare, waitsForMe } from '@/hooks/useTruthOrDare'
import { useTranslation } from '@/hooks/useTranslation'
import { findAvatar } from '@/lib/avatars'
import { formatDate, formatDeadline } from '@/lib/dates'
import { paths, truthOrDarePath } from '@/routes/paths'
import { acceptTruthOrDare, closeTruthOrDare, type TruthOrDareGame } from '@/services/truthOrDare'

/** Verdade ou Desafio: the player's invitations, the games under way, and their history. */
export function TruthOrDarePage() {
  const { t } = useTranslation()
  useDocumentTitle(t('truthOrDare.name'))
  const { state, refresh } = useTruthOrDare()

  let content
  if (state.status === 'loading') content = <LoadingScreen />
  else if (state.status === 'off') content = <TruthOrDareUnavailable />
  else if (state.status === 'failed') {
    content = (
      <LoadFailure
        message={t('truthOrDare.hub.loadFailed', { reason: state.message })}
        onRetry={() => void refresh()}
      />
    )
  } else {
    const invitations = state.games.filter(({ status }) => status === 'invited')
    const active = state.games.filter(({ status }) => status === 'setup' || status === 'active')
    const history = state.games.filter(
      ({ status, doneCount, passedCount }) =>
        status === 'completed' || (status === 'ended' && doneCount + passedCount > 0),
    )
    content = (
      <div className="grid gap-10">
        <div>
          <ButtonLink to={paths.newTruthOrDare}>
            <Plus aria-hidden className="size-5" />
            {t('truthOrDare.hub.newGame')}
          </ButtonLink>
        </div>

        {invitations.length + active.length + history.length === 0 && <NoGames />}

        {invitations.length > 0 && (
          <GameSection id="truth-or-dare-invitations" title={t('truthOrDare.hub.invitations')}>
            {invitations.map((game) => (
              <InvitationItem key={game.id} game={game} onChange={refresh} />
            ))}
          </GameSection>
        )}
        {active.length > 0 && (
          <GameSection id="truth-or-dare-active" title={t('truthOrDare.hub.inProgress')}>
            {active.map((game) => (
              <GameItem key={game.id} game={game} />
            ))}
          </GameSection>
        )}
        {history.length > 0 && (
          <GameSection
            id="truth-or-dare-history"
            title={t('truthOrDare.hub.history')}
            description={t('truthOrDare.hub.historyDescription')}
          >
            {history.map((game) => (
              <GameItem key={game.id} game={game} />
            ))}
          </GameSection>
        )}
      </div>
    )
  }

  return (
    <>
      <PageHeader title={t('truthOrDare.name')} description={t('truthOrDare.description')} />
      <div className="mt-8">{content}</div>
    </>
  )
}

function GameSection({
  id,
  title,
  description,
  children,
}: {
  id: string
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="font-display text-2xl font-semibold text-white">
        {title}
      </h2>
      {description && <p className="mt-1 text-velvet-200">{description}</p>}
      <ul className="mt-4 grid gap-4 lg:grid-cols-2">{children}</ul>
    </section>
  )
}

function NoGames() {
  const { t } = useTranslation()
  return (
    <Card className="grid max-w-xl justify-items-start gap-4 motion-safe:animate-rise">
      <TruthOrDareMedallion />
      <div>
        <h2 className="font-display text-2xl font-semibold">{t('truthOrDare.hub.empty.title')}</h2>
        <p className="mt-1 text-ink-muted">{t('truthOrDare.hub.empty.text')}</p>
      </div>
    </Card>
  )
}

/** The other player's picture, and where the game is. */
function GameSummary({ game }: { game: TruthOrDareGame }) {
  const { t, language } = useTranslation()
  const { username } = game.partner
  return (
    <div className="flex min-w-0 flex-1 gap-4">
      <div className={`${portraitFrame} w-14 shrink-0 self-start sm:w-16`}>
        <AvatarPicture avatar={findAvatar(game.partner.avatarId)} playerId={game.partner.id} />
      </div>
      <div className="grid min-w-0 flex-1 content-start gap-1">
        <p className="text-sm font-semibold text-ink-muted">
          {game.status === 'invited'
            ? game.invitedByMe
              ? t('truthOrDare.hub.outgoing', { username })
              : t('truthOrDare.hub.incoming', { username })
            : t('truthOrDare.hub.with', { username })}
        </p>
        <h3 className="font-display text-xl leading-tight font-semibold">
          {game.status === 'active'
            ? t('truthOrDare.hub.progress', { turn: game.turnNumber, total: game.turnCount })
            : t(`truthOrDare.statuses.${game.status}`)}
        </h3>
        {game.level !== null && (
          <p className="flex items-center gap-1.5 text-sm text-ink-muted">
            <LevelDots level={game.level} />
            {LEVEL_CONTENT[game.level].name[language]}
          </p>
        )}
        <p className="text-sm text-ink-muted">
          {t('truthOrDare.hub.turns', { count: game.turnCount })} ·{' '}
          {t(`truthOrDare.contexts.${game.context}`)}
        </p>
      </div>
    </div>
  )
}

function InvitationItem({
  game,
  onChange,
}: {
  game: TruthOrDareGame
  onChange: () => Promise<void>
}) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [busy, setBusy] = useState<'accept' | 'close' | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const { username } = game.partner

  async function accept() {
    setBusy('accept')
    setProblem(null)
    const { failure } = await acceptTruthOrDare(game.id)
    setBusy(null)
    if (failure) return setProblem(failure.message)
    void onChange()
    void navigate(truthOrDarePath(game.id))
  }

  async function close() {
    setBusy('close')
    setProblem(null)
    const { failure } = await closeTruthOrDare(game.id)
    setBusy(null)
    if (failure) return setProblem(failure.message)
    void onChange()
  }

  return (
    <li>
      <Card className="grid h-full content-start gap-4 p-4 sm:p-5">
        <GameSummary game={game} />
        <p className="text-sm font-semibold text-crimson">
          {game.invitedByMe
            ? t('truthOrDare.hub.waitingUntil', { date: formatDeadline(game.expiresAt) })
            : t('truthOrDare.hub.answerBy', { date: formatDeadline(game.expiresAt) })}
        </p>
        {problem && <Alert>{problem}</Alert>}
        <div className="flex flex-wrap gap-3">
          {game.invitedByMe ? (
            <Button
              variant="secondary"
              size="sm"
              loading={busy === 'close'}
              onClick={() => void close()}
            >
              {t('truthOrDare.hub.cancel')}
            </Button>
          ) : (
            <>
              <Button
                size="sm"
                loading={busy === 'accept'}
                disabled={busy !== null}
                onClick={() => void accept()}
              >
                {t('truthOrDare.hub.accept')}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                loading={busy === 'close'}
                disabled={busy !== null}
                onClick={() => void close()}
                aria-label={`${t('truthOrDare.hub.decline')}: ${username}`}
              >
                {t('truthOrDare.hub.decline')}
              </Button>
            </>
          )}
        </div>
      </Card>
    </li>
  )
}

/** A game being set up or played, or one that's over: the whole card opens it. */
function GameItem({ game }: { game: TruthOrDareGame }) {
  const { t } = useTranslation()
  const { username } = game.partner
  const waiting = waitsForMe(game)

  return (
    <li>
      <Link
        to={truthOrDarePath(game.id)}
        aria-label={t('truthOrDare.hub.openName', { username })}
        className="group flex h-full items-center gap-3 rounded-card bg-ivory p-4 text-ink shadow-card ring-1 ring-white/40 transition duration-200 hover:-translate-y-0.5 hover:ring-champagne/60 active:translate-y-0 active:bg-ivory-tint sm:p-5"
      >
        <div className="grid min-w-0 flex-1 gap-3">
          <GameSummary game={game} />
          {game.status === 'completed' && game.completedAt && (
            <p className="text-sm text-ink-muted">
              {t('truthOrDare.hub.finishedOn', { date: formatDate(game.completedAt) })}
            </p>
          )}
          {waiting && (
            <p className="justify-self-start rounded-full bg-crimson px-3 py-1 text-sm font-semibold text-white">
              {t(`truthOrDare.hub.waitsForYou.${waiting}`, { username })}
            </p>
          )}
        </div>
        <ChevronRight
          aria-hidden
          className="size-5 shrink-0 text-ink-muted transition duration-200 group-hover:translate-x-0.5 group-hover:text-crimson"
        />
      </Link>
    </li>
  )
}
