/**
 * Anthropic Provider Adapter
 *
 * Design decision: Anthropic is included for tasks requiring:
 * - Long-context reasoning (200K token window)
 * - Precise instruction following (Claude excels at structured output)
 * - XML-mode responses (native to Claude, reduces parsing errors)
 *
 * Trade-off: Higher cost per token than Groq. Use only for agents that
 * need Claude's specific strengths (complex analysis, nuanced writing).
 */

export interface AnthropicConfig {
  apiKey: string;
  baseUrl?: string;
  maxRetries?: number;
  timeout?: number;
  defaultModel?: string;
}

export interface AnthropicMessage {
  role: 'user' | 'assistant';
  content: string | ContentBlock[];
}

export interface ContentBlock {
  type: 'text' | 'image';
  text?: string;
  source?: {
    type: 'base64';
    media_type: string;
    data: string;
  };
}

export interface AnthropicCompletionRequest {
  model: string;
  messages: AnthropicMessage[];
  system?: string;
  max_tokens: number;
  temperature?: number;
  stream?: boolean;
  metadata?: { user_id?: string };
}

export interface AnthropicCompletionResponse {
  id: string;
  type: 'message';
  role: 'assistant';
  content: Array<{ type: 'text'; text: string }>;
  model: string;
  stop_reason: 'end_turn' | 'max_tokens' | 'stop_sequence';
  usage: {
    input_tokens: number;
    output_tokens: number;
  };
}

export class AnthropicProvider {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly maxRetries: number;
  private readonly timeout: number;
  private readonly defaultModel: string;

  constructor(config: AnthropicConfig) {
    this.apiKey = config.apiKey;
    this.baseUrl = config.baseUrl ?? 'https://api.anthropic.com';
    this.maxRetries = config.maxRetries ?? 3;
    this.timeout = config.timeout ?? 120_000; // Claude can be slow for long outputs
    this.defaultModel = config.defaultModel ?? 'claude-sonnet-4-20250514';
  }

  async complete(
    model: string | undefined,
    messages: AnthropicMessage[],
    options: {
      system?: string;
      temperature?: number;
      maxTokens?: number;
      xmlMode?: boolean;
    } = {}
  ): Promise<{
    content: string;
    usage: { promptTokens: number; completionTokens: number };
    stopReason: string;
  }> {
    const systemPrompt = options.xmlMode
      ? `${options.system ?? ''}\n\nRespond using XML tags for structure. Example:\n<analysis>\n  <intent>...</intent>\n  <confidence>0.95</confidence>\n</analysis>`
      : options.system;

    const request: AnthropicCompletionRequest = {
      model: model ?? this.defaultModel,
      messages,
      max_tokens: options.maxTokens ?? 4096,
      temperature: options.temperature ?? 0.1,
      ...(systemPrompt && { system: systemPrompt }),
    };

    const response = await this.fetchWithRetry(request);

    const text = response.content
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('');

    return {
      content: text,
      usage: {
        promptTokens: response.usage.input_tokens,
        completionTokens: response.usage.output_tokens,
      },
      stopReason: response.stop_reason,
    };
  }

  private async fetchWithRetry(
    request: AnthropicCompletionRequest,
    attempt = 0
  ): Promise<AnthropicCompletionResponse> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(`${this.baseUrl}/v1/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify(request),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const error = await response.text();

        // Rate limit or overloaded
        if (
          (response.status === 429 || response.status === 529) &&
          attempt < this.maxRetries
        ) {
          const retryAfter = parseInt(
            response.headers.get('retry-after') ?? '5',
            10
          );
          await this.sleep(retryAfter * 1000);
          return this.fetchWithRetry(request, attempt + 1);
        }

        // Server errors
        if (response.status >= 500 && attempt < this.maxRetries) {
          await this.sleep(2000 * 2 ** attempt);
          return this.fetchWithRetry(request, attempt + 1);
        }

        throw new Error(
          `Anthropic API error (${response.status}): ${error}`
        );
      }

      return (await response.json()) as AnthropicCompletionResponse;
    } catch (error) {
      if (
        attempt < this.maxRetries &&
        error instanceof Error &&
        error.name === 'AbortError'
      ) {
        return this.fetchWithRetry(request, attempt + 1);
      }
      throw error;
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
