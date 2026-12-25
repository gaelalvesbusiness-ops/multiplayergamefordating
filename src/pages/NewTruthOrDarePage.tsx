import { Send } from 'lucide-react'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { PageHeader } from '@/components/PageHeader'
import { AvatarPicture } from '@/components/profile/AvatarPicture'
import { portraitFrame } from '@/components/profile/portraitStyles'
import { TruthOrDareUnavailable } from '@/components/truthOrDare/TruthOrDareUnavailable'
import { Alert } from '@/components/ui/Alert'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { TextLink } from '@/components/ui/TextLink'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useFeatures } from '@/hooks/useFeatures'
import { useTruthOrDare } from '@/hooks/useTruthOrDare'
import { useTranslation } from '@/hooks/useTranslation'
import { findAvatar } from '@/lib/avatars'
import { cn } from '@/lib/cn'
import { paths, truthOrDarePath } from '@/routes/paths'
import {
  getTruthOrDarePartners,
  inviteToTruthOrDare,
  isTruthOrDareOver,
  type TruthOrDarePartner,
} from '@/services/truthOrDare'

/** How many turns a player can choose: half each. Ten is the usual. */
const TURN_COUNTS = [6, 10, 20]
const USUAL_TURNS = 10

type PartnersState =
  | { status: 'loading' }
  | { status: 'failed'; message: string }
  | { status: 'ready'; partners: TruthOrDarePartner[] }

