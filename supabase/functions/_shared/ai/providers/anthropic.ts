// Claude, through Anthropic's official SDK. The Edge Function makes the SDK's client and passes it
// here, with a function that sorts its errors (ai-companion/index.ts), so this file doesn't depend
// on the SDK and can be tested with a stand-in.
//
// Each call: no extended thinking and low effort (short replies, quick and cheap; the model
// accepts thinking off at effort high or below), no sampling settings (the model refuses them), a
// token limit, a time limit and no retries: each call the SDK made would be charged, and only one
// could be counted. A safety refusal from the model is a ProviderError('rejected'), never shown
// as a reply.

import {
  ProviderError,
  type ChatProvider,
  type ProviderFailure,
  type ProviderRequest,
  type ProviderResult,
} from '../types.ts'

/** The part of the SDK's client this uses. */
export interface AnthropicClient {
  messages: {
    create(
      params: {
        model: string
        max_tokens: number
        system: string
        messages: { role: 'user' | 'assistant'; content: string }[]
        thinking: { type: 'disabled' }
        output_config: { effort: 'low' }
      },
      options: { signal: AbortSignal; timeout: number; maxRetries: 0 },
    ): PromiseLike<{
      content: { type: string; text?: string }[]
      stop_reason: string | null
      usage: { input_tokens: number; output_tokens: number }
    }>
  }
}

export interface AnthropicOptions {
  client: AnthropicClient
  model: string
  timeoutMs: number
  /** Sorts an error the SDK threw. Unknown errors count as the provider being unavailable. */
  classifyError: (error: unknown) => ProviderFailure
}

export function createAnthropicProvider(options: AnthropicOptions): ChatProvider {
  return {
    name: 'anthropic',
    model: options.model,
    async generate(request: ProviderRequest): Promise<ProviderResult> {
      let response
      try {
        response = await options.client.messages.create(
          {
            model: options.model,
            max_tokens: request.maxTokens,
            system: request.system,
            messages: request.messages,
            thinking: { type: 'disabled' },
            output_config: { effort: 'low' },
          },
          { signal: request.signal, timeout: options.timeoutMs, maxRetries: 0 },
        )
      } catch (error) {
        if (error instanceof ProviderError) throw error
        const kind = request.signal.aborted ? 'cancelled' : options.classifyError(error)
        // A call cut off part-way may have been charged; one the provider turned away wasn't.
        throw new ProviderError(kind, kind === 'timeout' || kind === 'cancelled')
      }

      if (response.stop_reason === 'refusal') throw new ProviderError('rejected', true)
      const text = response.content
        .filter((block) => block.type === 'text' && typeof block.text === 'string')
        .map((block) => block.text)
        .join('')
        .trim()
      if (!text) throw new ProviderError('invalid_response', true)
      return {
        text,
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
        truncated: response.stop_reason === 'max_tokens',
      }
    },
  }
}

/**
 * How to sort errors by their HTTP status, for SDKs whose classes the caller can't check, and as
 * the fallback: 429 rate limited; 401, 403 and 404 (a wrong key or model) configuration; 400
 * and 413 a request the provider won't take, which is ours to fix; the rest unavailable.
 */
export function failureFromStatus(status: number | undefined): ProviderFailure {
  if (status === 429) return 'rate_limited'
  if (status === 401 || status === 403 || status === 404) return 'configuration'
  if (status === 400 || status === 413 || status === 422) return 'configuration'
  if (status === 408) return 'timeout'
  return 'unavailable'
}
