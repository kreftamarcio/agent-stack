/**
 * Q1 Digital — GitLab <-> ClickUp Webhook Validator
 * Validador end-to-end com tipagem estrita Zod, Circuit Breaker determinístico,
 * timeout de 5s por requisição e logging estruturado.
 */

import { z } from "zod";

// ============================================================================
// 1. SCHEMAS E CONTRATOS ESTRITOS (Zod)
// ============================================================================

export const GitLabHookEventSchema = z.object({
  id: z.number().int(),
  url: z.string().url(),
  name: z.string().optional(),
  description: z.string().optional(),
  created_at: z.string().optional(),
  push_events: z.boolean().optional().default(false),
  tag_push_events: z.boolean().optional().default(false),
  merge_requests_events: z.boolean().optional().default(false),
  pipeline_events: z.boolean().optional().default(false),
  issues_events: z.boolean().optional().default(false),
  note_events: z.boolean().optional().default(false),
  job_events: z.boolean().optional().default(false),
  wiki_page_events: z.boolean().optional().default(false),
  enable_ssl_verification: z.boolean().default(true),
  alert_status: z.string().optional().default("executable"),
  disabled_until: z.string().nullable().optional(),
  token_present: z.boolean().optional().default(false),
  signing_token_present: z.boolean().optional().default(false),
  project_id: z.number().int().optional(),
}).passthrough();

export type GitLabHook = z.infer<typeof GitLabHookEventSchema>;

export const WebhookValidationResultSchema = z.object({
  project: z.string().min(1),
  hook_url: z.string().url(),
  ssl_enabled: z.boolean(),
  secret_configured: z.boolean(),
  events: z.array(z.string()),
  last_delivery_status: z.number().int(),
  last_triggered: z.string(),
  ping_test: z.enum(["pass", "fail"]),
  overall: z.enum(["healthy", "degraded", "broken"]),
}).strict();

export type WebhookValidationResult = z.infer<typeof WebhookValidationResultSchema>;

export const ValidatorConfigSchema = z.object({
  gitlabToken: z.string().min(1, "GITLAB_TOKEN é obrigatório e não pode ser vazio"),
  projectIds: z.array(z.string().min(1)).min(1, "Pelo menos um GITLAB_PROJECT_ID deve ser fornecido"),
  baseUrl: z.string().url().default("https://gitlab.com/api/v4"),
  timeoutMs: z.number().int().positive().default(5000),
  maxFailures: z.number().int().positive().default(3),
});

export type ValidatorConfig = z.infer<typeof ValidatorConfigSchema>;

// ============================================================================
// 2. LOGGING ESTRUTURADO (Sem console.log solto, saída via stderr)
// ============================================================================

export type LogLevel = "DEBUG" | "INFO" | "WARN" | "ERROR";

export interface LogPayload {
  timestamp: string;
  level: LogLevel;
  component: string;
  message: string;
  meta?: Record<string, unknown>;
}

export class StructuredLogger {
  constructor(
    private readonly component = "GitLabClickUpValidator",
    private readonly stream: NodeJS.WritableStream = process.stderr
  ) {}

  public log(level: LogLevel, message: string, meta?: Record<string, unknown>): void {
    const payload: LogPayload = {
      timestamp: new Date().toISOString(),
      level,
      component: this.component,
      message,
      ...(meta && Object.keys(meta).length > 0 ? { meta } : {}),
    };
    this.stream.write(JSON.stringify(payload) + "\n");
  }

  public debug(message: string, meta?: Record<string, unknown>): void {
    if (process.env.DEBUG === "true" || process.env.LOG_LEVEL === "DEBUG") {
      this.log("DEBUG", message, meta);
    }
  }

  public info(message: string, meta?: Record<string, unknown>): void {
    this.log("INFO", message, meta);
  }

  public warn(message: string, meta?: Record<string, unknown>): void {
    this.log("WARN", message, meta);
  }

  public error(message: string, meta?: Record<string, unknown>): void {
    this.log("ERROR", message, meta);
  }
}

// ============================================================================
// 3. RESILIÊNCIA & CIRCUIT BREAKER DETERMINÍSTICO (3 falhas consecutivas)
// ============================================================================

