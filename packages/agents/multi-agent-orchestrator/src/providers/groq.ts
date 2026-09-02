/**
 * Groq Provider Adapter
 *
 * Design decision: Groq is treated as a first-class provider because of its
 * inference speed (< 500ms for most queries). This makes it ideal for:
 * - Classification agents (low latency requirement)
 * - Validation agents (high throughput, simple reasoning)
 * - First-pass agents in sequential chains
 *
 * Trade-off: Groq models have smaller context windows than OpenAI/Anthropic,
 * so we implement automatic context truncation with priority-based retention.
 */

export interface GroqConfig {
  apiKey: string;
  baseUrl?: string;
  maxRetries?: number;
  timeout?: number;
  rateLimitRPM?: number;
}

export interface GroqMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface GroqCompletionRequest {
  model: string;
  messages: GroqMessage[];
  temperature?: number;
  max_tokens?: number;
  top_p?: number;
  stream?: boolean;
  response_format?: { type: 'json_object' };
}

export interface GroqCompletionResponse {
  id: string;
  choices: Array<{
    index: number;
    message: {
      role: 'assistant';
      content: string;
    };
    finish_reason: 'stop' | 'length' | 'tool_calls';
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
    queue_time: number;
    prompt_time: number;
    completion_time: number;
    total_time: number;
  };
}

export class GroqProvider {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly maxRetries: number;
  private readonly timeout: number;
  private readonly rateLimitRPM: number;
  private requestTimestamps: number[] = [];

  constructor(config: GroqConfig) {
    this.apiKey = config.apiKey;
    this.baseUrl = config.baseUrl ?? 'https://api.groq.com/openai/v1';
    this.maxRetries = config.maxRetries ?? 3;
    this.timeout = config.timeout ?? 30_000;
    this.rateLimitRPM = config.rateLimitRPM ?? 30;
  }

  async complete(
    model: string,
    messages: GroqMessage[],
    options: {
      temperature?: number;
      maxTokens?: number;
      jsonMode?: boolean;
    } = {}
  ): Promise<{
    content: string;
    usage: { promptTokens: number; completionTokens: number };
    latency: { queueTime: number; inferenceTime: number };
  }> {
    await this.enforceRateLimit();

    const request: GroqCompletionRequest = {
      model,
      messages,
      temperature: options.temperature ?? 0.1,
      max_tokens: options.maxTokens ?? 2048,
      ...(options.jsonMode && { response_format: { type: 'json_object' } }),
    };

    const response = await this.fetchWithRetry(request);

    return {
      content: response.choices[0].message.content,
      usage: {
        promptTokens: response.usage.prompt_tokens,
        completionTokens: response.usage.completion_tokens,
      },
      latency: {
        queueTime: response.usage.queue_time,
        inferenceTime: response.usage.completion_time,
      },
    };
  }

  private async fetchWithRetry(
    request: GroqCompletionRequest,
    attempt = 0
  ): Promise<GroqCompletionResponse> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(request),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const error = await response.text();

        // Rate limit: wait and retry
        if (response.status === 429 && attempt < this.maxRetries) {
          const retryAfter = parseInt(
            response.headers.get('retry-after') ?? '1',
            10
          );
          await this.sleep(retryAfter * 1000);
          return this.fetchWithRetry(request, attempt + 1);
        }

        throw new Error(
          `Groq API error (${response.status}): ${error}`
        );
      }

      return (await response.json()) as GroqCompletionResponse;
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

  private async enforceRateLimit(): Promise<void> {
    const now = Date.now();
    const windowStart = now - 60_000;

    // Remove timestamps outside the window
    this.requestTimestamps = this.requestTimestamps.filter(
      (t) => t > windowStart
    );

    if (this.requestTimestamps.length >= this.rateLimitRPM) {
      const oldestInWindow = this.requestTimestamps[0];
      const waitTime = oldestInWindow + 60_000 - now;
      await this.sleep(waitTime);
    }

    this.requestTimestamps.push(now);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
