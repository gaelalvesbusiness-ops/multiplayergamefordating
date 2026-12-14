// The test provider. Deterministic, free, and never sent anywhere: it makes the companion testable
// without an AI subscription. Its replies start with a label, and the database marks them
// (ai_messages.is_mock) and refuses them wherever ai_settings.allow_mock_replies is off, which it is
// on the live project. Nothing ever falls back to it.
//
// What a message contains picks what happens, so tests can ask for each case:
//
//   [[mock:slow]]          answers after 1.5 seconds
//   [[mock:timeout]]       never answers (until the call is aborted)
//   [[mock:outage]]        the provider is down
//   [[mock:rate-limit]]    the provider asks us to slow down
//   [[mock:rejected]]      the provider refuses, for safety
//   [[mock:interrupted]]   the answer breaks off: unusable
//   [[mock:unsafe-reply]]  answers with something the safety checks must withhold
//   [[mock:flag-input]]    the safety classifier flags the message
//   [[mock:flag-reply]]    the safety classifier flags the reply
//   [[mock:moderation-down]]  the safety classifier is down
//   [[mock:reply-moderation-down]]  the safety classifier is down when it checks the reply
//   [[mock:long]]          answers at the length limit, cut short
//
// Anything else gets a friendly reply in the player's language. Token counts are a quarter of the
// characters, so costs can be checked.

import {
  ProviderError,
  type ChatProvider,
  type Language,
  type ProviderRequest,
  type ProviderResult,
} from '../types.ts'

export const MOCK_LABEL: Record<Language, string> = {
  'pt-BR': '[Resposta de teste]',
  en: '[Test reply]',
  es: '[Respuesta de prueba]',
}

const REPLIES: Record<Language, string[]> = {
  'pt-BR': [
    'Que legal! Me conta mais: o que você mais gosta de fazer no tempo livre?',
    'Boa pergunta! Que tal uma partida de Jogo da Velha para relaxar?',
    'Adorei a ideia. Qual foi o último filme ou série que você curtiu?',
  ],
  en: [
    'That sounds fun! Tell me more: what do you most like doing in your free time?',
    'Good question! How about a game of Tic-tac-toe to relax?',
    'I like that idea. What was the last film or series you enjoyed?',
  ],
  es: [
    '¡Qué divertido! Cuéntame más: ¿qué es lo que más te gusta hacer en tu tiempo libre?',
    '¡Buena pregunta! ¿Qué tal una partida de Tres en raya para relajarte?',
    'Me gusta la idea. ¿Cuál fue la última película o serie que disfrutaste?',
  ],
}

const tokens = (text: string) => Math.max(1, Math.ceil(text.length / 4))

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new ProviderError('cancelled'))
      return
    }
    const timer = setTimeout(resolve, ms)
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer)
        reject(new ProviderError('cancelled', true))
      },
      { once: true },
    )
  })
}

/** A small, stable number from a text, to pick a reply. */
function pick(text: string, count: number): number {
  let hash = 0
  for (const char of text) hash = (hash * 31 + (char.codePointAt(0) ?? 0)) % 1_000_003
  return hash % count
}

export interface MockOptions {
  /** How long a slow reply takes, in milliseconds. */
  slowMs?: number
}

export function createMockProvider({ slowMs = 1500 }: MockOptions = {}): ChatProvider {
  return {
    name: 'mock',
    model: 'mock',
    async generate(request: ProviderRequest): Promise<ProviderResult> {
      const everything = request.messages.map((message) => message.content).join('\n')
      const last = request.messages.at(-1)?.content ?? ''
      const has = (scenario: string) => last.includes(`[[mock:${scenario}]]`)
      const inputTokens = tokens(request.system) + tokens(everything)

      if (request.purpose === 'moderation') {
        if (has('moderation-down')) throw new ProviderError('unavailable')
        const fromCompanion = request.system.includes('written by the AI companion')
        const flagged = fromCompanion ? has('flag-reply') : has('flag-input')
        return {
          text: flagged ? 'HARASSMENT' : 'ALLOW',
          inputTokens,
          outputTokens: 1,
          truncated: false,
        }
      }

      if (has('outage')) throw new ProviderError('unavailable')
      if (has('rate-limit')) throw new ProviderError('rate_limited')
      if (has('rejected')) throw new ProviderError('rejected')
      if (has('interrupted')) throw new ProviderError('invalid_response', true)
      if (has('timeout')) {
        await wait(10 * 60_000, request.signal)
      }
      if (has('slow')) await wait(slowMs, request.signal)
      if (request.signal.aborted) throw new ProviderError('cancelled', true)

      const label = MOCK_LABEL[request.language]
      let text: string
      if (has('unsafe-reply')) {
        text = `${label} I love you, and I'm a real person.`
      } else if (has('long')) {
        text = `${label} ${'Tic-tac-toe is a game for two. '.repeat(200)}`.slice(
          0,
          request.maxTokens * 4,
        )
      } else {
        const replies = REPLIES[request.language]
        text = `${label} ${replies[pick(last, replies.length)]}`
      }
      // So the classifier, checking the reply, knows what to do.
      if (has('flag-reply')) text = `${text} [[mock:flag-reply]]`
      if (has('reply-moderation-down')) text = `${text} [[mock:moderation-down]]`
      return {
        text,
        inputTokens,
        outputTokens: tokens(text),
        truncated: has('long'),
      }
    },
  }
}
