#!/usr/bin/env node
/**
 * 🌌 SKI — GALAXY ULTRAMASTER SKILL HARVESTER CLI
 * Mineração galáctica das melhores skills do mundo e de todo o ecossistema de IA.
 *
 * Utiliza:
 * - Tavily Discovery Engine
 * - Firecrawl Scraper Engine
 * - GitHub Discovery Engine (Git Trees & Code Search)
 * - CrawlForge & Zyte Failover
 * - Ingestão Atômica com Contratos Zod
 * - Sincronização com o assistente CodeRabbit
 */

import { GalaxySkillHarvester } from "../src/scraper/galaxy-skill-harvester.js";
import { CodeRabbitSkillAdapter } from "../src/review/coderabbit-skill-adapter.js";
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

async function main(): Promise<void> {
  console.log("================================================================================");
  console.log("🌌 SKI — GALAXY ULTRAMASTER SKILL HARVESTER");
  console.log("================================================================================");

  if (typeof (process as any).loadEnvFile === "function") {
    try {
      (process as any).loadEnvFile(".env");
    } catch {
      // .env opcional
    }
  }

  const harvester = new GalaxySkillHarvester({
    githubToken: process.env.GITHUB_TOKEN,
    crawlforgeKey: process.env.CRAWLFORGE_API_KEY,
    zyteKey: process.env.ZYTE_API_KEY,
    tavilyKey: process.env.TAVILY_API_KEY,
    firecrawlKey: process.env.FIRECRAWL_API_KEY,
  });

  const startTime = Date.now();
  console.log("[galaxy] Disparando mineração através da rede distribuída de motores...");

  const candidates = await harvester.harvestGalaxy(undefined, {
    concurrency: 20,
    minScore: 3,
  });

  const baseDir = process.cwd();
  console.log(`[galaxy] Ingerindo candidatos com validação determinística Zod...`);
  const ingestResult = harvester.ingestGalaxy(candidates, baseDir);

  console.log(`[galaxy] Novas skills galácticas adicionadas: ${ingestResult.ingestedCount}`);
  console.log(`[galaxy] Tamanho final do catálogo oficial: ${ingestResult.newRegistrySize}`);

  // Sincroniza com CodeRabbit
  console.log("\n[coderabbit] Sincronizando catálogo completo com o assistente CodeRabbit...");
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
  console.log(`\n🌌 GALAXY HARVEST & CODERABBIT SYNC CONCLUÍDOS EM ${durationSec}s!`);
  console.log(`   - Novas skills ingeridas: ${ingestResult.ingestedCount}`);
  console.log(`   - Catálogo total: ${ingestResult.newRegistrySize} skills`);
  console.log(`   - Regras CodeRabbit: ${syncResult.rulesCount}`);
  console.log(`   - Relatório JSON: reports/GALAXY_SKILL_HARVEST_REPORT.json`);
  console.log(`   - Relatório Markdown: reports/GALAXY_SKILL_HARVEST_REPORT.md`);
  console.log("================================================================================");
}

main().catch((err) => {
  console.error("::error::Falha crítica no Galaxy Skill Harvester:", err);
  process.exit(1);
});
