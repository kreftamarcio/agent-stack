#!/usr/bin/env node
/**
 * 🧠 Q1 DIGITAL — DEEP CLICKUP BRAIN SKILL SCRAPER
 * Scraper profundo especializado para ClickUp, Brain AI, Produtividade e Automação.
 * Fonte: sundial-org/awesome-openclaw-skills (700+ skills)
 *
 * Uso:
 *   npx tsx scripts/scraper-clickup-brain-deep.ts
 *   AUTO_INGEST=true npx tsx scripts/scraper-clickup-brain-deep.ts
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ExtremeSkillScraper } from "../src/scraper/extreme-skill-scraper.js";
import { ScrapedSkillCandidate, ScraperRunReport } from "../src/scraper/types.js";
import { ClickUpBrainSyncEngine } from "../src/integrations/clickup-brain-sync.js";

interface TargetCategory {
  repo: string;
  branch: string;
  subpathPattern: (id: string) => string;
  category: string;
  skills: string[];
}

const CLICKUP_BRAIN_TARGETS: TargetCategory[] = [
  {
    repo: "sundial-org/awesome-openclaw-skills",
    branch: "main",
    subpathPattern: (id) => `skills/${id}/SKILL.md`,
    category: "🟣 ClickUp & Gerenciamento de Projetos",
    skills: [
      "clickup",
      "clickup-mcp",
      "project-manager",
      "project-management-guru-adhd",
      "project-management-skills",
      "no-nonsense-tasks",
      "task",
      "task-tracker",
      "tasks",
      "planning-with-files",
      "asana",
      "jira",
      "pr-commit-workflow",
      "workflows",
    ],
  },
  {
    repo: "sundial-org/awesome-openclaw-skills",
    branch: "main",
    subpathPattern: (id) => `skills/${id}/SKILL.md`,
    category: "🧠 Second Brain & Conhecimento",
    skills: [
      "second-brain",
      "para-second-brain",
      "git-notes-memory",
      "notebook",
      "notebooklm",
      "notebooklm-2",
      "notebooklm-cli",
      "bear-notes",
      "apple-notes",
      "notion",
      "notion-2",
      "notion-api",
      "better-notion",
      "omnifocus",
      "omnifocus-2",
      "voicenotes",
    ],
  },
  {
    repo: "sundial-org/awesome-openclaw-skills",
    branch: "main",
    subpathPattern: (id) => `skills/${id}/SKILL.md`,
    category: "🤖 AI Agents & Automação",
    skills: [
      "agent-orchestrator",
      "agent-development",
      "agent-chronicle",
      "agent-registry",
      "agents-manager",
      "agentic-compass",
      "agentlens",
      "proactive-agent",
      "relay-to-agent",
      "deploy-agent",
      "coding-agent",
      "lmstudio-subagents",
      "n8n-workflow-automation",
      "standard-agentic-commerce-engine",
      "servicenow-agent",
      "cursor-agent",
    ],
  },
  {
    repo: "sundial-org/awesome-openclaw-skills",
    branch: "main",
    subpathPattern: (id) => `skills/${id}/SKILL.md`,
    category: "🎯 Foco & Produtividade Extrema",
    skills: [
      "focus-deep-work",
      "get-focus-mode",
      "morning-email-rollup",
      "meeting-prep",
      "email-management-expert",
      "email-best-practices",
      "linkedin-inbox",
      "slack-personal",
      "agentmail",
    ],
  },
  {
    repo: "sundial-org/awesome-openclaw-skills",
    branch: "main",
    subpathPattern: (id) => `skills/${id}/SKILL.md`,
    category: "🔬 IA & Ferramentas Específicas",
    skills: [
      "ai-code-review",
      "ai-pdf-builder",
      "openai-docs-skill",
      "openai-image-gen",
      "openai-whisper",
      "openai-tts",
      "xai-search",
      "assemblyai-transcribe",
      "agentdir",
      "clawd-docs-v2",
    ],
  },
];

async function main(): Promise<void> {
  console.log("=".repeat(80));
  console.log("DEEP CLICKUP BRAIN SKILLS SCRAPER — Q1 Digital");
  console.log(`Data: ${new Date().toISOString()}`);
  console.log("=".repeat(80));

  const baseDir = process.cwd();
  const regPath = join(baseDir, ".agents", "skills", "registry.json");
  const existingReg = JSON.parse(readFileSync(regPath, "utf8"));
  const existingIds = new Set(existingReg.skills.map((s: { id: string }) => s.id));

  console.log(`[registry] Skills existentes: ${existingIds.size}`);

  const scraper = new ExtremeSkillScraper();
  const allCandidates: ScrapedSkillCandidate[] = [];
  const sourcesScanned: string[] = [];

  for (const target of CLICKUP_BRAIN_TARGETS) {
    console.log(`\n${"─".repeat(70)}`);
    console.log(`  ${target.category} (${target.skills.length} skills)`);
    console.log(`${"─".repeat(70)}`);

    if (!sourcesScanned.includes(target.repo)) {
      sourcesScanned.push(target.repo);
    }

    for (const skillId of target.skills) {
      const rawUrl = `https://raw.githubusercontent.com/${target.repo}/${target.branch}/${target.subpathPattern(skillId)}`;

      try {
        const rawMd = await scraper.fetchUrl(rawUrl);
        if (!rawMd) {
          console.log(`  x  ${skillId.padEnd(35)} -> 404 / falhou`);
          continue;
        }

        const evaluated = scraper.evaluateSkill(rawMd, target.repo, rawUrl, skillId);
        if (!evaluated) {
          console.log(`  !  ${skillId.padEnd(35)} -> parsing falhou`);
          continue;
        }

        const isDuplicate = existingIds.has(evaluated.id);
        const icon = evaluated.passedAudit ? (isDuplicate ? "~" : "+") : "-";
        const dupMark = isDuplicate ? " (ja na stack)" : "";
        console.log(
          `  ${icon}  ${evaluated.id.padEnd(35)} | ${evaluated.score}/8 | ${evaluated.status.padEnd(22)} | ${evaluated.wordCount}w${dupMark}`,
        );

        allCandidates.push(evaluated);
      } catch (err: unknown) {
        console.error(`  ERR ${skillId}: ${String(err)}`);
      }
    }
  }

  const validNewCandidates = allCandidates.filter(
    (c) => c.passedAudit && !existingIds.has(c.id),
  );

  console.log("\n" + "=".repeat(80));
  console.log("RESUMO:");
  console.log(`  Total auditado:         ${allCandidates.length}`);
  console.log(`  Total passedAudit:      ${allCandidates.filter((c) => c.passedAudit).length}`);
  console.log(`  Ja existentes na stack: ${allCandidates.filter((c) => existingIds.has(c.id)).length}`);
  console.log(`  NOVAS SKILLS PRONTAS:   ${validNewCandidates.length}`);
  console.log("=".repeat(80));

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

  writeFileSync(
    join(reportsDir, "CLICKUP_BRAIN_DEEP_REPORT.json"),
    JSON.stringify(report, null, 2) + "\n",
    "utf8",
  );

  // Markdown report
  const mdLines = [
    "# 🧠 Q1 Agent Stack — Deep ClickUp Brain Skills Report",
    "",
    `> **Data:** ${report.timestamp}`,
    `> **Repo:** [sundial-org/awesome-openclaw-skills](https://github.com/sundial-org/awesome-openclaw-skills)`,
    `> **Total Auditadas:** ${report.totalDiscovered}`,
    `> **Novas para Ingestão:** ${validNewCandidates.length}`,
    "",
    "## Novas Skills por Categoria",
    "",
  ];

  for (const target of CLICKUP_BRAIN_TARGETS) {
    const catSkills = validNewCandidates.filter((c) =>
      target.skills.some((s) => c.id === s || c.id.includes(s)),
    );
    if (catSkills.length === 0) continue;
    mdLines.push(`### ${target.category}`, "");
    mdLines.push("| ID | Score | Status | Palavras |");
    mdLines.push("|---|:---:|---|:---:|");
    for (const c of catSkills) {
      mdLines.push(`| \`${c.id}\` | **${c.score}/8** | \`${c.status}\` | ${c.wordCount} |`);
    }
    mdLines.push("");
  }

  mdLines.push("## Todas as Skills Novas Aprovadas", "");
  mdLines.push("| ID | Domínio | Score | Status | Palavras |");
  mdLines.push("|---|---|:---:|---|:---:|");
  for (const c of validNewCandidates) {
    mdLines.push(
      `| \`${c.id}\` | \`${c.domain}\` | **${c.score}/8** | \`${c.status}\` | ${c.wordCount} |`,
    );
  }

  writeFileSync(
    join(reportsDir, "CLICKUP_BRAIN_DEEP_REPORT.md"),
    mdLines.join("\n") + "\n",
    "utf8",
  );
  console.log(`\nRelatorios salvos em reports/CLICKUP_BRAIN_DEEP_REPORT.{json,md}`);

  const autoIngest = process.env.AUTO_INGEST === "true" || process.env.AUTO_INGEST === "1";
  if (autoIngest && validNewCandidates.length > 0) {
    console.log(`\nIngerindo ${validNewCandidates.length} novas skills...`);
    const { ingestedCount, newRegistrySize } = scraper.ingestCandidates(validNewCandidates, baseDir);
    report.totalIngested = ingestedCount;
    console.log(`OK: ${ingestedCount} novas skills. Total no registry: ${newRegistrySize}`);

    console.log("\nRecompilando ClickUp Brain Pack...");
    const { execSync } = await import("node:child_process");
    execSync("node scripts/build-clickup-brain-pack.mjs", { stdio: "inherit" });

    if (process.env.CLICKUP_API_KEY) {
      console.log("\nSincronizando com o ClickUp Brain...");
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
      console.log(`OK: ClickUp Brain sincronizado! Skills no Brain: ${syncResult.skillsCount}`);
    } else {
      console.log("\nCLICKUP_API_KEY nao configurado. Pulando sync ClickUp.");
    }
  } else if (!autoIngest) {
    console.log("\nDry-run. Para ingerir: AUTO_INGEST=true npx tsx scripts/scraper-clickup-brain-deep.ts");
  }

  console.log("\nConcluido!");
}

main().catch((err) => {
  console.error("ERRO CRITICO:", err);
  process.exit(1);
});
