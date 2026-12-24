import { Check, Hourglass, SkipForward, X } from 'lucide-react'
import { useState } from 'react'
import { ActivityIllustration } from '@/components/couples/ActivityCardExtras'
import { findActivity } from '@/content/coupleActivities'
import { findPrompt, LEVEL_CONTENT, SEGMENT_CONTENT, type Segment } from '@/content/truthOrDare'
import { promptText, responseFor, takesResponses } from '@/content/truthOrDare/responses'
import { useTranslation } from '@/hooks/useTranslation'
import {
  chooseForPartner,
  resolveTruthOrDareTurn,
  type GameMode,
  type TruthOrDareGame,
  type TruthOrDareTurn,
  type TurnOutcome,
} from '@/services/truthOrDare'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { PhotoTurn } from '../viewOncePhotos'
import { LevelDots } from './LevelSetup'
import { TruthOrDareMedallion } from './TruthOrDareMedallion'
import { TurnAnswers } from './TurnAnswers'

/** Segments whose prompt is for both players, not only the one whose turn it is. */
const FOR_BOTH: Segment[] = ['surprise', 'special', 'couples_challenge']

/**
 * Where the wheel stopped, and what it asks. The player whose turn it is says when it's done;
 * either player can skip it, or say "not this one" so it never comes back for the two. On the
 * partner's choice, the other player first chooses truth or dare. At a distance, with answers on
 * (`mode`), a prompt that takes answers is answered here, in writing (TurnAnswers), and shown as
 * it's played at a distance.
 */