export type CircuitState = "CLOSED" | "OPEN" | "HALF_OPEN";

export class CircuitBreakerOpenError extends Error {
  constructor(message = "Circuit breaker OPEN: teto de falhas atingido (3x). Requisição bloqueada.") {
    super(message);
    this.name = "CircuitBreakerOpenError";
  }
}

export class CircuitBreaker {
  private failureCount = 0;
  private state: CircuitState = "CLOSED";
  private lastFailureTime = 0;

  constructor(
    public readonly maxFailures = 3,
    public readonly resetTimeoutMs = 30000
  ) {}

  public getState(): CircuitState {
    if (this.state === "OPEN" && Date.now() - this.lastFailureTime > this.resetTimeoutMs) {
      this.state = "HALF_OPEN";
    }
    return this.state;
  }

  public canExecute(): boolean {
    const currentState = this.getState();
    return currentState === "CLOSED" || currentState === "HALF_OPEN";
  }

  public recordSuccess(): void {
    this.failureCount = 0;
    this.state = "CLOSED";
  }

  public recordFailure(): void {
    this.failureCount++;
    this.lastFailureTime = Date.now();
    if (this.failureCount >= this.maxFailures) {
      this.state = "OPEN";
    }
  }

  public getFailures(): number {
    return this.failureCount;
  }

  public reset(): void {
    this.failureCount = 0;
    this.state = "CLOSED";
    this.lastFailureTime = 0;
  }
}

// ============================================================================
// 4. MOTOR PRINCIPAL DE VALIDAÇÃO
// ============================================================================

export class GitLabClickUpWebhookValidator {
  private readonly config: ValidatorConfig;
  private readonly circuitBreaker: CircuitBreaker;
  private readonly logger: StructuredLogger;
  private readonly customFetch: typeof fetch;

  constructor(
    rawConfig: unknown,
    options?: {
      logger?: StructuredLogger;
      circuitBreaker?: CircuitBreaker;
      fetchFn?: typeof fetch;
    }
  ) {
    this.config = ValidatorConfigSchema.parse(rawConfig);
    this.logger = options?.logger ?? new StructuredLogger("GitLabClickUpValidator");
    this.circuitBreaker = options?.circuitBreaker ?? new CircuitBreaker(this.config.maxFailures);
    this.customFetch = options?.fetchFn ?? fetch;
  }

