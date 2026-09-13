/**
 * Q1 Digital — Antigravity Webhook Bridge & Agent Automation Gateway
 * 
 * Contratos estritos Zod, verificação criptográfica HMAC-SHA256,
 * deduplicação idempotente, circuit breaker determinístico e
 * dispatch autônomo para o agente Antigravity IDE & ClickUp Brain.
 */

import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { IdempotencyStore, MemoryIdempotencyStore } from "../idempotency/idempotency-store.js";

// ============================================================================
// 1. SCHEMAS E CONTRATOS ESTRITOS (Zod)
// ============================================================================

export const ClickUpHistoryItemSchema = z.object({
  id: z.string().min(1),
  type: z.number().int(),
  date: z.string().min(1),
  field: z.string().optional(),
  parent_id: z.string().optional(),
  data: z.record(z.unknown()).optional(),
  source: z.string().optional(),
  user: z.object({
    id: z.number().int(),
    username: z.string().optional(),
    email: z.string().optional(),
    color: z.string().optional(),
    initials: z.string().optional(),
    profilePicture: z.string().nullable().optional(),
  }).passthrough(),
  before: z.unknown().optional(),
  after: z.unknown().optional(),
}).passthrough();

export type ClickUpHistoryItem = z.infer<typeof ClickUpHistoryItemSchema>;

export const ClickUpWebhookPayloadSchema = z.object({
  event: z.enum([
    "taskCreated",
    "taskUpdated",
    "taskDeleted",
    "taskStatusUpdated",
    "taskPriorityUpdated",
    "taskCommentPosted",
    "taskCommentUpdated",
    "taskMoved",
  ]),
  history_items: z.array(ClickUpHistoryItemSchema).default([]),
  task_id: z.string().min(1),
  webhook_id: z.string().min(1),
  space_id: z.union([z.string(), z.number()]).optional(),
  list_id: z.union([z.string(), z.number()]).optional(),
  folder_id: z.union([z.string(), z.number()]).optional(),
}).passthrough();

export type ClickUpWebhookPayload = z.infer<typeof ClickUpWebhookPayloadSchema>;

export const GitLabProjectSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  description: z.string().nullable().optional(),
  web_url: z.string().url(),
  git_ssh_url: z.string().optional(),
  git_http_url: z.string().optional(),
  namespace: z.string().optional(),
  path_with_namespace: z.string().optional(),
}).passthrough();

export const GitLabWebhookPayloadSchema = z.object({
  object_kind: z.enum(["push", "tag_push", "issue", "note", "merge_request", "wiki_page", "pipeline", "build"]),
  event_name: z.string().optional(),
  before: z.string().optional(),
  after: z.string().optional(),
  ref: z.string().optional(),
  checkout_sha: z.string().optional(),
  user_name: z.string().optional(),
  project: GitLabProjectSchema,
  commits: z.array(z.object({
    id: z.string(),
    message: z.string(),
    title: z.string().optional(),
    timestamp: z.string().optional(),
    url: z.string().optional(),
    author: z.object({
      name: z.string(),
      email: z.string(),
    }),
  }).passthrough()).optional().default([]),
  object_attributes: z.record(z.unknown()).optional(),
}).passthrough();

export type GitLabWebhookPayload = z.infer<typeof GitLabWebhookPayloadSchema>;

export const GitHubRepositorySchema = z.object({
  id: z.number().int(),
  name: z.string(),
  full_name: z.string(),
  html_url: z.string().url(),
  ssh_url: z.string().optional(),
  clone_url: z.string().optional(),
  owner: z.object({
    login: z.string(),
    id: z.number().int(),
  }).passthrough(),
}).passthrough();

export const GitHubWebhookPayloadSchema = z.object({
  action: z.string().optional(),
  ref: z.string().optional(),
  before: z.string().optional(),
  after: z.string().optional(),
  repository: GitHubRepositorySchema,
  commits: z.array(z.object({
    id: z.string(),
    message: z.string(),
    author: z.object({
      name: z.string(),
      email: z.string(),
    }).passthrough(),
  }).passthrough()).optional().default([]),
  pull_request: z.record(z.unknown()).optional(),
  workflow_run: z.record(z.unknown()).optional(),
  sender: z.record(z.unknown()).optional(),
}).passthrough();

export type GitHubWebhookPayload = z.infer<typeof GitHubWebhookPayloadSchema>;

export const AntigravityActionTypeSchema = z.enum([
  "AUTONOMOUS_EXECUTION",
  "TDD_VERIFICATION",
  "CODE_AUDIT",
  "CATALOG_SYNC",
  "PASS_THROUGH",
]);

export type AntigravityActionType = z.infer<typeof AntigravityActionTypeSchema>;

export const AntigravityDispatchResultSchema = z.object({
  success: z.boolean(),
  action: AntigravityActionTypeSchema,
  taskId: z.string().optional(),
  projectId: z.number().optional(),
  dispatchedAt: z.string(),
  message: z.string(),
  evidence: z.record(z.unknown()).optional(),
}).strict();

export type AntigravityDispatchResult = z.infer<typeof AntigravityDispatchResultSchema>;