export function TurnResult({
  game,
  turn,
  mode,
  modeReady = true,
  onChange,
}: {
  game: TruthOrDareGame
  turn: TruthOrDareTurn
  /** How the game is played now. Null: as before, aloud. */
  mode: GameMode | null
  /** False while `mode` is still being read. */
  modeReady?: boolean
  onChange: () => Promise<void>
}) {
  const { t, language } = useTranslation()
  const [busy, setBusy] = useState<string | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const username = game.partner.username
  const segment = SEGMENT_CONTENT[turn.segment]
  // On the partner's choice, once chosen: what was chosen.
  const shown: Segment = turn.chosenKind ?? turn.segment
  const prompt = findPrompt(turn.promptId)
  // On the couples challenge (Modo Casal): the activity drawn for the two.
  const activity = findActivity(turn.activityId)
  const choosing = turn.status === 'choosing'
  // On the view-once photo: the player whose turn it is sends a photo, which ends the turn.
  const photo = turn.segment === 'view_once_photo'
  // At a distance: answers written in the game, and the prompt as it's played that way.
  const remote = mode !== null && mode.responsesOn && !mode.inPerson
  const answers = prompt ? responseFor(prompt) : null
  const written = remote && prompt && answers && takesResponses(answers) ? answers : null
  const confirmation = remote && answers?.type === 'confirmation'

  async function run(
    action: string,
    request: () => Promise<{ failure: { message: string } | null }>,
  ) {
    setBusy(action)
    setProblem(null)
    const { failure } = await request()
    if (failure) setProblem(failure.message)
    await onChange()
    setBusy(null)
  }

  const resolve = (outcome: TurnOutcome) =>
    void run(outcome, () => resolveTruthOrDareTurn(game.id, turn.turnNumber, outcome))

  const forWhom = FOR_BOTH.includes(turn.segment)
    ? t('truthOrDare.game.result.forBoth')
    : turn.byMe
      ? t('truthOrDare.game.result.forYou')
      : t('truthOrDare.game.result.forThem', { username })

  return (
    <Card className="grid gap-5 motion-safe:animate-rise">
      <div className="flex items-start gap-4">
        <TruthOrDareMedallion segment={turn.segment} />
        <div className="grid min-w-0 flex-1 gap-1">
          <p className="text-sm font-semibold tracking-wide text-crimson uppercase">{forWhom}</p>
          <h2 className="font-display text-2xl leading-tight font-semibold">
            {segment.name[language]}
            {turn.chosenKind && (
              <span className="text-ink-muted">
                {' · '}
                {SEGMENT_CONTENT[turn.chosenKind].name[language]}
              </span>
            )}
          </h2>
          {!choosing && (
            <p className="flex items-center gap-2 text-sm text-ink-muted">
              <LevelDots level={turn.level} />
              {LEVEL_CONTENT[turn.level].name[language]}
            </p>
          )}
        </div>
      </div>

      {choosing ? (
        turn.byMe ? (
          <p className="flex items-start gap-2 text-lg">
            <Hourglass aria-hidden className="mt-1 size-5 shrink-0 text-crimson" />
            {t('truthOrDare.game.result.choosing', { username })}
          </p>
        ) : (
          <div className="grid gap-3">
            <p className="font-display text-xl font-semibold">
              {t('truthOrDare.game.result.chooseTitle', { username })}
            </p>
            <p className="text-ink-muted">{t('truthOrDare.game.result.chooseText')}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {(['truth', 'dare'] as const).map((kind) => (
                <Button
                  key={kind}
                  loading={busy === kind}
                  disabled={busy !== null}
                  onClick={() =>
                    void run(kind, () => chooseForPartner(game.id, turn.turnNumber, kind))
                  }
                >
                  {SEGMENT_CONTENT[kind].name[language]}
                </Button>
              ))}
            </div>
          </div>
        )
      ) : (
        <div className="grid gap-3">
          {activity && <ActivityIllustration activity={activity} />}
          {activity && (
            <p className="font-display text-lg font-semibold text-crimson">
              {activity.title[language]}
            </p>
          )}
          <blockquote className="font-romance text-2xl leading-snug text-balance text-ink sm:text-[1.75rem]">
            {prompt
              ? promptText(prompt, remote)[language]
              : activity
                ? activity.text[language]
                : '…'}
          </blockquote>
          {!written && (
            <p className="text-ink-muted">
              {confirmation
                ? turn.byMe
                  ? t('responses.instruction.confirmation')
                  : t('responses.instruction.confirmation_other', { username })
                : SEGMENT_CONTENT[shown].instruction[language]}
            </p>
          )}
        </div>
      )}

      {!modeReady && answers && takesResponses(answers) && !choosing ? (
        // Answered in writing or aloud? Not offered until it's known, so a tap can't go the
        // wrong way.
        <p role="status" className="text-ink-muted">
          {t('common.loading')}
        </p>
      ) : written && prompt && mode && !choosing ? (
        <TurnAnswers
          game={game}
          turn={turn}
          prompt={prompt}
          response={written}
          mode={mode}
          onChange={onChange}
        />
      ) : (
        <>
          {problem && <Alert>{problem}</Alert>}

          <div className="grid gap-3">
            {!choosing && !turn.byMe && (
              <p className="text-sm font-semibold text-crimson">
                {photo
                  ? t('photos.turn.waiting', { username })
                  : t('truthOrDare.game.result.waitingDone', { username })}
              </p>
            )}
            {photo && !choosing && turn.byMe && (
              <PhotoTurn game={game} turn={turn} onSent={onChange} />
            )}
            <div className="flex flex-wrap gap-3">
              {!choosing && turn.byMe && !photo && (
                <Button
                  loading={busy === 'done'}
                  disabled={busy !== null}
                  onClick={() => resolve('done')}
                >
                  <Check aria-hidden className="size-5" />
                  {t('truthOrDare.game.result.done')}
                </Button>
              )}
              <Button
                variant="secondary"
                size={!choosing && turn.byMe ? 'md' : 'sm'}
                loading={busy === 'skipped'}
                disabled={busy !== null}
                onClick={() => resolve('skipped')}
              >
                <SkipForward aria-hidden className="size-4.5" />
                {t('truthOrDare.game.result.skip')}
              </Button>
              {!choosing && (
                <Button
                  variant="secondary"
                  size={turn.byMe ? 'md' : 'sm'}
                  loading={busy === 'declined'}
                  disabled={busy !== null}
                  onClick={() => resolve('declined')}
                >
                  <X aria-hidden className="size-4.5" />
                  {t('truthOrDare.game.result.decline')}
                </Button>
              )}
            </div>
            <p className="text-sm text-ink-muted">
              {t('truthOrDare.game.result.noPenalty')}
              {!choosing && <> {t('truthOrDare.game.result.declineHint')}</>}
            </p>
          </div>
        </>
      )}
    </Card>
  )
}
