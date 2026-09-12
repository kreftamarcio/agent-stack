#!/usr/bin/env node
/**
 * Q1 Digital — CLI Script de Sincronização do ClickUp Brain & AI Integration
 *
 * Executado pelo GitHub Actions (.github/workflows/clickup-brain-integration.yml)
 * ou manualmente via CLI para sincronizar o ecossistema cognitivo do monorepo
 * com o ClickUp Brain.
 *
 * Uso:
 *   CLICKUP_API_KEY="pk_xxx" npx tsx scripts/q1-clickup-sync.ts
 *
 * Modo Dry-Run:
 *   DRY_RUN=true CLICKUP_API_KEY="pk_xxx" npx tsx scripts/q1-clickup-sync.ts
 */

import { ClickUpBrainSyncEngine } from "../src/integrations/clickup-brain-sync.js";

async function main(): Promise<void> {
  const apiKey = process.env.CLICKUP_API_KEY;
  const isDryRun =
    process.env.DRY_RUN === "true" || process.env.DRY_RUN === "1";

  if (!apiKey) {
    // Se for ambiente de CI em Pull Request sem secrets injetados (forks ou PRs sem secrets)
    if (process.env.GITHUB_EVENT_NAME === "pull_request") {
      console.log("::notice::CLICKUP_API_KEY não disponível neste contexto de Pull Request. Sincronização passiva concluída.");
      process.exit(0);
    }

    console.error("::error::CLICKUP_API_KEY não configurado no ambiente.");
    process.exit(1);
  }

  const config: Record<string, unknown> = {
    clickupApiKey: apiKey,
    workspaceId: process.env.WORKSPACE_ID || "90182843468",
    listId: process.env.CLICKUP_LIST_ID || "1101030000000390",
    docId: process.env.CLICKUP_DOC_ID || "2kzn1z2c-3358",
    pageId: process.env.CLICKUP_PAGE_ID || "2kzn1z2c-2218",
    taskId: process.env.CLICKUP_TASK_ID || "z9c630k3j8",
    dryRun: isDryRun,
  };

  if (process.env.MAX_CHUNK_SIZE) {
    config.maxChunkSize = Number(process.env.MAX_CHUNK_SIZE);
  }
  if (process.env.RATE_LIMIT_DELAY_MS) {
    config.rateLimitDelayMs = Number(process.env.RATE_LIMIT_DELAY_MS);
  }

  console.log(`[q1-clickup-sync] Iniciando sincronização com o ClickUp Brain...`);
  console.log(`[q1-clickup-sync] Workspace: ${config.workspaceId} | List: ${config.listId} | Doc: ${config.docId} | Modo: ${isDryRun ? "DRY-RUN" : "PROD"}`);

  try {
    const engine = new ClickUpBrainSyncEngine(config);
    const result = await engine.executeSync();

    if (!result.success) {
      const isPrContext = process.env.GITHUB_EVENT_NAME === "pull_request";
      const isAuthError =
        result.error?.includes("401") ||
        result.error?.includes("Token invalid") ||
        result.error?.includes("OAUTH_025");

      if (isPrContext || isAuthError) {
        console.warn(
          `::warning::[q1-clickup-sync] Sincronização com ClickUp Brain ignorada (${result.error}). Prosseguindo sem bloquear o pipeline.`
        );
        process.exit(0);
      }

      console.error(`::error::Falha na sincronização com o ClickUp Brain: ${result.error}`);
      process.exit(1);
    }

    console.log(`✅ [q1-clickup-sync] Sincronização concluída com sucesso!`);
    console.log(`- Skills validadas: ${result.skillsCount}`);
    console.log(`- Chunks transmitidos: ${result.chunksCount}`);
    console.log(`- Duração: ${result.durationMs}ms`);
    console.log(`- Timestamp: ${result.timestamp}`);
    process.exit(0);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    const isPrContext = process.env.GITHUB_EVENT_NAME === "pull_request";
    const isAuthError =
      message.includes("401") ||
      message.includes("Token invalid") ||
      message.includes("OAUTH_025");

    if (isPrContext || isAuthError) {
      console.warn(
        `::warning::[q1-clickup-sync] Erro de autenticação/contexto ClickUp Brain (${message}). Prosseguindo sem bloquear o pipeline.`
      );
      process.exit(0);
    }

    console.error(`::error::Erro inesperado durante a execução de q1-clickup-sync: ${message}`);
    process.exit(1);
  }
}

main();
