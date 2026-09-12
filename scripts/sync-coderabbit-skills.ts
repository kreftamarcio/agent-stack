#!/usr/bin/env node
/**
 * 🐰 SKI — SYNC CODERABBIT SKILLS CLI
 * Compila e sincroniza o catálogo de skills auditadas com a configuração do CodeRabbit (.coderabbit.yaml).
 *
 * Uso:
 *   npx tsx scripts/sync-coderabbit-skills.ts
 */

import { existsSync, mkdirSync, copyFileSync } from "node:fs";
import { join } from "node:path";
import { CodeRabbitSkillAdapter } from "../src/review/coderabbit-skill-adapter.js";

async function main(): Promise<void> {
  console.log("================================================================================");
  console.log("🐰 SKI — CODERABBIT ASSISTANT SKILL COMPILER & SYNC");
  console.log("================================================================================");

  const baseDir = process.cwd();
  const adapter = new CodeRabbitSkillAdapter(baseDir);

  const catalog = adapter.loadCatalogSkills();
  console.log(`[coderabbit] Total de skills no catálogo SKI: ${catalog.length}`);

  const rootYamlPath = join(baseDir, ".coderabbit.yaml");
  const syncResult = adapter.syncToFile(rootYamlPath);

  console.log(`[coderabbit] Configuração principal escrita em: ${syncResult.path}`);
  console.log(`[coderabbit] Regras customizadas compiladas: ${syncResult.rulesCount}`);
  console.log(`[coderabbit] Instruções de caminho ativas: ${syncResult.pathInstructionsCount}`);

  // Espelha também em .github/coderabbit.yaml para máxima compatibilidade com GitHub Apps
  const githubDir = join(baseDir, ".github");
  mkdirSync(githubDir, { recursive: true });
  const githubYamlPath = join(githubDir, "coderabbit.yaml");
  copyFileSync(rootYamlPath, githubYamlPath);
  console.log(`[coderabbit] Espelhado com sucesso em: ${githubYamlPath}`);

  // Gera relatório de prompt para agentes
  const prompt = adapter.generateAssistantPrompt();
  const promptDocPath = join(baseDir, "docs", "CODERABBIT_ASSISTANT_PROMPT.md");
  const { writeFileSync } = await import("node:fs");
  writeFileSync(promptDocPath, prompt, "utf8");
  console.log(`[coderabbit] System prompt do assistente salvo em: ${promptDocPath}`);

  console.log("\n✅ Sincronização do CodeRabbit concluída com sucesso!");
  console.log("================================================================================");
}

main().catch((err) => {
  console.error("::error::Falha ao sincronizar CodeRabbit com skills:", err);
  process.exit(1);
});