// ============================================================================
// 2. SEGURANÇA E VERIFICAÇÃO CRIPTOGRÁFICA
// ============================================================================

/**
 * Validação de assinatura HMAC-SHA256 do ClickUp (header X-Signature)
 */
export function verifyClickUpSignature(rawBody: string, signature: string, secret: string): boolean {
  if (!signature || !secret || !rawBody) {
    return false;
  }
  try {
    const expected = createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
    const sigBuf = Buffer.from(signature, "hex");
    const expBuf = Buffer.from(expected, "hex");
    if (sigBuf.length !== expBuf.length) {
      return false;
    }
    return timingSafeEqual(sigBuf, expBuf);
  } catch {
    return false;
  }
}

/**
 * Validação de token de segurança do GitLab (header X-Gitlab-Token)
 */
export function verifyGitLabToken(token: string, expectedToken: string): boolean {
  if (!token || !expectedToken) {
    return false;
  }
  try {
    const tokenBuf = Buffer.from(token, "utf8");
    const expBuf = Buffer.from(expectedToken, "utf8");
    if (tokenBuf.length !== expBuf.length) {
      return false;
    }
    return timingSafeEqual(tokenBuf, expBuf);
  } catch {
    return false;
  }
}

/**
 * Validação de assinatura HMAC-SHA256 do GitHub (header X-Hub-Signature-256)
 */
export function verifyGitHubSignature(rawBody: string, signatureHeader: string, secret: string): boolean {
  if (!signatureHeader || !secret || !rawBody) {
    return false;
  }
  try {
    const parts = signatureHeader.split("=");
    const sigHex = parts.length === 2 ? parts[1] : signatureHeader;
    const expectedHex = createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
    const sigBuf = Buffer.from(sigHex, "hex");
    const expBuf = Buffer.from(expectedHex, "hex");
    if (sigBuf.length !== expBuf.length) {
      return false;
    }
    return timingSafeEqual(sigBuf, expBuf);
  } catch {
    return false;
  }
}

// ============================================================================
// 3. MOTOR DE DISPATCH & AUTOMAÇÃO (AntigravityWebhookBridgeEngine)
// ============================================================================

export interface BridgeEngineConfig {
  clickupSecret: string;
  gitlabSecret: string;
  githubSecret?: string;
  maxAttempts?: number;
  idempotencyStore?: IdempotencyStore;
  onDispatch?: (action: AntigravityActionType, payload: unknown) => Promise<void>;
}

export class AntigravityWebhookBridgeEngine {
  private readonly idempotencyStore: IdempotencyStore;
  private readonly maxAttempts: number;

  constructor(private readonly config: BridgeEngineConfig) {
    this.maxAttempts = config.maxAttempts ?? 3;
    this.idempotencyStore = config.idempotencyStore ?? new MemoryIdempotencyStore();
  }

  /**
   * Processa evento vindo do ClickUp
   */
  public async handleClickUpEvent(
    rawBody: string,
    signature: string
  ): Promise<AntigravityDispatchResult> {
    if (!verifyClickUpSignature(rawBody, signature, this.config.clickupSecret)) {
      return {
        success: false,
        action: "PASS_THROUGH",
        dispatchedAt: new Date().toISOString(),
        message: "Assinatura HMAC-SHA256 inválida ou ausente.",
      };
    }

    const json = JSON.parse(rawBody);
    const parsed = ClickUpWebhookPayloadSchema.safeParse(json);
    if (!parsed.success) {
      return {
        success: false,
        action: "PASS_THROUGH",
        dispatchedAt: new Date().toISOString(),
        message: `Payload do ClickUp não atende ao contrato: ${parsed.error.message}`,
      };
    }

    const payload = parsed.data;
    const dedupeKey = `${payload.webhook_id}:${payload.task_id}:${payload.event}`;

    if (await this.idempotencyStore.has(dedupeKey)) {
      return {
        success: true,
        action: "PASS_THROUGH",
        taskId: payload.task_id,
        dispatchedAt: new Date().toISOString(),
        message: "Evento duplicado ignorado com sucesso (idempotência garantida).",
      };
    }
    await this.idempotencyStore.add(dedupeKey);

    // Decisão da Ação Autônoma
    let action: AntigravityActionType = "PASS_THROUGH";
    let message = `Evento ${payload.event} recebido para a tarefa ${payload.task_id}`;

    if (payload.event === "taskStatusUpdated") {
      const statusItem = payload.history_items.find((h) => h.field === "status");
      const targetStatus = String(statusItem?.after || "").toLowerCase();

      if (targetStatus.includes("ready") || targetStatus.includes("development") || targetStatus.includes("testing")) {
        action = "TDD_VERIFICATION";
        message = `Status avançado para '${targetStatus}'. Disparando gate de verificação TDD & Auditoria.`;
      }
    } else if (payload.event === "taskCommentPosted") {
      const commentItem = payload.history_items.find((h) => h.field === "comment");
      const commentText = JSON.stringify(commentItem?.after || "");

      if (commentText.includes("@antigravity") || commentText.includes("/executar") || commentText.includes("/audit")) {
        action = "AUTONOMOUS_EXECUTION";
        message = "Menção ao agente Antigravity detectada no comentário. Disparando execução autônoma.";
      }
    }

    if (this.config.onDispatch && action !== "PASS_THROUGH") {
      await this.config.onDispatch(action, payload);
    }

    return {
      success: true,
      action,
      taskId: payload.task_id,
      dispatchedAt: new Date().toISOString(),
      message,
      evidence: {
        event: payload.event,
        historyItemsCount: payload.history_items.length,
      },
    };
  }

