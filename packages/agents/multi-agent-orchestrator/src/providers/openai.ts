/**
 * OpenAI Provider Adapter
 *
 * Design decision: OpenAI is the default provider for complex reasoning tasks.
 * It supports structured outputs natively (response_format with JSON schema),
 * which eliminates the need for post-hoc parsing in most cases.
 *
 * Trade-off: Higher latency (1-5s) vs Groq (< 500ms), but stronger reasoning
 * and larger context windows. Use for executor/planner agents, not classifiers.
 */

export interface OpenAIConfig {
  apiKey: string;
  organization?: string;
  baseUrl?: string;
  maxRetries?: number;
  timeout?: number;
}

export interface OpenAIMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string | null;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
}

export interface ToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

export interface OpenAITool {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
    strict?: boolean;
  };
}

export interface OpenAICompletionRequest {
  model: string;
  messages: OpenAIMessage[];
  temperature?: number;
  max_tokens?: number;
  tools?: OpenAITool[];
  tool_choice?: 'none' | 'auto' | 'required' | { type: 'function'; function: { name: string } };
  response_format?: { type: 'json_object' } | { type: 'json_schema'; json_schema: Record<string, unknown> };
  stream?: boolean;
}

export interface OpenAICompletionResponse {
  id: string;
  choices: Array<{
    index: number;
    message: OpenAIMessage;
    finish_reason: 'stop' | 'length' | 'tool_calls' | 'content_filter';
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export class OpenAIProvider {
  private readonly apiKey: string;
  private readonly organization?: string | undefined;
  private readonly baseUrl: string;
  private readonly maxRetries: number;
  private readonly timeout: number;

  // Token budget tracking per execution
  private tokenBudget: number = Infinity;
  private tokensConsumed: number = 0;

  constructor(config: OpenAIConfig) {
    this.apiKey = config.apiKey;
    this.organization = config.organization;
    this.baseUrl = config.baseUrl ?? 'https://api.openai.com/v1';
    this.maxRetries = config.maxRetries ?? 3;
    this.timeout = config.timeout ?? 60_000;
  }

  setTokenBudget(maxTokens: number): void {
    this.tokenBudget = maxTokens;
    this.tokensConsumed = 0;
  }

  get remainingBudget(): number {
    return Math.max(0, this.tokenBudget - this.tokensConsumed);
  }

  async complete(
    model: string,
    messages: OpenAIMessage[],
    options: {
      temperature?: number;
      maxTokens?: number;
      tools?: OpenAITool[];
      jsonMode?: boolean;
      jsonSchema?: Record<string, unknown>;
    } = {}
  ): Promise<{
    content: string | null;
    toolCalls?: ToolCall[];
    usage: { promptTokens: number; completionTokens: number };
    finishReason: string;
  }> {
    // Budget guard
    if (this.tokensConsumed >= this.tokenBudget) {
      throw new Error(
        `Token budget exhausted. Consumed: ${this.tokensConsumed}, Budget: ${this.tokenBudget}`
      );
    }

    const request: OpenAICompletionRequest = {
      model,
      messages,
      temperature: options.temperature ?? 0.1,
      max_tokens: options.maxTokens ?? Math.min(4096, this.remainingBudget),
      ...(options.tools && { tools: options.tools, tool_choice: 'auto' }),
      ...(options.jsonSchema
        ? { response_format: { type: 'json_schema', json_schema: options.jsonSchema } }
        : options.jsonMode
          ? { response_format: { type: 'json_object' } }
          : {}),
    };

    const response = await this.fetchWithRetry(request);
    const choice = response.choices[0];

    // Track token consumption
    this.tokensConsumed += response.usage.total_tokens;

    return {
      content: choice.message.content,
      ...(choice.message.tool_calls ? { toolCalls: choice.message.tool_calls } : {}),
      usage: {
        promptTokens: response.usage.prompt_tokens,
        completionTokens: response.usage.completion_tokens,
      },
      finishReason: choice.finish_reason,
    };
  }

  private async fetchWithRetry(
    request: OpenAICompletionRequest,
    attempt = 0
  ): Promise<OpenAICompletionResponse> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      };

      if (this.organization) {
        headers['OpenAI-Organization'] = this.organization;
      }

      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers,
        body: JSON.stringify(request),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const error = await response.text();

        if (response.status === 429 && attempt < this.maxRetries) {
          const retryAfter = parseInt(
            response.headers.get('retry-after') ?? '2',
            10
          );
          await this.sleep(retryAfter * 1000);
          return this.fetchWithRetry(request, attempt + 1);
        }

        if (response.status >= 500 && attempt < this.maxRetries) {
          await this.sleep(1000 * 2 ** attempt);
          return this.fetchWithRetry(request, attempt + 1);
        }

        throw new Error(`OpenAI API error (${response.status}): ${error}`);
      }

      return (await response.json()) as OpenAICompletionResponse;
    } catch (error) {
      if (
        attempt < this.maxRetries &&
        error instanceof Error &&
        (error.name === 'AbortError' || error.message.includes('ECONNRESET'))
      ) {
        await this.sleep(1000 * 2 ** attempt);
        return this.fetchWithRetry(request, attempt + 1);
      }
      throw error;
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
