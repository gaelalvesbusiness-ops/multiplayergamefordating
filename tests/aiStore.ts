// The AI companion's database functions, called the way the Edge Function calls them (with the
// secret key), for the tests. Not a test file itself.
import { randomUUID } from 'node:crypto'
import { StoreError, type TurnStore } from '../supabase/functions/_shared/ai/handler.ts'
import type { createDatabase } from './database.ts'

type Database = Awaited<ReturnType<typeof createDatabase>>

export interface Turn {
  outcome: string
  conversation_id: string
  message_id: string
  body: string
  attempt: number
  context: { role: string; body: string }[]
  max_reply_tokens: number
  max_reply_chars: number
  reply?: { id: string; body: string; status: string; is_mock: boolean } | null
}

/** A refusal from the database becomes a StoreError with its code, as in ai-companion/index.ts. */
async function one<T>(run: () => Promise<{ result: T }[]>): Promise<T> {
  try {
    const [row] = await run()
    return row.result
  } catch (error) {
    const code = error instanceof Error ? error.message : ''
    if (/^[a-z_]{3,40}$/.test(code)) throw new StoreError(code)
    throw error
  }
}

export function aiFunctions(db: Database) {
  const begin = (
    player: string,
    {
      request = randomUUID(),
      conversation = null,
      body = 'Can you explain the rules of tic-tac-toe?',
      language = 'en',
      provider = 'mock',
      model = 'mock',
      reserve = 1000,
    }: {
      request?: string
      conversation?: string | null
      body?: string
      language?: string
      provider?: string
      model?: string
      reserve?: number
    } = {},
  ) =>
    one<Turn>(() =>
      db.asService('select ai_begin_turn($1, $2, $3, $4, $5, $6, $7, $8) as result', [
        player,
        request,
        conversation,
        body,
        language,
        provider,
        model,
        reserve,
      ]),
    )

  const finish = (
    request: string,
    {
      attempt = 1,
      reply = 'Three in a row wins.',
      withheld = false,
      input = 100,
      output = 20,
      cost = 20,
    } = {},
  ) =>
    one<{ outcome: string; reply?: Turn['reply'] }>(() =>
      db.asService('select ai_finish_turn($1, $2, $3, $4, $5, $6, $7) as result', [
        request,
        attempt,
        reply,
        withheld,
        input,
        output,
        cost,
      ]),
    )

  const fail = (
    request: string,
    {
      attempt = 1,
      reason = 'provider_error',
      cost = 0,
    }: { attempt?: number; reason?: string; cost?: number | null } = {},
  ) =>
    one<{ outcome: string }>(() =>
      db.asService('select ai_fail_turn($1, $2, $3, $4) as result', [
        request,
        attempt,
        reason,
        cost,
      ]),
    )

  const recordBlocked = (player: string, request: string, reason = 'personal_info') =>
    one<null>(() =>
      db.asService('select ai_record_blocked($1, $2, $3) as result', [player, request, reason]),
    )

  /** A TurnStore for the handler, with session tokens that stand for players. */
  function store(tokens: Map<string, string>): TurnStore {
    return {
      playerFor: (token) => {
        const id = tokens.get(token)
        // Made-up test accounts, as the test provider requires.
        return Promise.resolve(id ? { id, email: `${id}@example.com` } : null)
      },
      beginTurn: (turn) =>
        begin(turn.playerId, {
          request: turn.requestId,
          conversation: turn.conversationId,
          body: turn.body,
          language: turn.language,
          provider: turn.provider,
          model: turn.model,
          reserve: turn.reserveMicrousd,
        }) as never,
      finishTurn: (turn) =>
        finish(turn.requestId, {
          attempt: turn.attempt,
          reply: turn.reply,
          withheld: turn.withheld,
          input: turn.inputTokens,
          output: turn.outputTokens,
          cost: turn.costMicrousd,
        }) as never,
      failTurn: async (turn) => {
        await fail(turn.requestId, {
          attempt: turn.attempt,
          reason: turn.reason,
          cost: turn.costMicrousd,
        })
      },
      recordBlocked: async (turn) => {
        await recordBlocked(turn.playerId, turn.requestId, turn.reason)
      },
    }
  }

  /**
   * Records that a player agreed to the notice and provider set up now, as give_ai_consent does,
   * without its checks: for tests about something else, such as a suspended player.
   */
  const consent = (player: string) =>
    db.owner(
      `insert into private.ai_consents (player_id, notice_version, provider, language)
       select $1, s.consent_version, s.provider, 'en' from private.ai_settings s
       on conflict do nothing`,
      [player],
    )

  /** A player agreeing for themselves, through give_ai_consent, to what's set up now. */
  const agree = async (player: string, language = 'en') => {
    const [settings] = await db.owner<{ consent_version: string; provider: string }>(
      'select consent_version, provider from private.ai_settings',
    )
    await db.as(player, 'select give_ai_consent($1, $2, $3)', [
      settings.consent_version,
      settings.provider,
      language,
    ])
  }

  return { begin, finish, fail, recordBlocked, store, consent, agree }
}
