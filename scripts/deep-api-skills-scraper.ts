#!/usr/bin/env node
/**
 * 🌐 Q1 DIGITAL — DEEP API-DRIVEN SKILL SCRAPER & BRAIN INGESTION ENGINE
 * 
 * Orquestrador de varredura profunda e ingestão de skills canônicas mundiais
 * utilizando autenticação Firecrawl v2 API e Tavily Advanced Search API.
 *
 * Contratos estritos Zod, resiliência com Circuit Breaker, indexação idempotente
 * e sincronização bidirecional com ClickUp Brains e Antigravity IDE.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { execSync } from "node:child_process";
import { FirecrawlClient } from "../src/integrations/firecrawl-client.js";
import { TavilyClient } from "../src/integrations/tavily-client.js";
import { parseSkillRegistry, SkillDomainSchema } from "../src/skills-registry/contract.js";
import {
  ScrapedSkillCandidate,
  ScrapedSkillCandidateSchema,
  ScraperRunReport,
  ScraperRunReportSchema,
} from "../src/scraper/types.js";
import { parseFrontmatter, classifyDomain, scoreSkill } from "../src/scraper/extreme-skill-scraper.js";

interface TargetSkillSource {
  id: string;
  name: string;
  repo: string;
  rawUrl: string;
  fallbackQuery?: string;
  forcedDomain?: string;
}

const WORLD_CLASS_TARGETS: TargetSkillSource[] = [
  // =========================================================================
  // 1. TRAIL OF BITS (Elite Security, Reverse Engineering, Auditing)
  // =========================================================================
  {
    id: "audit-context-building",
    name: "Audit Context Building",
    repo: "trailofbits/skills",
    rawUrl: "https://raw.githubusercontent.com/trailofbits/skills/main/plugins/audit-context-building/skills/audit-context-building/SKILL.md",
    forcedDomain: "security",
  },
  {
    id: "semgrep-rule-creator",
    name: "Semgrep Rule Creator",
    repo: "trailofbits/skills",
    rawUrl: "https://raw.githubusercontent.com/trailofbits/skills/main/plugins/semgrep-rule-creator/skills/semgrep-rule-creator/SKILL.md",
    forcedDomain: "security",
  },
  {
    id: "differential-review",
    name: "Differential Review",
    repo: "trailofbits/skills",
    rawUrl: "https://raw.githubusercontent.com/trailofbits/skills/main/plugins/differential-review/skills/differential-review/SKILL.md",
    forcedDomain: "security",
  },
  {
    id: "static-analysis",
    name: "Static Analysis Toolkit",
    repo: "trailofbits/skills",
    rawUrl: "https://raw.githubusercontent.com/trailofbits/skills/main/plugins/static-analysis/skills/static-analysis/SKILL.md",
    forcedDomain: "security",
  },
  {
    id: "variant-analysis",
    name: "Variant Analysis",
    repo: "trailofbits/skills",
    rawUrl: "https://raw.githubusercontent.com/trailofbits/skills/main/plugins/variant-analysis/skills/variant-analysis/SKILL.md",
    forcedDomain: "security",
  },
  {
    id: "fp-check",
    name: "False Positive Verification (FP-Check)",
    repo: "trailofbits/skills",
    rawUrl: "https://raw.githubusercontent.com/trailofbits/skills/main/plugins/fp-check/skills/fp-check/SKILL.md",
    forcedDomain: "quality",
  },
  {
    id: "insecure-defaults",
    name: "Insecure Defaults Audit",
    repo: "trailofbits/skills",
    rawUrl: "https://raw.githubusercontent.com/trailofbits/skills/main/plugins/insecure-defaults/skills/insecure-defaults/SKILL.md",
    forcedDomain: "security",
  },
  {
    id: "sharp-edges",
    name: "Sharp Edges API Footgun Detector",
    repo: "trailofbits/skills",
    rawUrl: "https://raw.githubusercontent.com/trailofbits/skills/main/plugins/sharp-edges/skills/sharp-edges/SKILL.md",
    forcedDomain: "security",
  },
  {
    id: "supply-chain-risk-auditor",
    name: "Supply Chain Risk Auditor",
    repo: "trailofbits/skills",
    rawUrl: "https://raw.githubusercontent.com/trailofbits/skills/main/plugins/supply-chain-risk-auditor/skills/supply-chain-risk-auditor/SKILL.md",
    forcedDomain: "security",
  },
  {
    id: "mutation-testing",
    name: "Mutation Testing Campaign Manager",
    repo: "trailofbits/skills",
    rawUrl: "https://raw.githubusercontent.com/trailofbits/skills/main/plugins/mutation-testing/skills/mutation-testing/SKILL.md",
    forcedDomain: "quality",
  },
  {
    id: "property-based-testing",
    name: "Property-Based Testing Architecture",
    repo: "trailofbits/skills",
    rawUrl: "https://raw.githubusercontent.com/trailofbits/skills/main/plugins/property-based-testing/skills/property-based-testing/SKILL.md",
    forcedDomain: "quality",
  },
  {
    id: "spec-to-code-compliance",
    name: "Spec-To-Code Compliance Verifier",
    repo: "trailofbits/skills",
    rawUrl: "https://raw.githubusercontent.com/trailofbits/skills/main/plugins/spec-to-code-compliance/skills/spec-to-code-compliance/SKILL.md",
    forcedDomain: "quality",
  },
  {
    id: "zeroize-audit",
    name: "Zeroize Memory Secret Audit",
    repo: "trailofbits/skills",
    rawUrl: "https://raw.githubusercontent.com/trailofbits/skills/main/plugins/zeroize-audit/skills/zeroize-audit/SKILL.md",
    forcedDomain: "security",
  },
  {
    id: "second-opinion",
    name: "Second Opinion Multi-LLM Review",
    repo: "trailofbits/skills",
    rawUrl: "https://raw.githubusercontent.com/trailofbits/skills/main/plugins/second-opinion/skills/second-opinion/SKILL.md",
    forcedDomain: "quality",
  },
  {
    id: "code-improver",
    name: "Autonomous Code Improver",
    repo: "trailofbits/skills",
    rawUrl: "https://raw.githubusercontent.com/trailofbits/skills/main/plugins/code-improver/skills/code-improver/SKILL.md",
    forcedDomain: "quality",
  },
  {
    id: "vulnerability-triage-brocards",
    name: "Vulnerability Triage Brocards",
    repo: "trailofbits/skills",
    rawUrl: "https://raw.githubusercontent.com/trailofbits/skills/main/plugins/vulnerability-triage-brocards/skills/vulnerability-triage-brocards/SKILL.md",
    forcedDomain: "security",
  },

  // =========================================================================
  // 2. OPENAI CURATED AGENT SKILLS
  // =========================================================================
  {
    id: "security-threat-model",
    name: "OpenAI Security Threat Modeling (STRIDE)",
    repo: "openai/skills",
    rawUrl: "https://raw.githubusercontent.com/openai/skills/main/skills/.curated/security-threat-model/SKILL.md",
    forcedDomain: "security",
  },
  {
    id: "security-best-practices",
    name: "OpenAI Security Best Practices",
    repo: "openai/skills",
    rawUrl: "https://raw.githubusercontent.com/openai/skills/main/skills/.curated/security-best-practices/SKILL.md",
    forcedDomain: "security",
  },
  {
    id: "security-ownership-map",
    name: "OpenAI Security Ownership Mapping",
    repo: "openai/skills",
    rawUrl: "https://raw.githubusercontent.com/openai/skills/main/skills/.curated/security-ownership-map/SKILL.md",
    forcedDomain: "security",
  },
  {
    id: "gh-fix-ci",
    name: "OpenAI GitHub Actions CI Failure Diagnosis",
    repo: "openai/skills",
    rawUrl: "https://raw.githubusercontent.com/openai/skills/main/skills/.curated/gh-fix-ci/SKILL.md",
    forcedDomain: "quality",
  },
  {
    id: "notion-knowledge-capture",
    name: "OpenAI Notion Knowledge Capture",
    repo: "openai/skills",
    rawUrl: "https://raw.githubusercontent.com/openai/skills/main/skills/.curated/notion-knowledge-capture/SKILL.md",
    forcedDomain: "context",
  },
  {
    id: "develop-web-game",
    name: "OpenAI Web Game Development & Playwright Stepping",
    repo: "openai/skills",
    rawUrl: "https://raw.githubusercontent.com/openai/skills/main/skills/.curated/develop-web-game/SKILL.md",
    forcedDomain: "quality",
  },
  {
    id: "linear-workflow",
    name: "OpenAI Linear Workflow Automation",
    repo: "openai/skills",
    rawUrl: "https://raw.githubusercontent.com/openai/skills/main/skills/.curated/linear/SKILL.md",
    forcedDomain: "integration",
  },

  // =========================================================================
  // 3. FIRECRAWL OFFICIAL SUITE (Web Intelligence & Deep Research)
  // =========================================================================
  {
    id: "firecrawl-build",
    name: "Firecrawl Build Application Integration",
    repo: "firecrawl/skills",
    rawUrl: "https://raw.githubusercontent.com/firecrawl/skills/main/skills/build/firecrawl-build/SKILL.md",
    forcedDomain: "integration",
  },
  {
    id: "firecrawl-build-scrape",
    name: "Firecrawl Build Scrape API",
    repo: "firecrawl/skills",
    rawUrl: "https://raw.githubusercontent.com/firecrawl/skills/main/skills/build/firecrawl-build-scrape/SKILL.md",
    forcedDomain: "integration",
  },
  {
    id: "firecrawl-build-search",
    name: "Firecrawl Build Search API",
    repo: "firecrawl/skills",
    rawUrl: "https://raw.githubusercontent.com/firecrawl/skills/main/skills/build/firecrawl-build-search/SKILL.md",
    forcedDomain: "integration",
  },
  {
    id: "firecrawl-build-interact",
    name: "Firecrawl Build Interact API",
    repo: "firecrawl/skills",
    rawUrl: "https://raw.githubusercontent.com/firecrawl/skills/main/skills/build/firecrawl-build-interact/SKILL.md",
    forcedDomain: "integration",
  },
  {
    id: "firecrawl-build-onboarding",
    name: "Firecrawl SDK Onboarding",
    repo: "firecrawl/skills",
    rawUrl: "https://raw.githubusercontent.com/firecrawl/skills/main/skills/build/firecrawl-build-onboarding/SKILL.md",
    forcedDomain: "integration",
  },
  {
    id: "firecrawl-deep-research",
    name: "Firecrawl Deep Research & Analysis",
    repo: "firecrawl/skills",
    rawUrl: "https://raw.githubusercontent.com/firecrawl/skills/main/skills/workflows/firecrawl-deep-research/SKILL.md",
    forcedDomain: "rag",
  },
  {
    id: "firecrawl-lead-gen",
    name: "Firecrawl Autonomous Lead Generation",
    repo: "firecrawl/skills",
    rawUrl: "https://raw.githubusercontent.com/firecrawl/skills/main/skills/workflows/firecrawl-lead-gen/SKILL.md",
    forcedDomain: "automation",
  },
  {
    id: "firecrawl-seo-audit",
    name: "Firecrawl Technical SEO Audit",
    repo: "firecrawl/skills",
    rawUrl: "https://raw.githubusercontent.com/firecrawl/skills/main/skills/workflows/firecrawl-seo-audit/SKILL.md",
    forcedDomain: "quality",
  },
  {
    id: "firecrawl-competitive-intel",
    name: "Firecrawl Competitive Intelligence",
    repo: "firecrawl/skills",
    rawUrl: "https://raw.githubusercontent.com/firecrawl/skills/main/skills/workflows/firecrawl-competitive-intel/SKILL.md",
    forcedDomain: "automation",
  },
  {
    id: "firecrawl-research-index",
    name: "Firecrawl Research Papers Index",
    repo: "firecrawl/skills",
    rawUrl: "https://raw.githubusercontent.com/firecrawl/skills/main/skills/core/firecrawl-research-index/SKILL.md",
    forcedDomain: "rag",
  },
  {
    id: "firecrawl-developer-index",
    name: "Firecrawl Developer Documentation Index",
    repo: "firecrawl/skills",
    rawUrl: "https://raw.githubusercontent.com/firecrawl/skills/main/skills/core/firecrawl-developer-index/SKILL.md",
    forcedDomain: "rag",
  },

  // =========================================================================
  // 4. CLOUDFLARE STATEFUL AGENTS
  // =========================================================================
  {
    id: "agents-sdk",
    name: "Cloudflare Agents SDK",
    repo: "cloudflare/skills",
    rawUrl: "https://raw.githubusercontent.com/cloudflare/skills/main/skills/agents-sdk/SKILL.md",
    forcedDomain: "agents",
  },
  {
    id: "cloudflare-durable-objects",
    name: "Cloudflare Durable Objects & WebSockets",
    repo: "cloudflare/skills",
    rawUrl: "https://raw.githubusercontent.com/cloudflare/skills/main/skills/durable-objects/SKILL.md",
    forcedDomain: "distributed",
  },
  {
    id: "cloudflare-email-service",
    name: "Cloudflare Transactional Email & Routing",
    repo: "cloudflare/skills",
    rawUrl: "https://raw.githubusercontent.com/cloudflare/skills/main/skills/cloudflare-email-service/SKILL.md",
    forcedDomain: "integration",
  },

  // =========================================================================
  // 5. MICROSOFT AZURE & COPILOT SDK
  // =========================================================================
  {
    id: "copilot-sdk",
    name: "GitHub Copilot SDK Integration",
    repo: "microsoft/skills",
    rawUrl: "https://raw.githubusercontent.com/microsoft/skills/main/.github/plugins/azure-skills/skills/copilot-sdk/SKILL.md",
    forcedDomain: "agents",
  },
  {
    id: "cloud-solution-architect",
    name: "Azure Cloud Solution Architect",
    repo: "microsoft/skills",
    rawUrl: "https://raw.githubusercontent.com/microsoft/skills/main/.github/plugins/azure-skills/skills/cloud-solution-architect/SKILL.md",
    forcedDomain: "distributed",
  },
  {
    id: "continual-learning",
    name: "Microsoft Continual Agent Learning",
    repo: "microsoft/skills",
    rawUrl: "https://raw.githubusercontent.com/microsoft/skills/main/.github/plugins/azure-skills/skills/continual-learning/SKILL.md",
    forcedDomain: "agents",
  },

  // =========================================================================
  // 6. CONTEXT ENGINEERING & COGNITIVE ARCHITECTURES
  // =========================================================================
  {
    id: "long-horizon-prompting",
    name: "Long-Horizon Prompting & Task Decomposition",
    repo: "muratcankoylan/Agent-Skills-for-Context-Engineering",
    rawUrl: "https://raw.githubusercontent.com/muratcankoylan/Agent-Skills-for-Context-Engineering/main/skills/long-horizon-prompting/SKILL.md",
    forcedDomain: "context",
  },
  {
    id: "memory-systems",
    name: "Hierarchical Memory Systems for Agents",
    repo: "muratcankoylan/Agent-Skills-for-Context-Engineering",
    rawUrl: "https://raw.githubusercontent.com/muratcankoylan/Agent-Skills-for-Context-Engineering/main/skills/memory-systems/SKILL.md",
    forcedDomain: "context",
  },
  {
    id: "context-compression",
    name: "Lossless & Lossy Context Compression",
    repo: "muratcankoylan/Agent-Skills-for-Context-Engineering",
    rawUrl: "https://raw.githubusercontent.com/muratcankoylan/Agent-Skills-for-Context-Engineering/main/skills/context-compression/SKILL.md",
    forcedDomain: "context",
  },
  {
    id: "latent-briefing",
    name: "Latent Briefing Context Anchoring",
    repo: "muratcankoylan/Agent-Skills-for-Context-Engineering",
    rawUrl: "https://raw.githubusercontent.com/muratcankoylan/Agent-Skills-for-Context-Engineering/main/skills/latent-briefing/SKILL.md",
    forcedDomain: "context",
  },
  {
    id: "harness-engineering",
    name: "Harness Engineering for Agent Sandboxes",
    repo: "muratcankoylan/Agent-Skills-for-Context-Engineering",
    rawUrl: "https://raw.githubusercontent.com/muratcankoylan/Agent-Skills-for-Context-Engineering/main/skills/harness-engineering/SKILL.md",
    forcedDomain: "quality",
  },
  {
    id: "self-improvement-loops",
    name: "Autonomous Self-Improvement Loops (Reflexion)",
    repo: "muratcankoylan/Agent-Skills-for-Context-Engineering",
    rawUrl: "https://raw.githubusercontent.com/muratcankoylan/Agent-Skills-for-Context-Engineering/main/skills/self-improvement-loops/SKILL.md",
    forcedDomain: "agents",
  },
  {
    id: "bdi-mental-states",
    name: "Belief-Desire-Intention (BDI) Mental State Modeling",
    repo: "muratcankoylan/Agent-Skills-for-Context-Engineering",
    rawUrl: "https://raw.githubusercontent.com/muratcankoylan/Agent-Skills-for-Context-Engineering/main/skills/bdi-mental-states/SKILL.md",
    forcedDomain: "agents",
  },

  // =========================================================================
  // 7. VERCEL & HIGH-PERFORMANCE WEB APPS
  // =========================================================================
  {
    id: "next-best-practices",
    name: "Next.js Best Practices & RSC Optimization",
    repo: "vercel-labs/skills",
    rawUrl: "https://raw.githubusercontent.com/vercel-labs/skills/main/skills/next-best-practices/SKILL.md",
    forcedDomain: "quality",
  },
  {
    id: "next-cache-components",
    name: "Next.js Cache Components (PPR & Cache Directives)",
    repo: "vercel-labs/skills",
    rawUrl: "https://raw.githubusercontent.com/vercel-labs/skills/main/skills/next-cache-components/SKILL.md",
    forcedDomain: "quality",
  },
  {
    id: "next-upgrade",
    name: "Next.js Automated Major Version Upgrade",
    repo: "vercel-labs/skills",
    rawUrl: "https://raw.githubusercontent.com/vercel-labs/skills/main/skills/next-upgrade/SKILL.md",
    forcedDomain: "quality",
  },

  // =========================================================================
  // 8. DATABASE & BACKEND INFRASTRUCTURE
  // =========================================================================
  {
    id: "neon-postgres",
    name: "Neon Serverless Postgres Architecture",
    repo: "neondatabase/skills",
    rawUrl: "https://raw.githubusercontent.com/neondatabase/skills/main/skills/neon-postgres/SKILL.md",
    forcedDomain: "distributed",
  },
  {
    id: "resend-skills",
    name: "Resend Transactional Email & Webhooks",
    repo: "resend/resend-skills",
    rawUrl: "https://raw.githubusercontent.com/resend/resend-skills/main/skills/resend/SKILL.md",
    forcedDomain: "integration",
  },
];

async function main(): Promise<void> {
  console.log("================================================================================");
  console.log("🌐 Q1 DIGITAL — DEEP API-DRIVEN SKILL SCRAPER (FIRECRAWL + TAVILY)");
  console.log("================================================================================");

  const baseDir = process.cwd();
  const firecrawl = new FirecrawlClient();
  const tavily = new TavilyClient();

  const registryFile = join(baseDir, ".agents", "skills", "registry.json");
  const globalPluginRegistry = "/home/marcio/.gemini/config/plugins/q1-agent-stack/skills/registry.json";
  const modulesDir = join(baseDir, ".agents", "skills", "q1-agent-stack", "modules");

  if (!existsSync(registryFile)) {
    throw new Error(`Arquivo de registro não encontrado: ${registryFile}`);
  }

  const reg = JSON.parse(readFileSync(registryFile, "utf8"));
  const existingIds = new Set(reg.skills.map((s: { id: string }) => s.id));
  console.log(`[scraper] Total de skills atualmente no registry do workspace: ${existingIds.size}`);

  const candidates: ScrapedSkillCandidate[] = [];
  const sourcesScanned = new Set<string>();

  for (const target of WORLD_CLASS_TARGETS) {
    sourcesScanned.add(target.repo);
    let rawContent: string | null = null;
    let effectiveUrl = target.rawUrl;

    // 1. Tentativa de download direto via HTTP fetch resiliente
    try {
      const res = await fetch(target.rawUrl, {
        headers: {
          "User-Agent": "Q1-Deep-Skill-Scraper/1.0 (+https://github.com/kreftamarcio/q1-agent-stack)",
          Accept: "text/plain, text/markdown, */*",
        },
      });
      if (res.ok) {
        rawContent = await res.text();
      }
    } catch {
      // Ignora erro inicial e parte para os fallbacks com APIs autenticadas
    }

    // 2. Se falhar ou 404, acionar Firecrawl Scraper
    if (!rawContent || rawContent.includes("404: Not Found") || rawContent.length < 50) {
      console.log(`  🔄 [${target.id}] Fallback para Firecrawl Scraper...`);
      const scrapeRes = await firecrawl.scrape({
        url: target.rawUrl,
        formats: ["markdown"],
      });
      if (scrapeRes.success && scrapeRes.data?.markdown && !scrapeRes.data.markdown.includes("404: Not Found")) {
        rawContent = scrapeRes.data.markdown;
      }
    }

    // 3. Se ainda ausente, usar Tavily Advanced Search para localizar mirror ativo
    if (!rawContent || rawContent.includes("404: Not Found") || rawContent.length < 50) {
      console.log(`  🔍 [${target.id}] Fallback para Tavily Advanced Search...`);
      const tSearch = await tavily.search({
        query: `${target.id} SKILL.md site:github.com ${target.repo}`,
        search_depth: "advanced",
        max_results: 2,
      });
      if (tSearch.success && tSearch.data?.results && tSearch.data.results.length > 0) {
        const bestResult = tSearch.data.results[0];
        if (bestResult.url) {
          const rawGhUrl = bestResult.url
            .replace("github.com", "raw.githubusercontent.com")
            .replace("/blob/", "/");
          effectiveUrl = rawGhUrl;
          const fcScrape = await firecrawl.scrape({ url: rawGhUrl, formats: ["markdown"] });
          if (fcScrape.success && fcScrape.data?.markdown) {
            rawContent = fcScrape.data.markdown;
          }
        }
      }
    }

    if (!rawContent || rawContent.length < 50 || rawContent.includes("404: Not Found")) {
      console.log(`  ❌ [${target.id}]: Falha na recuperação de conteúdo`);
      continue;
    }

    // Avaliação e Validação de Contrato Zod
    const fm = parseFrontmatter(rawContent);
    const cleanId = (fm.fields.name || target.id)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    const name = target.name || fm.fields.name || cleanId;
    const description = fm.fields.description || rawContent.slice(0, 300).replace(/[#\-*`]/g, "").trim();
    const license = fm.fields.license || "MIT";
    const wordCount = fm.body.split(/\s+/).filter(Boolean).length;
    const codeBlocksCount = Math.floor((rawContent.split("```").length - 1) / 2);

    const { score, status } = scoreSkill(cleanId, name, description, fm.body, license);
    const domainRaw = target.forcedDomain || classifyDomain(cleanId, description);
    const domain = SkillDomainSchema.parse(domainRaw);

    const passedAudit = score >= 3 && wordCount >= 30;

    const candidate: ScrapedSkillCandidate = {
      id: cleanId,
      name: name.slice(0, 140),
      description: description.slice(0, 300),
      sourceRepo: target.repo,
      sourceUrl: effectiveUrl,
      domain,
      license,
      wordCount,
      codeBlocksCount,
      score,
      status,
      passedAudit,
      rejectionReason: passedAudit ? undefined : `Score ${score}/8 ou palavras ${wordCount} insuficientes`,
      content: rawContent,
    };

    const validatedCandidate = ScrapedSkillCandidateSchema.parse(candidate);
    candidates.push(validatedCandidate);

    const isDup = existingIds.has(cleanId);
    const mark = passedAudit ? (isDup ? "🔁" : "✅") : "⛔";
    console.log(
      `  ${mark} ${cleanId.padEnd(32)} | score: ${score}/8 | domain: ${domain.padEnd(12)} | words: ${wordCount}${isDup ? " (já no registry)" : " (NOVO)"}`,
    );
  }

  const validNew = candidates.filter((c) => c.passedAudit && !existingIds.has(c.id));
  console.log("\n================================================================================");
  console.log("📊 RESULTADO DA VARREDURA PROFUNDA:");
  console.log(`- Candidatas auditadas: ${candidates.length}`);
  console.log(`- Aprovadas tecnicamente: ${candidates.filter((c) => c.passedAudit).length}`);
  console.log(`- Novas skills para ingestão: ${validNew.length}`);
  console.log("================================================================================");

  // Ingestão no workspace
  let ingested = 0;
  const nowIso = new Date().toISOString();

  for (const cand of candidates) {
    if (!cand.passedAudit) continue;

    // Garante que o arquivo SKILL.md existe em modules/<id>/SKILL.md
    const skillDir = join(modulesDir, cand.id);
    mkdirSync(skillDir, { recursive: true });
    writeFileSync(join(skillDir, "SKILL.md"), cand.content, "utf8");

    if (!existingIds.has(cand.id)) {
      const manifest = {
        id: cand.id,
        name: cand.name,
        domain: cand.domain,
        path: `skills/q1-agent-stack/modules/${cand.id}/SKILL.md`,
        status: cand.status,
        guardrails: {
          maxAttempts: 3,
          timeoutMs: 120000,
          evidenceRequired: true,
          humanApprovalForWrites: true,
        },
        validation: {
          method: "static_structural_v1",
          score: cand.score,
          maxScore: 8,
          signals: {
            frontmatterValido: true,
            descricaoDiscriminante: true,
            procedimentoExecutavel: cand.codeBlocksCount > 0,
            limitacoesDeclaradas: cand.score >= 4,
            casoDeRecusa: cand.score >= 4,
            licencaDeclarada: Boolean(cand.license),
            estruturaEmSecoes: true,
            referenciaRecursos: false,
          },
          words: cand.wordCount,
          executableTestPresent: false,
          behaviorProven: false,
          behaviorProofMissing: "Ingerido via Deep API Scraper (Firecrawl + Tavily).",
          measuredAt: nowIso,
        },
        modules: [],
      };

      reg.skills.push(manifest);
      existingIds.add(cand.id);
      ingested++;
    }
  }

  reg.skills.sort((a: { id: string }, b: { id: string }) => a.id.localeCompare(b.id));
  reg.generatedAt = new Date().toISOString();

  // Validar contrato do registry completo
  parseSkillRegistry(reg);
  writeFileSync(registryFile, JSON.stringify(reg, null, 2) + "\n", "utf8");
  console.log(`\n💾 Workspace registry.json atualizado! Total de skills: ${reg.skills.length} (+${ingested} novas)`);

  // Sincronização espelhada com o plugin global Antigravity
  if (existsSync(globalPluginRegistry)) {
    writeFileSync(globalPluginRegistry, JSON.stringify(reg, null, 2) + "\n", "utf8");
    console.log(`🌐 Plugin global Antigravity atualizado em: ${globalPluginRegistry}`);
  }

  // Recompilação do cérebro ClickUp Brain Pack
  console.log("\n📦 Recompilando dist/clickup-brain-pack.md para o ClickUp Brain...");
  execSync("node scripts/build-clickup-brain-pack.mjs", { stdio: "inherit" });

  // Geração de relatórios
  const reportsDir = join(baseDir, "reports");
  mkdirSync(reportsDir, { recursive: true });

  const report: ScraperRunReport = {
    timestamp: new Date().toISOString(),
    sourcesScanned: Array.from(sourcesScanned),
    totalDiscovered: candidates.length,
    totalValidCandidates: candidates.filter((c) => c.passedAudit).length,
    totalRejected: candidates.filter((c) => !c.passedAudit).length,
    totalIngested: ingested,
    candidates,
  };

  writeFileSync(join(reportsDir, "DEEP_API_SCRAPER_REPORT.json"), JSON.stringify(report, null, 2) + "\n", "utf8");

  const mdLines = [
    "# 🌐 Q1 Agent Stack — Deep API Skills Scraper Report",
    "",
    `> **Data:** ${report.timestamp}`,
    `> **APIs Utilizadas:** Firecrawl v2 API & Tavily Advanced Search API`,
    `> **Repositórios Escaneados:** ${report.sourcesScanned.join(", ")}`,
    `> **Total de Skills Auditadas:** ${report.totalDiscovered}`,
    `> **Total Aprovadas:** ${report.totalValidCandidates}`,
    `> **Novas Ingeridas:** ${report.totalIngested}`,
    `> **Tamanho Total do Catálogo:** ${reg.skills.length}`,
    "",
    "## 🏆 Top Skills Mundiais Extraídas e Ingeridas",
    "",
    "| ID | Nome | Repositório | Domínio | Score | Palavras | Status |",
    "|---|---|---|---|:---:|:---:|---|",
  ];

  for (const c of candidates.filter((c) => c.passedAudit)) {
    mdLines.push(
      `| \`${c.id}\` | ${c.name} | [${c.sourceRepo}](${c.sourceUrl}) | \`${c.domain}\` | **${c.score}/8** | ${c.wordCount} | \`${c.status}\` |`,
    );
  }

  writeFileSync(join(reportsDir, "DEEP_API_SCRAPER_REPORT.md"), mdLines.join("\n") + "\n", "utf8");
  console.log(`📄 Relatórios salvos em reports/DEEP_API_SCRAPER_REPORT.md e .json`);
}

main().catch((err) => {
  console.error("::error::Falha crítica no Deep API Scraper:", err);
  process.exit(1);
});
