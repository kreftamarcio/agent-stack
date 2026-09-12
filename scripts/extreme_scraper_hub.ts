#!/usr/bin/env node
/**
 * ⚡ SKI — EXTREME SKILL SCRAPER & MULTI-ENGINE HARVESTER HUB
 * Suite autônoma para mineração massiva, auditoria estrita e ingestão de SOTA Agent Skills.
 *
 * Suporte multi-engine:
 *   1. GitHub Recursive Trees & Code Search
 *   2. CrawlForge Web Discovery & Deep Extraction
 *   3. Zyte Unblockable Web Proxy
 *
 * Uso:
 *   npx tsx scripts/extreme_scraper_hub.ts --all --auto-ingest
 *   npx tsx scripts/extreme_scraper_hub.ts --target=anthropics/skills --auto-ingest
 *   npx tsx scripts/extreme_scraper_hub.ts --search="claude skills" --auto-ingest
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  CURATED_GLOBAL_TARGETS,
  ExtremeSkillScraper,
} from "../src/scraper/extreme-skill-scraper.js";
import {
  DiscoveryTarget,
  ScrapedSkillCandidate,
  ScraperCliOptionsSchema,
  ScraperRunReport,
} from "../src/scraper/types.js";
import { parseSkillRegistry } from "../src/skills-registry/contract.js";

// Parsing de argumentos CLI simples e robusto
const args = process.argv.slice(2);
function getArg(name: string, fallback?: string): string | undefined {
  const match = args.find((a) => a.startsWith(`--${name}=`));
  if (match) return match.split("=")[1];
  const idx = args.indexOf(`--${name}`);
  if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith("--")) {
    return args[idx + 1];
  }
  return fallback;
}
const hasFlag = (name: string) => args.includes(`--${name}`);

async function run(): Promise<void> {
  console.log("================================================================================");
  console.log("⚡ SKI — EXTREME SKILL SCRAPER & MULTI-ENGINE HARVESTER HUB");
  console.log("================================================================================");

  const baseDir = process.cwd();
  const regPath = join(baseDir, ".agents", "skills", "registry.json");
  const existingReg = JSON.parse(readFileSync(regPath, "utf8"));
  const existingIds = new Set<string>(existingReg.skills.map((s: { id: string }) => s.id));

  console.log(`[hub] Catálogo atual carregado: ${existingIds.size} skills registradas.`);

  const options = ScraperCliOptionsSchema.parse({
    concurrency: parseInt(getArg("concurrency", "12")!, 10),
    minScore: parseInt(getArg("min-score", "4")!, 10),
    autoIngest: hasFlag("auto-ingest") || process.env.AUTO_INGEST === "true",
    autoCommit: hasFlag("auto-commit") || process.env.AUTO_COMMIT === "true",
    useCrawlForge: !hasFlag("no-crawlforge"),
    useGitHubSearch: !hasFlag("no-github-search"),
    searchQuery: getArg("search"),
    targetRepo: getArg("target") || getArg("repo"),
    outputDir: getArg("output", "reports"),
  });

  const scraper = new ExtremeSkillScraper();
  let targets: DiscoveryTarget[] = [];

  if (options.targetRepo) {
    console.log(`[hub] Modo Alvo Específico: ${options.targetRepo}`);
    targets = [{
      repo: options.targetRepo,
      branch: getArg("branch", "main")!,
      prefix: "",
      category: "custom-target",
      tags: [],
    }];
  } else {
    console.log(`[hub] Modo Global Curated: ${CURATED_GLOBAL_TARGETS.length} repositórios indexados.`);
    targets = CURATED_GLOBAL_TARGETS;
  }

  console.log(`[hub] Iniciando varredura com concorrência = ${options.concurrency}, score mínimo = ${options.minScore}...`);

  const startTime = Date.now();
  const candidates = await scraper.mineTargets(targets, options);

  const durationSec = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`\n[hub] Varredura concluída em ${durationSec}s!`);
  console.log(`[hub] Total de candidatas mineradas e auditadas: ${candidates.length}`);

  const validNew = candidates.filter((c) => !existingIds.has(c.id));
  console.log(`[hub] Novas skills qualificadas (não duplicadas): ${validNew.length}`);

  for (const c of validNew.slice(0, 25)) {
    console.log(`  [+] ${c.id.padEnd(35)} | score: ${c.score}/8 | domain: ${c.domain.padEnd(15)} | ${c.name}`);
  }
  if (validNew.length > 25) {
    console.log(`  ... e mais ${validNew.length - 25} skills qualificadas.`);
  }

  // Gera Relatórios
  const reportsDir = join(baseDir, options.outputDir);
  mkdirSync(reportsDir, { recursive: true });

  const runReport: ScraperRunReport = {
    timestamp: new Date().toISOString(),
    sourcesScanned: targets.map((t) => t.repo),
    totalDiscovered: candidates.length,
    totalValidCandidates: validNew.length,
    totalRejected: candidates.filter((c) => !c.passedAudit).length,
    totalIngested: 0,
    candidates: validNew,
    errors: [],
  };

  const reportJsonPath = join(reportsDir, "EXTREME_HARVEST_REPORT.json");
  writeFileSync(reportJsonPath, JSON.stringify(runReport, null, 2) + "\n", "utf8");

  // Ingestão no Catálogo
  if (options.autoIngest && validNew.length > 0) {
    console.log(`\n📥 Ingerindo ${validNew.length} novas skills no monorepo SKI...`);
    const { ingestedCount, newRegistrySize } = scraper.ingestCandidates(validNew, baseDir);
    runReport.totalIngested = ingestedCount;

    console.log(`✅ Ingestão com sucesso!`);
    console.log(`   - Novas skills inseridas: ${ingestedCount}`);
    console.log(`   - Novo tamanho do catálogo SKI: ${newRegistrySize}`);

    // Validação estrita do Zod
    console.log("\n🛡️ Validando conformidade estrita do contrato Zod...");
    const updated = JSON.parse(readFileSync(regPath, "utf8"));
    parseSkillRegistry(updated);
    console.log("✅ Contrato Zod 100% validado!");
  } else if (!options.autoIngest && validNew.length > 0) {
    console.log("\n💡 Para ingerir automaticamente as skills encontradas, use a flag --auto-ingest");
  }

  console.log("\n================================================================================");
  console.log("✨ EXTREME SKILL SCRAPER CONCLUÍDO COM SUCESSO!");
  console.log("================================================================================");
}

run().catch((err) => {
  console.error("::error::Falha crítica no extreme scraper hub:", err);
  process.exit(1);
});
