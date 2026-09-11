#!/usr/bin/env node
/**
 * Q1 Digital — CLI Script de Validação de Webhooks GitLab <-> ClickUp
 * 
 * Uso:
 *   GITLAB_TOKEN="glpat-xxx" GITLAB_PROJECT_ID="86161811" npx tsx scripts/validate-clickup-gitlab-webhooks.ts
 * 
 * Saída estruturada:
 *   stdout: JSON estrito (único objeto ou array)
 *   stderr: logs estruturados JSON
 *   exit code: 0 se healthy, 1 se degraded/broken
 */

import {
  GitLabClickUpWebhookValidator,
  resolveEnvironmentConfig,
  StructuredLogger,
  WebhookValidationResultSchema,
} from "../src/integrations/gitlab-clickup-webhook-validator.js";

async function main(): Promise<void> {
  const logger = new StructuredLogger("CLI-WebhookValidator");

  try {
    const rawEnv = resolveEnvironmentConfig();

    if (!rawEnv.gitlabToken) {
      logger.error("GITLAB_TOKEN ausente. Forneça via variável de ambiente GITLAB_TOKEN ou autentique via glab.", {
        envPresent: Boolean(process.env.GITLAB_TOKEN),
      });
      process.exit(1);
    }

    logger.info("Iniciando bateria de validação de webhooks GitLab <-> ClickUp", {
      projectIds: rawEnv.projectIds,
      baseUrl: rawEnv.baseUrl,
    });

    const validator = new GitLabClickUpWebhookValidator(rawEnv, { logger });
    const results = await validator.validateAll();

    if (results.length === 0) {
      logger.error("Nenhum webhook contendo 'clickup' encontrado nos projetos fornecidos", {
        projectIds: rawEnv.projectIds,
      });
      process.exit(1);
    }

    // Valida cada resultado contra o schema Zod estrito
    for (const res of results) {
      WebhookValidationResultSchema.parse(res);
    }

    // Se houver 1 resultado, retorna o objeto JSON diretamente; se múltiplos, o array JSON
    const output = results.length === 1 ? results[0] : results;
    process.stdout.write(JSON.stringify(output, null, 2) + "\n");

    // Avaliação de Exit Code: 0 apenas se TODOS forem "healthy"
    const isAllHealthy = results.every((r) => r.overall === "healthy");
    if (isAllHealthy) {
      logger.info("Validação concluída: todos os webhooks estão saudáveis (healthy)", {
        total: results.length,
      });
      process.exit(0);
    } else {
      logger.warn("Validação concluída com falhas ou degradações detectadas", {
        total: results.length,
        broken: results.filter((r) => r.overall === "broken").length,
        degraded: results.filter((r) => r.overall === "degraded").length,
      });
      process.exit(1);
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    const stack = err instanceof Error ? err.stack : undefined;
    logger.error("Erro fatal durante a execução da validação", { message, stack });
    process.exit(1);
  }
}

main();