/** Starting a game: with whom, and for how many turns. The levels come once they accept. */
export function NewTruthOrDarePage() {
  const { t } = useTranslation()
  const { features } = useFeatures()
  useDocumentTitle(t('truthOrDare.new.title'))
  const hub = useTruthOrDare()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [partners, setPartners] = useState<PartnersState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [partnerId, setPartnerId] = useState<string | null>(params.get('partner'))
  const [turnCount, setTurnCount] = useState(USUAL_TURNS)
  const [sending, setSending] = useState(false)
  const [problem, setProblem] = useState<{ message: string; openGame?: string } | null>(null)
  const on = hub.state.status !== 'off'

  useEffect(() => {
    if (!on) return
    let current = true
    void getTruthOrDarePartners().then(({ data, failure }) => {
      if (!current) return
      if (failure) return setPartners({ status: 'failed', message: failure.message })
      setPartners({ status: 'ready', partners: data })
      // From a room: the other player in it.
      const room = params.get('room')
      const inRoom = room ? data.find((partner) => partner.roomId === room) : undefined
      if (inRoom) setPartnerId(inRoom.id)
    })
    return () => {
      current = false
    }
  }, [on, attempt, params])

  async function send(event: FormEvent) {
    event.preventDefault()
    if (!partnerId) return setProblem({ message: t('truthOrDare.new.choosePartner') })
    setSending(true)
    setProblem(null)
    const { data, failure } = await inviteToTruthOrDare(partnerId, turnCount)
    setSending(false)
    if (!failure) {
      void hub.refresh()
      return void navigate(truthOrDarePath(data.gameId))
    }
    // The game they already have open, to go to instead.
    const open =
      failure.code === 'truth_or_dare_already_open' && hub.state.status === 'ready'
        ? hub.state.games.find(
            (game) => game.partner.id === partnerId && !isTruthOrDareOver(game.status),
          )
        : undefined
    setProblem({ message: failure.message, openGame: open?.id })
  }

  let body
  if (hub.state.status === 'off') body = <TruthOrDareUnavailable />
  else if (partners.status === 'loading') body = <LoadingScreen />
  else if (partners.status === 'failed') {
    body = (
      <LoadFailure
        message={t('truthOrDare.new.loadFailed', { reason: partners.message })}
        onRetry={() => {
          setPartners({ status: 'loading' })
          setAttempt((value) => value + 1)
        }}
      />
    )
  } else if (partners.partners.length === 0) {
    body = (
      <Card className="grid max-w-xl justify-items-start gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold">
            {t('truthOrDare.new.noPartners.title')}
          </h2>
          <p className="mt-1 text-ink-muted">{t('truthOrDare.new.noPartners.text')}</p>
        </div>
        <ButtonLink to={paths.truthOrDare} variant="secondary">
          {t('truthOrDare.new.back')}
        </ButtonLink>
      </Card>
    )
  } else {
    body = (
      <form onSubmit={(event) => void send(event)} className="grid gap-10">
        <ChoiceGroup
          legend={t('truthOrDare.new.partnerHeading')}
          hint={t('truthOrDare.new.partnerDescription')}
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {partners.partners.map((partner) => (
              <Choice
                key={partner.id}
                name="partner"
                checked={partnerId === partner.id}
                onChange={() => setPartnerId(partner.id)}
              >
                <div className={`${portraitFrame} w-12 shrink-0`}>
                  <AvatarPicture avatar={findAvatar(partner.avatarId)} playerId={partner.id} />
                </div>
                <span className="grid min-w-0 gap-0.5">
                  <span className="font-semibold wrap-anywhere">{partner.username}</span>
                  <span className="text-sm text-ink-muted">
                    {t(`truthOrDare.contexts.${partner.context}`)}
                  </span>
                </span>
              </Choice>
            ))}
          </div>
        </ChoiceGroup>

        <ChoiceGroup
          legend={t('truthOrDare.new.lengthHeading')}
          hint={t('truthOrDare.new.lengthHint')}
        >
          <div className="flex flex-wrap gap-3">
            {TURN_COUNTS.map((choice) => (
              <Choice
                key={choice}
                name="turns"
                checked={turnCount === choice}
                onChange={() => setTurnCount(choice)}
                compact
              >
                <span className="font-semibold">
                  {t('truthOrDare.new.turns', { count: choice })}
                </span>
              </Choice>
            ))}
          </div>
        </ChoiceGroup>

        <div className="grid justify-items-start gap-4">
          {/* With answers in the game, the two can play from wherever they are. */}
          <p className="max-w-2xl text-velvet-200">
            {features?.gameResponses ? t('responses.playAnywhere') : t('truthOrDare.game.outLoud')}
          </p>
          {problem && (
            <Alert>
              {problem.message}
              {problem.openGame && (
                <>
                  {' '}
                  <TextLink to={truthOrDarePath(problem.openGame)}>
                    {t('truthOrDare.new.openIt')}
                  </TextLink>
                </>
              )}
            </Alert>
          )}
          <Button type="submit" loading={sending}>
            <Send aria-hidden className="size-5" />
            {t('truthOrDare.new.send')}
          </Button>
        </div>
      </form>
    )
  }

  return (
    <>
      <PageHeader
        title={t('truthOrDare.new.title')}
        description={t('truthOrDare.new.description')}
      />
      <div className="mt-8">{body}</div>
    </>
  )
}

function ChoiceGroup({
  legend,
  hint,
  children,
}: {
  legend: string
  hint?: string
  children: ReactNode
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="font-display text-2xl font-semibold text-white">{legend}</legend>
      {hint && <p className="mt-1 text-velvet-200">{hint}</p>}
      <div className="mt-4">{children}</div>
    </fieldset>
  )
}

interface ChoiceProps {
  name: string
  checked: boolean
  onChange: () => void
  /** A small one, sized to its words. */
  compact?: boolean
  children: ReactNode
}

/** A radio button as a card: the whole card can be pressed. */
function Choice({ name, checked, onChange, compact = false, children }: ChoiceProps) {
  return (
    <label
      className={cn(
        'flex cursor-pointer items-center gap-3 rounded-card bg-ivory text-ink shadow-card transition has-focus-visible:ring-4 has-focus-visible:ring-champagne',
        compact ? 'min-h-13 px-5 py-2' : 'h-full p-4',
        checked ? 'ring-2 ring-crimson' : 'ring-1 ring-white/40 hover:ring-champagne/60',
      )}
    >
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className="size-5 shrink-0 accent-crimson"
      />
      {children}
    </label>
  )
}
