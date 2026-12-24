import { ArrowRight, PartyPopper, SkipForward, X } from 'lucide-react'
import { useState } from 'react'
import type { Prompt } from '@/content/truthOrDare'
import type { PromptResponse } from '@/content/truthOrDare/responses'
import { useTranslation } from '@/hooks/useTranslation'
import {
  resolveTruthOrDareTurn,
  sendTruthOrDareResponse,
  type GameMode,
  type TruthOrDareGame,
  type TruthOrDareTurn,
  type TurnOutcome,
} from '@/services/truthOrDare'
import { PendingResponses, ResponseComposer, ResponseList, useMe, type Answer } from '../responses'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'

/**
 * A round played at a distance: who answers, the answers as they arrive, where to write one, and
 * moving on. Not a chat: one answer from each player who answers, sent in the game. Once the
 * answers the prompt needs are in, either player can go to the next round; either can skip it,
 * or say "not this one", at any time, with no penalty.
 */
export function TurnAnswers({
  game,
  turn,
  prompt,
  response,
  mode,
  onChange,
}: {
  game: TruthOrDareGame
  turn: TruthOrDareTurn
  prompt: Prompt
  response: PromptResponse
  mode: GameMode
  onChange: () => Promise<void>
}) {
  const { t, language } = useTranslation()
  const me = useMe()
  const partner = { ...game.partner }
  const username = partner.username
  const [busy, setBusy] = useState<TurnOutcome | null>(null)
  const [problem, setProblem] = useState<string | null>(null)

  const both = response.answeredBy === 'both'
  const iAnswer = both || turn.byMe
  const theyAnswer = both || !turn.byMe
  const mineSent = turn.responses.some(({ byMe }) => byMe)
  const theirsSent = turn.responses.some(({ byMe }) => !byMe)
  const missingMine = iAnswer && !mineSent
  const missingTheirs = theyAnswer && !theirsSent
  const complete = !missingMine && !missingTheirs
  const pending =
    missingMine && missingTheirs ? 'both' : missingMine ? 'mine' : missingTheirs ? 'theirs' : 'none'

  const choices = response.choices?.map((choice, index) => ({
    value: index + 1,
    label: choice[language],
  }))

  let instruction: string
  if (response.type === 'multiple_choice') {
    instruction = iAnswer
      ? t('responses.instruction.multiple_choice')
      : t('responses.instruction.multiple_choice_other', { username })
  } else if (both) {
    instruction = t('responses.instruction.both_players_response')
  } else {
    instruction = iAnswer
      ? t('responses.instruction.text_response')
      : t('responses.instruction.text_response_other', { username })
  }

  async function send(answer: Answer, clientId: string) {
    const { failure } = await sendTruthOrDareResponse(game.id, turn.turnNumber, clientId, {
      body: answer.body || undefined,
      choice: answer.choice ?? undefined,
    })
    await onChange()
    return failure
  }

  async function resolve(outcome: TurnOutcome) {
    setBusy(outcome)
    setProblem(null)
    const { failure } = await resolveTruthOrDareTurn(game.id, turn.turnNumber, outcome)
    if (failure && failure.code !== 'turn_over') setProblem(failure.message)
    await onChange()
    setBusy(null)
  }

  return (
    <div className="grid gap-4">
      <p className="text-ink-muted">
        {instruction}
        {response.revealTogether && <> {t('responses.instruction.reveal')}</>}
      </p>

      <ResponseList
        responses={turn.responses}
        me={me}
        partner={partner}
        choiceLabel={(choice) => response.choices?.[choice - 1]?.[language]}
        onChange={onChange}
      />

      <PendingResponses pending={pending} partnerName={username} />

      {missingMine && (
        <ResponseComposer
          key={`${game.id}:${turn.turnNumber}:${prompt.id}`}
          draftKey={`${game.id}:${turn.turnNumber}:${prompt.id}`}
          maxLength={mode.maxLength}
          choices={response.type === 'multiple_choice' ? choices : undefined}
          onSend={send}
        />
      )}

      {complete && (
        <p
          role="status"
          className="flex items-center gap-3 rounded-card bg-champagne/15 px-4 py-3 font-display text-xl font-semibold text-wine ring-1 ring-champagne/50 motion-safe:animate-rise"
        >
          <PartyPopper aria-hidden className="size-6 shrink-0 text-crimson" />
          {both
            ? t('responses.bothAnswered')
            : turn.byMe
              ? t('responses.youAnswered')
              : t('responses.theyAnswered', { username })}
        </p>
      )}

      {problem && <Alert>{problem}</Alert>}

      <div className="flex flex-wrap gap-3">
        {complete && (
          <Button
            loading={busy === 'done'}
            disabled={busy !== null}
            onClick={() => void resolve('done')}
          >
            {t('responses.nextRound')}
            <ArrowRight aria-hidden className="size-5" />
          </Button>
        )}
        <Button
          variant="secondary"
          size={complete ? 'sm' : 'md'}
          loading={busy === 'skipped'}
          disabled={busy !== null}
          onClick={() => void resolve('skipped')}
        >
          <SkipForward aria-hidden className="size-4.5" />
          {t('responses.skipChallenge')}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          loading={busy === 'declined'}
          disabled={busy !== null}
          onClick={() => void resolve('declined')}
        >
          <X aria-hidden className="size-4.5" />
          {t('truthOrDare.game.result.decline')}
        </Button>
      </div>
      <p className="text-sm text-ink-muted">
        {t('truthOrDare.game.result.noPenalty')} {t('truthOrDare.game.result.declineHint')}
      </p>
    </div>
  )
}