  /**
   * Executa requisição HTTP com proteção por timeout (5s) e circuit breaker
   */
  private async safeFetch(
    url: string,
    options: RequestInit = {}
  ): Promise<{ status: number; text: string; data: unknown }> {
    if (!this.circuitBreaker.canExecute()) {
      this.logger.error("Requisição bloqueada pelo Circuit Breaker", {
        url,
        state: this.circuitBreaker.getState(),
        failures: this.circuitBreaker.getFailures(),
      });
      throw new CircuitBreakerOpenError();
    }

    const headers: Record<string, string> = {
      "Accept": "application/json",
      "User-Agent": "q1-agent-stack/1.0.0",
      ...(options.headers as Record<string, string>),
    };

    // Autenticação suporta tokens OAuth e Personal Access Tokens (Bearer + PRIVATE-TOKEN)
    if (this.config.gitlabToken) {
      headers["Authorization"] = `Bearer ${this.config.gitlabToken}`;
      headers["PRIVATE-TOKEN"] = this.config.gitlabToken;
    }

    const signal = AbortSignal.timeout(this.config.timeoutMs);

    try {
      this.logger.debug("Executando HTTP request", { url, method: options.method || "GET" });
      const response = await this.customFetch(url, {
        ...options,
        headers,
        signal,
      });

      const text = await response.text();
      let data: unknown = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = text;
      }

      // 5xx ou falha de infraestrutura conta para o circuit breaker
      if (response.status >= 500) {
        this.circuitBreaker.recordFailure();
        this.logger.warn("Servidor remoto retornou erro 5xx", { status: response.status, url });
      } else {
        this.circuitBreaker.recordSuccess();
      }

      return { status: response.status, text, data };
    } catch (err: unknown) {
      this.circuitBreaker.recordFailure();
      const errorMsg = err instanceof Error ? err.message : String(err);
      this.logger.error("Falha na chamada HTTP (timeout ou conectividade)", {
        url,
        error: errorMsg,
        failures: this.circuitBreaker.getFailures(),
      });
      throw err;
    }
  }

  /**
   * Obtém os hooks do projeto GitLab
   */
  public async getProjectHooks(projectId: string): Promise<GitLabHook[]> {
    const encodedProject = encodeURIComponent(projectId);
    const url = `${this.config.baseUrl}/projects/${encodedProject}/hooks`;

    this.logger.info("Buscando webhooks no GitLab API v4", { projectId, url });
    const { status, data, text } = await this.safeFetch(url);

    if (status !== 200) {
      this.logger.error("Falha ao listar webhooks do projeto", { projectId, status, response: text });
      throw new Error(`GitLab API retornou status ${status} ao listar hooks para o projeto ${projectId}: ${text}`);
    }

    if (!Array.isArray(data)) {
      this.logger.error("Formato inesperado retornado pela API do GitLab", { data });
      throw new Error("Resposta da API de webhooks do GitLab não é um array");
    }

    const hooks: GitLabHook[] = [];
    for (const item of data) {
      const parsed = GitLabHookEventSchema.safeParse(item);
      if (parsed.success) {
        hooks.push(parsed.data);
      } else {
        this.logger.warn("Hook ignorado por incompatibilidade de schema", {
          errors: parsed.error.format(),
        });
      }
    }

    return hooks;
  }

  /**
   * Executa o teste de ping (POST /projects/:id/hooks/:hook_id/test/push_events)
   */
  public async pingTest(projectId: string, hookId: number): Promise<{ pass: boolean; statusCode: number; message: string }> {
    const encodedProject = encodeURIComponent(projectId);
    const url = `${this.config.baseUrl}/projects/${encodedProject}/hooks/${hookId}/test/push_events`;

    this.logger.info("Executando ping_test via push_events", { projectId, hookId, url });

    try {
      const { status, text, data } = await this.safeFetch(url, {
        method: "POST",
      });

      // GitLab retorna 200 ou 201 quando o endpoint ClickUp responde com sucesso
      if (status === 200 || status === 201) {
        this.logger.info("Ping test aprovado com sucesso (200 OK)", { projectId, hookId });
        return { pass: true, statusCode: 200, message: "200 OK" };
      }

      // GitLab retorna 422 quando o endpoint remoto ClickUp rejeita (ex: token inválido, 403, 404)
      let extractedStatus = status;
      if (status === 422) {
        if (text.includes("Invalid token") || text.includes("403")) {
          extractedStatus = 403;
        } else if (text.includes("404") || text.includes("Not Found")) {
          extractedStatus = 404;
        }
      }

      let msg = text;
      if (typeof data === "object" && data !== null && "message" in data) {
        const rawMsg = (data as { message: unknown }).message;
        msg = typeof rawMsg === "object" ? JSON.stringify(rawMsg) : String(rawMsg);
      }

      this.logger.warn("Ping test falhou no endpoint ClickUp", {
        projectId,
        hookId,
        gitLabStatus: status,
        extractedStatus,
        message: msg,
      });

      return { pass: false, statusCode: extractedStatus, message: msg };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      this.logger.error("Ping test abortado por exceção de rede/timeout", { projectId, hookId, error: msg });
      return { pass: false, statusCode: 500, message: msg };
    }
  }

  /**
   * Extrai os eventos habilitados do webhook
   */
  public extractEnabledEvents(hook: GitLabHook): string[] {
    const events: string[] = [];
    if (hook.push_events) events.push("push");
    if (hook.merge_requests_events) events.push("merge_request");
    if (hook.tag_push_events) events.push("tag_push");
    if (hook.pipeline_events) events.push("pipeline");
    if (hook.issues_events) events.push("issues");
    if (hook.note_events) events.push("note");
    if (hook.job_events) events.push("job");
    if (hook.wiki_page_events) events.push("wiki_page");
    return events;
  }

  /**
   * Avalia a saúde geral do webhook
   */
  public calculateOverallHealth(params: {
    pingPass: boolean;
    sslEnabled: boolean;
    secretConfigured: boolean;
    deliveryStatus: number;
    alertStatus?: string;
  }): "healthy" | "degraded" | "broken" {
    const { pingPass, sslEnabled, secretConfigured, deliveryStatus, alertStatus } = params;

    // Se o ping falhar ou o delivery retornar status de erro (>= 400), ou desativado permanente
    if (!pingPass || deliveryStatus >= 400 || alertStatus === "permanently_disabled") {
      return "broken";
    }

    // Se o ping passou, mas falta SSL, falta secret token ou está temporariamente desativado
    if (!sslEnabled || !secretConfigured || alertStatus === "temporarily_disabled") {
      return "degraded";
    }

    return "healthy";
  }

  /**
   * Executa a validação end-to-end em todos os projetos e hooks configurados
   */
  public async validateAll(): Promise<WebhookValidationResult[]> {
    const results: WebhookValidationResult[] = [];

    for (const projectId of this.config.projectIds) {
      this.logger.info("Iniciando validação do projeto", { projectId });
      const hooks = await this.getProjectHooks(projectId);

      // Filtra apenas hooks direcionados ao ClickUp
      const clickupHooks = hooks.filter((h) => h.url.toLowerCase().includes("clickup"));

      if (clickupHooks.length === 0) {
        this.logger.warn("Nenhum webhook do ClickUp encontrado no projeto", { projectId, totalHooks: hooks.length });
        continue;
      }

      this.logger.info("Webhooks do ClickUp identificados", {
        projectId,
        count: clickupHooks.length,
      });

      for (const hook of clickupHooks) {
        const events = this.extractEnabledEvents(hook);
        const ssl_enabled = Boolean(hook.enable_ssl_verification);
        const secret_configured = Boolean(hook.token_present || hook.signing_token_present);
        const last_triggered = new Date().toISOString();

        // Teste de ping push_events
        const ping = await this.pingTest(projectId, hook.id);
        const ping_test = ping.pass ? "pass" : "fail";
        const last_delivery_status = ping.statusCode;

        const overall = this.calculateOverallHealth({
          pingPass: ping.pass,
          sslEnabled: ssl_enabled,
          secretConfigured: secret_configured,
          deliveryStatus: last_delivery_status,
          alertStatus: hook.alert_status,
        });

        const result: WebhookValidationResult = WebhookValidationResultSchema.parse({
          project: projectId,
          hook_url: hook.url,
          ssl_enabled,
          secret_configured,
          events,
          last_delivery_status,
          last_triggered,
          ping_test,
          overall,
        });

        results.push(result);
      }
    }

    return results;
  }
}

