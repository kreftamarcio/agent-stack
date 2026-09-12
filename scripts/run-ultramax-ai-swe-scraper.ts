#!/usr/bin/env node
/**
 * 🚀 SKI — ULTRAMAX AI & SWE HARVESTER CLI
 * Mineração profunda das melhores skills mundiais para:
 * 1. Engenharia de Software com IA (AI SWE)
 * 2. Engenharia de Sistemas de IA (SOTA AI Engineering)
 *
 * Utiliza:
 * - GitHub Discovery Engine (Git Trees & Code Search com cota de alta taxa)
 * - Firecrawl API (Extração e Parsing Estruturado de Docs & Repos)
 * - Tavily API (Descoberta Semântica SOTA)
 * - CrawlForge & Zyte (Motores de contingência)
 * - Catálogo Global Local (~/.gemini/config/skills)
 * - Ingestão Atômica e Atualização do Assistente CodeRabbit
 */

import { UltramaxSkillHarvester } from "../src/scraper/ultramax-skill-harvester.js";
import { CodeRabbitSkillAdapter } from "../src/review/coderabbit-skill-adapter.js";
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

async function main(): Promise<void> {
  console.log("================================================================================");
  console.log("🚀 SKI — ULTRAMAX AI & SWE SKILL HARVESTER");
  console.log("================================================================================");

  if (typeof (process as any).loadEnvFile === "function") {
    try {
      (process as any).loadEnvFile(".env");
    } catch {
      // .env opcional
    }
  }

  const harvester = new UltramaxSkillHarvester({
    githubToken: process.env.GITHUB_TOKEN,
    crawlforgeKey: process.env.CRAWLFORGE_API_KEY,
    zyteKey: process.env.ZYTE_API_KEY,
    tavilyKey: process.env.TAVILY_API_KEY,
    firecrawlKey: process.env.FIRECRAWL_API_KEY,
  });

  console.log("[harvester] Iniciando mineração com motores de busca e extração multi-cloud...");
  const startTime = Date.now();

  const candidates = await harvester.harvestAll({
    concurrency: 12,
    minScore: 3,
  });

  console.log(`[harvester] Total de candidatos únicos minerados: ${candidates.length}`);

  const baseDir = process.cwd();
  console.log(`[harvester] Ingerindo candidatos com validação estrita Zod...`);
  const ingestResult = harvester.ingestCandidates(candidates, baseDir);

  console.log(`[harvester] Novas skills ingeridas: ${ingestResult.ingestedCount}`);
  console.log(`[harvester] Tamanho total do catálogo: ${ingestResult.newRegistrySize}`);

  // Sincroniza catálogo atualizado com CodeRabbit
  console.log("\n[coderabbit] Sincronizando catálogo atualizado com o assistente CodeRabbit...");
  const adapter = new CodeRabbitSkillAdapter(baseDir);
  const rootYamlPath = join(baseDir, ".coderabbit.yaml");
  const syncResult = adapter.syncToFile(rootYamlPath);

  const githubDir = join(baseDir, ".github");
  mkdirSync(githubDir, { recursive: true });
  const githubYamlPath = join(githubDir, "coderabbit.yaml");
  copyFileSync(rootYamlPath, githubYamlPath);

  const prompt = adapter.generateAssistantPrompt();
  const promptDocPath = join(baseDir, "docs", "CODERABBIT_ASSISTANT_PROMPT.md");
  writeFileSync(promptDocPath, prompt, "utf8");

  const durationSec = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`\n✅ ULTRAMAX HARVEST & CODERABBIT SYNC CONCLUÍDOS EM ${durationSec}s!`);
  console.log(`   - Ingeridas: ${ingestResult.ingestedCount}`);
  console.log(`   - Catálogo total: ${ingestResult.newRegistrySize} skills`);
  console.log(`   - Regras CodeRabbit: ${syncResult.rulesCount}`);
  console.log(`   - Relatório JSON: reports/ULTRAMAX_AI_SWE_HARVEST_REPORT.json`);
  console.log(`   - Relatório Markdown: reports/ULTRAMAX_AI_SWE_HARVEST_REPORT.md`);
  console.log("================================================================================");
}

main().catch((err) => {
  console.error("::error::Falha crítica no Ultramax Skill Harvester:", err);
  process.exit(1);
});
