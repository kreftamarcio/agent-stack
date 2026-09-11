#!/usr/bin/env node
/**
 * 🌐 Q1 DIGITAL — EXTREME SKILL SCRAPER (CLI ENTRYPOINT)
 * Scraper extremo de alta fidelidade para descoberta, auditoria estrita e
 * ingestão de skills canônicas globais no Q1 Agent Stack e ClickUp Brain.
 *
 * Uso:
 *   npx tsx scripts/run-extreme-scraper.ts
 *   AUTO_INGEST=true npx tsx scripts/run-extreme-scraper.ts
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ExtremeSkillScraper } from "../src/scraper/extreme-skill-scraper.js";
import { ScrapedSkillCandidate, ScraperRunReport } from "../src/scraper/types.js";
import { ClickUpBrainSyncEngine } from "../src/integrations/clickup-brain-sync.js";

interface TargetRepoConfig {
  repo: string;
  branch: string;
  subpathPattern: (skillId: string) => string;
  skills: string[];
}

const GLOBAL_TARGETS: TargetRepoConfig[] = [
  {
    repo: "anthropics/skills",
    branch: "main",
    subpathPattern: (id) => `skills/${id}/SKILL.md`,
    skills: [
      "frontend-design",
      "doc-coauthoring",
      "brand-guidelines",
      "canvas-design",
      "internal-comms",
      "skill-creator",
      "theme-factory",
      "claude-api",
      "mcp-builder",
      "web-artifacts-builder",
      "webapp-testing",
      "discernment-nudge",
    ],
  },
  {
    repo: "mxyhi/ok-skills",
    branch: "main",
    subpathPattern: (id) => `${id}/SKILL.md`,
    skills: [
      "karpathy-guidelines",
      "tdd",
      "planning-with-files",
      "codebase-design",
      "diagnosing-bugs",
      "domain-modeling",
      "find-docs",
      "ontoly-software-graph",
      "prototype",
      "better-icons",
      "agent-browser",
    ],
  },
  {
    repo: "TerminalSkills/skills",
    branch: "main",
    subpathPattern: (id) => `skills/${id}/SKILL.md`,
    skills: [
      "playwright-testing",
      "lighthouse-ci",
      "sentry",
      "k6",
      "kubernetes-helm",
      "graphql",
      "vitest",
      "pydantic",
      "fastapi",
      "supabase",
      "zod",
      "security-audit",
      "prompt-engineering",
      "web-scraper",
      "sql-optimizer",
      "git-guardrails-claude-code",
    ],
  },
  // ─────────────────────────────────────────────────────────────────────
  // 🏆 COMPOSIO (Anthropic ecosystem) — paths verified via GitHub API
  // Pattern: {id}/SKILL.md at repo root (not inside /skills/ subdir)
  // ─────────────────────────────────────────────────────────────────────
  {
    repo: "ComposioHQ/awesome-claude-skills",
    branch: "master",
    subpathPattern: (id) => `${id}/SKILL.md`,
    skills: [
      "changelog-generator",
      "competitive-ads-extractor",
      "content-research-writer",
      "developer-growth-analysis",
      "domain-name-brainstormer",
      "file-organizer",
      "image-enhancer",
      "invoice-organizer",
      "langsmith-fetch",
      "lead-research-assistant",
      "meeting-insights-analyzer",
      "skill-share",
      "tailored-resume-generator",
      "twitter-algorithm-optimizer",
      "artifacts-builder",
      "connect-apps",
      "connect",
    ],
  },
  // ─────────────────────────────────────────────────────────────────────
  // 🧠 CONTEXT ENGINEERING — OpenAI/Kimi/Grok context engineering patterns
  // Verified via GitHub API: skills/{id}/SKILL.md
  // ─────────────────────────────────────────────────────────────────────
  {
    repo: "muratcankoylan/Agent-Skills-for-Context-Engineering",
    branch: "main",
    subpathPattern: (id) => `skills/${id}/SKILL.md`,
    skills: [
      "advanced-evaluation",
      "bdi-mental-states",
      "context-compression",
      "context-degradation",
      "context-fundamentals",
      "context-optimization",
      "evaluation",
      "filesystem-context",
      "harness-engineering",
      "hosted-agents",
      "latent-briefing",
      "long-horizon-prompting",
      "memory-systems",
      "multi-agent-patterns",
      "project-development",
      "self-improvement-loops",
      "tool-design",
    ],
  },
];

async function main(): Promise<void> {
  console.log("================================================================================");
  console.log("🚀 Q1 AGENT STACK — EXTREME GLOBAL SKILL SCRAPER & AUDIT HARVESTER");
  console.log("================================================================================");

  const baseDir = process.cwd();
  const regPath = join(baseDir, ".agents", "skills", "registry.json");
  const existingReg = JSON.parse(readFileSync(regPath, "utf8"));
  const existingIds = new Set(existingReg.skills.map((s: { id: string }) => s.id));

  console.log(`[scraper] Skills atualmente registradas na stack: ${existingIds.size}`);

  const scraper = new ExtremeSkillScraper();
  const allCandidates: ScrapedSkillCandidate[] = [];
  const sourcesScanned: string[] = [];

  for (const target of GLOBAL_TARGETS) {
    console.log(`\n🔍 Varrendo repositório global: ${target.repo} (${target.skills.length} skills candidatas)...`);
    sourcesScanned.push(target.repo);

    for (const skillId of target.skills) {
      const rawUrl = `https://raw.githubusercontent.com/${target.repo}/${target.branch}/${target.subpathPattern(skillId)}`;
      try {
        const rawMd = await scraper.fetchUrl(rawUrl);
        if (!rawMd) {
          console.log(`  ❌ [${target.repo}] ${skillId}: falha no download ou 404`);
          continue;
        }

        const evaluated = scraper.evaluateSkill(rawMd, target.repo, rawUrl, skillId);
        if (!evaluated) {
          console.log(`  ⚠️  [${target.repo}] ${skillId}: parsing estrutural falhou`);
          continue;
        }

        const isDuplicate = existingIds.has(evaluated.id);
        const icon = evaluated.passedAudit ? (isDuplicate ? "🔁" : "✅") : "⛔";
        const dupInfo = isDuplicate ? " (já presente na stack)" : "";

        console.log(
          `  ${icon} ${evaluated.id.padEnd(30)} | score: ${evaluated.score}/8 | status: ${evaluated.status.padEnd(20)} | words: ${evaluated.wordCount}${dupInfo}`,
        );

        allCandidates.push(evaluated);
      } catch (err: unknown) {
        console.error(`  ❌ [${target.repo}] ${skillId}: erro inesperado: ${String(err)}`);
      }
    }
  }

  const validNewCandidates = allCandidates.filter(
    (c) => c.passedAudit && !existingIds.has(c.id),
  );

  console.log("\n================================================================================");
  console.log("📊 RESUMO DO SCRAPING EXTREMO:");
  console.log(`- Total descoberto e auditado: ${allCandidates.length}`);
  console.log(`- Total com aprovação técnica (passedAudit): ${allCandidates.filter((c) => c.passedAudit).length}`);
  console.log(`- Já existentes na stack: ${allCandidates.filter((c) => existingIds.has(c.id)).length}`);
  console.log(`- NOVAS SKILLS VÁLIDAS PARA INGESTÃO: ${validNewCandidates.length}`);
  console.log("================================================================================");

  // Geração de relatórios
  const reportsDir = join(baseDir, "reports");
  mkdirSync(reportsDir, { recursive: true });

  const report: ScraperRunReport = {
    timestamp: new Date().toISOString(),
    sourcesScanned,
    totalDiscovered: allCandidates.length,
    totalValidCandidates: validNewCandidates.length,
    totalRejected: allCandidates.filter((c) => !c.passedAudit).length,
    totalIngested: 0,
    candidates: allCandidates,
  };

  const jsonReportPath = join(reportsDir, "EXTREME_SCRAPER_REPORT.json");
  writeFileSync(jsonReportPath, JSON.stringify(report, null, 2) + "\n", "utf8");
  console.log(`\n📄 Relatório JSON salvo em: ${jsonReportPath}`);

  // Relatório Markdown
  const mdLines = [
    "# 🌐 Q1 Agent Stack — Extreme Global Skills Scraper Report",
    "",
    `> **Data da Varredura:** ${report.timestamp}`,
    `> **Fontes Varridas:** ${sourcesScanned.join(", ")}`,
    `> **Total de Candidatas Auditadas:** ${report.totalDiscovered}`,
    `> **Novas Skills Aprovadas para Ingestão:** ${validNewCandidates.length}`,
    "",
    "## 🏆 Novas Skills Canônicas Descobertas e Auditadas",
    "",
    "| ID | Nome | Repositório | Domínio | Score | Palavras | Status |",
    "|---|---|---|---|:---:|:---:|---|",
  ];

  for (const c of validNewCandidates) {
    mdLines.push(
      `| \`${c.id}\` | ${c.name} | [${c.sourceRepo}](${c.sourceUrl}) | \`${c.domain}\` | **${c.score}/8** | ${c.wordCount} | \`${c.status}\` |`,
    );
  }

  mdLines.push("", "## 📋 Candidatas Já Integradas na Stack", "");
  for (const c of allCandidates.filter((c) => c.passedAudit && existingIds.has(c.id))) {
    mdLines.push(`- \`${c.id}\` (${c.name}) — ${c.sourceRepo}`);
  }

  const mdReportPath = join(reportsDir, "EXTREME_SCRAPER_REPORT.md");
  writeFileSync(mdReportPath, mdLines.join("\n") + "\n", "utf8");
  console.log(`📄 Relatório Markdown salvo em: ${mdReportPath}`);

  // Ingestão Automática se solicitada
  const autoIngest = process.env.AUTO_INGEST === "true" || process.env.AUTO_INGEST === "1";
  if (autoIngest && validNewCandidates.length > 0) {
    console.log(`\n📥 Ingerindo ${validNewCandidates.length} novas skills no catálogo local...`);
    const { ingestedCount, newRegistrySize } = scraper.ingestCandidates(validNewCandidates, baseDir);
    console.log(`✅ Ingestão concluída: ${ingestedCount} novas skills adicionadas! Novo total no registro: ${newRegistrySize}`);

    // Recompilação do Brain Pack
    console.log("\n📦 Recompilando pacote do ClickUp Brain (clickup-brain-pack.md)...");
    const { execSync } = await import("node:child_process");
    execSync("node scripts/build-clickup-brain-pack.mjs", { stdio: "inherit" });

    // Sincronização direta com o ClickUp se API Key presente
    if (process.env.CLICKUP_API_KEY) {
      console.log("\n🔄 Sincronizando catálogo ampliado diretamente com o ClickUp Brain...");
      const engine = new ClickUpBrainSyncEngine({
        clickupApiKey: process.env.CLICKUP_API_KEY,
        workspaceId: process.env.WORKSPACE_ID || "90182843468",
        listId: process.env.CLICKUP_LIST_ID || "2kzn1z2c",
        docId: process.env.CLICKUP_DOC_ID || "2kzn1z2c-2938",
        pageId: process.env.CLICKUP_PAGE_ID || "2kzn1z2c-1698",
        taskId: process.env.CLICKUP_TASK_ID || "z9c630jzba",
        maxChunkSize: 15000,
        rateLimitDelayMs: 1000,
        dryRun: false,
      });
      const syncResult = await engine.executeSync();
      console.log(`✅ Sincronização ClickUp concluída com sucesso! Skills no ClickUp: ${syncResult.skillsCount}`);
    }
  }

  console.log("\n✨ Operação concluída com sucesso!");
}

main().catch((err) => {
  console.error("::error::Falha crítica no extreme skill scraper:", err);
  process.exit(1);
});