// ============================================================================
// 5. HELPER PARA CARREGAR CONFIGURAÇÃO DE AMBIENTE
// ============================================================================

export function resolveEnvironmentConfig(): {
  gitlabToken: string;
  projectIds: string[];
  baseUrl?: string;
} {
  let gitlabToken =
    process.env.GITLAB_TOKEN ||
    process.env.GITLAB_ACCESS_TOKEN ||
    process.env.GITLAB_PERSONAL_ACCESS_TOKEN ||
    "";
  let rawProjectId = process.env.GITLAB_PROJECT_ID || process.env.PROJECT_ID || "";

  // Suporte a extração de glab keyring caso token não esteja explícito no shell
  if (!gitlabToken) {
    try {
      const { execSync } = require("child_process");
      const output = execSync("glab auth status -t 2>/dev/null", { encoding: "utf8" });
      const match = output.match(/Token found in operating system keyring:\s+([a-zA-Z0-9_-]+)/);
      if (match && match[1]) {
        gitlabToken = match[1].trim();
      }
    } catch {
      // Ignora erro se glab não estiver instalado
    }
  }

  if (!rawProjectId) {
    // Default do repositório canônico Q1 Digital
    rawProjectId = "86161811";
  }

  let projectIds: string[] = [];
  try {
    if (rawProjectId.startsWith("[") && rawProjectId.endsWith("]")) {
      projectIds = JSON.parse(rawProjectId);
    } else {
      projectIds = rawProjectId.split(",").map((s) => s.trim()).filter(Boolean);
    }
  } catch {
    projectIds = [rawProjectId];
  }

  return {
    gitlabToken,
    projectIds,
    baseUrl: process.env.GITLAB_API_BASE_URL || "https://gitlab.com/api/v4",
  };
}
