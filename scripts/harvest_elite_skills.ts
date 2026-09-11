#!/usr/bin/env node
/**
 * ⚡ SKI — ELITE SKILL HARVESTER & RESILIENT GRAPH INGESTOR
 * Concurrency-controlled, circuit-breaking harvester that mines SOTA skills
 * from elite GitHub repositories and ingests them into the SKI platform under strict Zod contracts.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ExtremeSkillScraper } from "../src/scraper/extreme-skill-scraper.js";
import { ScrapedSkillCandidate } from "../src/scraper/types.js";
import { parseSkillRegistry } from "../src/skills-registry/contract.js";

interface TargetRepo {
  repo: string;
  branch: string;
  prefix: string;
}

const TARGET_REPOS: TargetRepo[] = [
  { repo: "affaan-m/ECC", branch: "main", prefix: "skills" },
  { repo: "K-Dense-AI/scientific-agent-skills", branch: "main", prefix: "skills" },
  { repo: "calesthio/OpenMontage", branch: "main", prefix: "skills" },
  { repo: "wshobson/agents", branch: "main", prefix: "plugins" },
  { repo: "Imbad0202/academic-research-skills", branch: "main", prefix: "skills" },
  { repo: "Shubhamsaboo/awesome-llm-apps", branch: "main", prefix: "" },
];

const GITHUB_TOKEN = process.env.GITHUB_TOKEN || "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";

async function fetchRepoTree(repo: string, branch: string): Promise<string[]> {
  const url = `https://api.github.com/repos/${repo}/git/trees/${branch}?recursive=1`;
  const headers: Record<string, string> = {
    "User-Agent": "SKI-Skill-Harvester/1.0",
  };
  if (GITHUB_TOKEN) {
    headers["Authorization"] = `token ${GITHUB_TOKEN}`;
  }

  const res = await fetch(url, { headers });
  if (!res.ok) {
    console.warn(`[warning] Failed to fetch tree for ${repo}: HTTP ${res.status}`);
    return [];
  }

  const data = (await res.json()) as { tree?: Array<{ path: string; type: string }> };
  if (!data.tree) return [];

  return data.tree
    .filter((item) => item.type === "blob" && item.path.endsWith("SKILL.md"))
    .map((item) => item.path);
}

async function fetchRawContent(repo: string, branch: string, path: string): Promise<string | null> {
  const rawUrl = `https://raw.githubusercontent.com/${repo}/${branch}/${path}`;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(rawUrl, {
      signal: controller.signal,
      headers: { "User-Agent": "SKI-Skill-Harvester/1.0" },
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

async function runHarvest() {
  console.log("================================================================================");
  console.log("⚡ SKI — HARVESTING SOTA AGENT SKILLS FOR REPOSITORY HUB");
  console.log("================================================================================");

  const baseDir = process.cwd();
  const regPath = join(baseDir, ".agents", "skills", "registry.json");
  const reg = JSON.parse(readFileSync(regPath, "utf8"));
  const existingIds = new Set<string>(reg.skills.map((s: { id: string }) => s.id));

  console.log(`[harvester] Skills atualmente registradas: ${existingIds.size}`);

  const scraper = new ExtremeSkillScraper();
  const harvestedCandidates: ScrapedSkillCandidate[] = [];

  for (const target of TARGET_REPOS) {
    console.log(`\n🔍 Mapeando árvore de arquivos de ${target.repo}...`);
    const skillPaths = await fetchRepoTree(target.repo, target.branch);
    console.log(`  -> Encontrados ${skillPaths.length} arquivos SKILL.md em ${target.repo}`);

    const candidatePaths: Array<{ path: string; skillId: string }> = [];
    for (const p of skillPaths) {
      const parts = p.split("/");
      const idCandidate = (parts.length >= 2 ? parts[parts.length - 2] : parts[0])
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-+|-+$/g, "");

      if (!idCandidate || idCandidate === "skills" || idCandidate === "modules") continue;

      if (!existingIds.has(idCandidate)) {
        candidatePaths.push({ path: p, skillId: idCandidate });
      }
    }

    console.log(`  -> ${candidatePaths.length} novas candidatas não-duplicadas para processamento`);

    // Processamento concorrente em lotes de 10
    const BATCH_SIZE = 12;
    for (let i = 0; i < candidatePaths.length; i += BATCH_SIZE) {
      const batch = candidatePaths.slice(i, i + BATCH_SIZE);
      await Promise.all(
        batch.map(async ({ path, skillId }) => {
          const rawMd = await fetchRawContent(target.repo, target.branch, path);
          if (!rawMd) return;

          const rawUrl = `https://raw.githubusercontent.com/${target.repo}/${target.branch}/${path}`;
          const evaluated = scraper.evaluateSkill(rawMd, target.repo, rawUrl, skillId);
          if (evaluated && evaluated.passedAudit && !existingIds.has(evaluated.id)) {
            existingIds.add(evaluated.id);
            harvestedCandidates.push(evaluated);
            process.stdout.write(
              `  [+] ${evaluated.id.padEnd(35)} | score: ${evaluated.score}/8 | domain: ${evaluated.domain}\n`,
            );
          }
        }),
      );
    }
  }

  console.log("\n================================================================================");
  console.log(`📊 TOTAL DE NOVAS SKILLS APROVADAS NA AUDITORIA: ${harvestedCandidates.length}`);
  console.log("================================================================================");

  if (harvestedCandidates.length > 0) {
    console.log(`\n📥 Ingerindo ${harvestedCandidates.length} novas skills no monorepo ski...`);
    const { ingestedCount, newRegistrySize } = scraper.ingestCandidates(harvestedCandidates, baseDir);
    console.log(`✅ Ingestão concluída com sucesso!`);
    console.log(`   - Novas skills adicionadas: ${ingestedCount}`);
    console.log(`   - Total no catálogo SKI: ${newRegistrySize}`);

    // Validação estrita do Zod
    console.log("\n🛡️ Validando conformidade estrita de Zod no catálogo atualizado...");
    const updatedReg = JSON.parse(readFileSync(regPath, "utf8"));
    parseSkillRegistry(updatedReg);
    console.log("✅ Contrato Zod 100% validado!");
  } else {
    console.log("Nenhuma nova skill qualificada para ingestão nesta rodada.");
  }
}

runHarvest().catch((err) => {
  console.error("::error::Falha crítica no harvester de skills:", err);
  process.exit(1);
});
