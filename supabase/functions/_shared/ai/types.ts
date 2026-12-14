// What the AI companion's parts share. Plain TypeScript, so the same code runs in the Edge
// Function (Deno) and in the tests (Node): nothing here reads the environment or the network.

/** The app's languages. The companion replies in the one the player is using. */
export const LANGUAGES = ['pt-BR', 'en', 'es'] as const
export type Language = (typeof LANGUAGES)[number]

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value)
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

/** One call to a provider: a reply, or a safety classification. */
export interface ProviderRequest {
  purpose: 'reply' | 'moderation'
  system: string
  messages: ChatMessage[]
  maxTokens: number
  language: Language
  /** Aborted when the player leaves, or the time runs out. */
  signal: AbortSignal
}

export interface ProviderResult {
  text: string
  inputTokens: number
  outputTokens: number
  /** The reply was cut short at maxTokens. */
  truncated: boolean
}

/**
 * Every way a provider can fail, the same whichever provider it is:
 *
 *   timeout           no answer in time; it may still have been charged
 *   rate_limited      the provider asked us to slow down
 *   unavailable       the provider is down, or failed
 *   rejected          the provider refused, for safety
 *   invalid_response  an answer we can't use
 *   cancelled         the player left before the answer came
 *   configuration     a missing or wrong key, model or setting: an operator has to fix it
 */
export type ProviderFailure =
  | 'timeout'
  | 'rate_limited'
  | 'unavailable'
  | 'rejected'
  | 'invalid_response'
  | 'cancelled'
  | 'configuration'

export class ProviderError extends Error {
  readonly kind: ProviderFailure
  /** Whether the provider may have charged for the call. */
  readonly mayHaveCharged: boolean

  constructor(kind: ProviderFailure, mayHaveCharged = false) {
    super(kind)
    this.name = 'ProviderError'
    this.kind = kind
    this.mayHaveCharged = mayHaveCharged
  }
}

export interface ChatProvider {
  /** 'mock' for the test provider; the database refuses its replies on the live project. */
  readonly name: string
  readonly model: string
  generate(request: ProviderRequest): Promise<ProviderResult>
}

/** US dollars per million tokens. */
export interface Pricing {
  input: number
  output: number
}