  /**
   * Processa evento vindo do GitLab
   */
  public async handleGitLabEvent(
    rawBody: string,
    token: string
  ): Promise<AntigravityDispatchResult> {
    if (!verifyGitLabToken(token, this.config.gitlabSecret)) {
      return {
        success: false,
        action: "PASS_THROUGH",
        dispatchedAt: new Date().toISOString(),
        message: "Token de segurança do GitLab inválido ou ausente.",
      };
    }

    const json = JSON.parse(rawBody);
    const parsed = GitLabWebhookPayloadSchema.safeParse(json);
    if (!parsed.success) {
      return {
        success: false,
        action: "PASS_THROUGH",
        dispatchedAt: new Date().toISOString(),
        message: `Payload do GitLab não atende ao contrato: ${parsed.error.message}`,
      };
    }

    const payload = parsed.data;
    const dedupeKey = `gitlab:${payload.project.id}:${payload.object_kind}:${payload.checkout_sha || payload.before || "0"}`;

    if (await this.idempotencyStore.has(dedupeKey)) {
      return {
        success: true,
        action: "PASS_THROUGH",
        projectId: payload.project.id,
        dispatchedAt: new Date().toISOString(),
        message: "Evento do GitLab duplicado ignorado com sucesso.",
      };
    }
    await this.idempotencyStore.add(dedupeKey);

    let action: AntigravityActionType = "CODE_AUDIT";
    let message = `Evento '${payload.object_kind}' no projeto ${payload.project.name} recebido.`;

    if (payload.object_kind === "push") {
      message = `Push com ${payload.commits.length} commit(s) em ${payload.ref}. Disparando auditoria de código e checagem de contratos.`;
    } else if (payload.object_kind === "merge_request") {
      message = "Merge Request atualizada. Executando quality gate de testes e integridade.";
    }

    if (this.config.onDispatch) {
      await this.config.onDispatch(action, payload);
    }

    return {
      success: true,
      action,
      projectId: payload.project.id,
      dispatchedAt: new Date().toISOString(),
      message,
      evidence: {
        object_kind: payload.object_kind,
        commitsCount: payload.commits.length,
        ref: payload.ref,
      },
    };
  }

  /**
   * Processa evento vindo do GitHub
   */
  public async handleGitHubEvent(
    rawBody: string,
    signatureHeader: string
  ): Promise<AntigravityDispatchResult> {
    if (this.config.githubSecret && !verifyGitHubSignature(rawBody, signatureHeader, this.config.githubSecret)) {
      return {
        success: false,
        action: "PASS_THROUGH",
        dispatchedAt: new Date().toISOString(),
        message: "Assinatura HMAC-SHA256 do GitHub (X-Hub-Signature-256) inválida ou ausente.",
      };
    }

    const json = JSON.parse(rawBody);
    const parsed = GitHubWebhookPayloadSchema.safeParse(json);
    if (!parsed.success) {
      return {
        success: false,
        action: "PASS_THROUGH",
        dispatchedAt: new Date().toISOString(),
        message: `Payload do GitHub não atende ao contrato: ${parsed.error.message}`,
      };
    }

    const payload = parsed.data;
    const dedupeKey = `github:${payload.repository.id}:${payload.after || payload.action || "dispatch"}:${payload.ref || "root"}`;

    if (await this.idempotencyStore.has(dedupeKey)) {
      return {
        success: true,
        action: "PASS_THROUGH",
        projectId: payload.repository.id,
        dispatchedAt: new Date().toISOString(),
        message: "Evento do GitHub duplicado ignorado com sucesso (idempotência garantida).",
      };
    }
    await this.idempotencyStore.add(dedupeKey);

    let action: AntigravityActionType = "CODE_AUDIT";
    let message = `Evento recebido do repositório ${payload.repository.full_name}.`;

    if (payload.commits && payload.commits.length > 0) {
      message = `Push com ${payload.commits.length} commit(s) em ${payload.ref} no repositório ${payload.repository.full_name}. Disparando auditoria e verificação TDD.`;
    } else if (payload.pull_request) {
      action = "TDD_VERIFICATION";
      message = `Pull Request detectado em ${payload.repository.full_name}. Disparando quality gate de testes e integridade.`;
    }

    if (this.config.onDispatch) {
      await this.config.onDispatch(action, payload);
    }

    return {
      success: true,
      action,
      projectId: payload.repository.id,
      dispatchedAt: new Date().toISOString(),
      message,
      evidence: {
        repo: payload.repository.full_name,
        commitsCount: payload.commits?.length || 0,
        ref: payload.ref,
      },
    };
  }
}
