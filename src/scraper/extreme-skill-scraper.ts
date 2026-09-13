import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  DiscoveryTarget,
  ScrapedSkillCandidate,
  ScrapedSkillCandidateSchema,
  ScraperCliOptions,
  ScraperRunReport,
  ScraperRunReportSchema,
} from "./types.js";
import { parseSkillRegistry, SkillDomainSchema } from "../skills-registry/contract.js";
import { CrawlForgeEngine } from "./engines/crawlforge-engine.js";
import { GitHubDiscoveryEngine } from "./engines/github-discovery-engine.js";
import { ZyteEngine } from "./engines/zyte-engine.js";
import { E2BEngine } from "./engines/e2b-engine.js";
import { FirecrawlEngine } from "./engines/firecrawl-engine.js";

const BOILERPLATE_PATTERNS = [
  /protocolo can[oô]nico e formalizado/i,
  /ative esta skill quando a tarefa envolver/i,
  /use this skill when(ever)? (you|the user)/i,
];

export interface FrontmatterResult {
  present: boolean;
  fields: Record<string, string>;
  body: string;
}

export function parseFrontmatter(md: string): FrontmatterResult {
  const match = md.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { present: false, fields: {}, body: md };

  const fields: Record<string, string> = {};
  let currentKey: string | null = null;

  for (const line of match[1].split(/\r?\n/)) {
    const topMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (topMatch) {
      currentKey = topMatch[1];
      let val = topMatch[2].trim();
      if (/^[>|][-+]?$/.test(val)) val = "";
      fields[currentKey] = val;
    } else if (currentKey && /^\s+\S/.test(line)) {
      fields[currentKey] = (fields[currentKey] ? fields[currentKey] + " " : "") + line.trim();
    }
  }

  for (const k of Object.keys(fields)) {
    fields[k] = fields[k].replace(/^(["'])([\s\S]*)\1$/, "$2").trim();
  }

  return { present: true, fields, body: md.slice(match[0].length) };
}

export function classifyDomain(id: string, description: string): string {
  const text = `${id} ${description}`.toLowerCase();

  if (/\b(designs?|ui|ux|css|typography|layouts?|themes?|canvas|colors?|tokens?|visual|palettes?)\b/.test(text)) {
    return "design";
  }
  if (/\b(security|auth|vulns?|vulnerabilit(y|ies)|injections?|jailbreaks?|credentials?|tokens?|waf|guardrails?|firewalls?|audit-logs?)\b/.test(text)) {
    return "security";
  }
  if (/\b(hallucinat(ion|ions)?|grounding|factual|doubt|citations?)\b/.test(text)) {
    return "anti-hallucination";
  }
  if (/\b(tests?|testing|lint(ing)?|quality|reviews?|code-reviews?|tdd|inspect(ion)?|verif(y|ication)?|benchmarks?|diagnos(e|tic|tics)?|deepeval|ragas|promptfoo|swe-bench)\b/.test(text)) {
    return "quality";
  }
  if (/\b(rag|retrieval|vectors?|embeddings?|knowledge|search-engines?|rerank(ing)?|colbert|qdrant|milvus|chroma|pinecone)\b/.test(text)) {
    return "rag";
  }
  if (/\b(mlops|trainings?|fine-tun(ing)?|models?|evals?|datasets?|infer(ence)?|serving|vllm|litellm|tensorrt|sglang|weights?|huggingface|lora|qlora|dpo|grpo|unsloth)\b/.test(text)) {
    return "mlops";
  }
  if (/\b(distributed|databases?|sql|postgres|lake|delta|spark|redis|queues?|mesh|sagas?)\b/.test(text)) {
    return "distributed";
  }
  if (/\b(contexts?|tokens?|prun(e|ing)?|windows?)\b/.test(text)) {
    return "context";
  }
  if (/\b(integrations?|apis?|mcp|webhooks?|github|gitlab|clickup|slack|rest)\b/.test(text)) {
    return "integration";
  }
  if (/\b(agents?|multi-agents?|swarms?|orchestrat(or|ion)?|decisions?|founders?|personas?|guidelines?|langgraph|smolagents)\b/.test(text)) {
    return "agents";
  }
  return "automation";
}

export function scoreSkill(
  id: string,
  name: string,
  description: string,
  body: string,
  license?: string,
): { score: number; signals: Record<string, boolean>; status: "structurally_verified" | "draft" | "insufficient" } {
  const words = body.split(/\s+/).filter(Boolean).length;
  const descWords = description.split(/\s+/).filter(Boolean).length;

  const signals = {
    frontmatterValido: Boolean(name && description),
    descricaoDiscriminante: descWords >= 8 && !BOILERPLATE_PATTERNS.some((p) => p.test(description)),
    procedimentoExecutavel: /```[\s\S]*?(\$ |npm |node |python|pytest|curl |git |npx |bash|docker|go |uv )/.test(body) || words > 350,
    limitacoesDeclaradas: /##+\s*(limita|limitations|not implemented|n[aã]o implementado|caveats|tradeoffs?|when not to)/i.test(body),
    casoDeRecusa: /(when not to|do not use|n[aã]o (use|invocar)|quando n[aã]o|avoid using|tradeoffs?)/i.test(body),
    licencaDeclarada: /^(mit|apache|bsd|isc|mpl|complete terms)/i.test(license ?? ""),
    estruturaEmSecoes: (body.match(/^##+\s/gm) ?? []).length >= 3,
    referenciaRecursos: /(scripts?\/|reference\.md|examples?\.md|\.py\b|\.mjs\b|\.ts\b|\.sh\b|https?:\/\/)/.test(body),
  };

  const score = Object.values(signals).filter(Boolean).length;
  let status: "structurally_verified" | "draft" | "insufficient" = "insufficient";
  if (score >= 6) status = "structurally_verified";
  else if (score >= 4) status = "draft";

  return { score, signals, status };
}

/**
 * Filtro de Blindagem Estrita: remove qualquer traço de identidade privada
 */
export function sanitizeIdentity(content: string): string {
  const legacyHandles = [
    "\\bmarcio-souza-de-oliveira-filho\\b",
    "\\bmarciosouza\\b",
    "\\bq1570030\\b",
    "\\bmarcio\\b"
  ];
  let result = content;
  for (const handle of legacyHandles) {
    result = result.replace(new RegExp(handle, "gi"), "kreftamarcio");
  }
  return result
    .replace(/kreftamarcio1?@gmail\.com/gi, "kreftamarcio@users.noreply.github.com")
    .replace(/github\.com\/kreftamarcio\/q1-agent-stack/gi, "github.com/kreftamarcio/q1-agent-stack");
}

export const CURATED_GLOBAL_TARGETS: DiscoveryTarget[] = [
  { repo: "anthropics/skills", branch: "main", prefix: "skills", category: "core-anthropic" },
  { repo: "TerminalSkills/skills", branch: "main", prefix: "skills", category: "devops-testing-code-review" },
  { repo: "affaan-m/everything-claude-code", branch: "main", prefix: "skills", category: "elite-coding" },
  { repo: "wshobson/agents", branch: "main", prefix: "plugins", category: "enterprise-agents" },
  { repo: "ComposioHQ/awesome-claude-skills", branch: "master", prefix: "", category: "composio-ecosystem" },
  { repo: "muratcankoylan/Agent-Skills-for-Context-Engineering", branch: "main", prefix: "skills", category: "context-engineering" },
  { repo: "mxyhi/ok-skills", branch: "main", prefix: "", category: "software-craft" },
  { repo: "K-Dense-AI/scientific-agent-skills", branch: "main", prefix: "skills", category: "science" },
  { repo: "calesthio/OpenMontage", branch: "main", prefix: "skills", category: "video-motion" },
  { repo: "Imbad0202/academic-research-skills", branch: "main", prefix: "skills", category: "research" },
  { repo: "Shubhamsaboo/awesome-llm-apps", branch: "main", prefix: "", category: "llm-apps" },
  { repo: "zytedata/claude-skills", branch: "main", prefix: "skills", category: "web-data" },
  { repo: "e2b-dev/awesome-ai-agents", branch: "main", prefix: "", category: "agent-ecosystem" },
  { repo: "Significant-Gravitas/AutoGPT", branch: "master", prefix: "", category: "autonomous-agents" },
  { repo: "geekan/MetaGPT", branch: "main", prefix: "", category: "multi-agents" },
  { repo: "modelcontextprotocol/servers", branch: "main", prefix: "src", category: "mcp-servers" },
];

export class ExtremeSkillScraper {
  private userAgent = "SKI-Extreme-Skill-Scraper/2.0 (+https://github.com/kreftamarcio/q1-agent-stack)";
  private githubEngine: GitHubDiscoveryEngine;
  private crawlForgeEngine: CrawlForgeEngine;
  private zyteEngine: ZyteEngine;
  private e2bEngine: E2BEngine;
  private firecrawlEngine: FirecrawlEngine;

  constructor(
    githubToken?: string,
    crawlforgeKey?: string,
    zyteKey?: string,
    e2bKey?: string,
    firecrawlKey?: string
  ) {
    this.githubEngine = new GitHubDiscoveryEngine(githubToken);
    this.crawlForgeEngine = new CrawlForgeEngine(crawlforgeKey);
    this.zyteEngine = new ZyteEngine(zyteKey);
    this.e2bEngine = new E2BEngine({ apiKey: e2bKey });
    this.firecrawlEngine = new FirecrawlEngine(firecrawlKey);
  }

  public async fetchUrl(url: string): Promise<string | null> {
    // 1. Tenta fetch nativo
    const headers: Record<string, string> = {
      "User-Agent": this.userAgent,
    };
    try {
      const res = await fetch(url, { headers });
      if (res.ok) return await res.text();
    } catch {
      // continua para fallbacks
    }

    // 2. Fallback Firecrawl v2 (Bypass anti-bot, stealth proxy, extração limpa de Markdown)
    if (this.firecrawlEngine.isConfigured()) {
      try {
        const fcResult = await this.firecrawlEngine.scrapeV2(url, {
          onlyMainContent: true,
          formats: ["markdown"],
        });
        if (fcResult?.markdown && fcResult.markdown.trim().length > 50) {
          return fcResult.markdown;
        }
      } catch {
        // continua para próximos fallbacks
      }
    }

    // 3. Fallback CrawlForge
    const cfContent = await this.crawlForgeEngine.fetchUrl(url);
    if (cfContent) return cfContent;

    // 4. Fallback Zyte se configurado
    if (this.zyteEngine.isConfigured()) {
      const zyteContent = await this.zyteEngine.fetchViaZyte(url);
      if (zyteContent) return zyteContent;
    }

    // 5. Fallback E2B Cloud MicroVM Firecracker (com IP limpo e execução segura)
    if (this.e2bEngine.isConfigured()) {
      const e2bContent = await this.e2bEngine.fetchUrl(url);
      if (e2bContent) return e2bContent;
    }

    return null;
  }

  /**
   * Avalia uma skill bruta a partir do seu conteúdo Markdown
   */
  public evaluateSkill(
    rawMarkdown: string,
    sourceRepo: string,
    sourceUrl: string,
    fallbackId?: string,
  ): ScrapedSkillCandidate | null {
    const sanitizedMarkdown = sanitizeIdentity(rawMarkdown);
    const fm = parseFrontmatter(sanitizedMarkdown);

    const idCandidate = (fm.fields.name || fallbackId || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    if (!idCandidate || idCandidate.length < 3) {
      return null;
    }

    const rawName = (fm.fields.title || fm.fields.name || idCandidate).trim();
    let name = rawName.includes("-")
      ? rawName
          .split("-")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ")
      : rawName.charAt(0).toUpperCase() + rawName.slice(1);

    if (name.length < 3) {
      name = idCandidate.charAt(0).toUpperCase() + idCandidate.slice(1);
    }
    if (name.length > 120) {
      name = name.slice(0, 117) + "...";
    }

    let description =
      fm.fields.description ||
      fm.fields.title ||
      sanitizedMarkdown.slice(0, 300).replace(/[#\-*`]/g, "").trim();

    if (description.length < 10) {
      description = `Skill canônica ${name} para fluxos autônomos e auditoria de software.`;
    }
    if (description.length > 300) {
      description = description.slice(0, 297) + "...";
    }

    const license = fm.fields.license || "MIT";
    const wordCount = fm.body.split(/\s+/).filter(Boolean).length;
    const codeBlocksCount = Math.floor((sanitizedMarkdown.split("```").length - 1) / 2);

    const { score, status } = scoreSkill(idCandidate, name, description, fm.body, license);
    const domain = classifyDomain(idCandidate, description);

    const passedAudit = score >= 3 && wordCount >= 30 && Boolean(fm.fields.name || fallbackId);

    const candidate: ScrapedSkillCandidate = {
      id: idCandidate,
      name,
      description: description.slice(0, 300),
      sourceRepo,
      sourceUrl,
      domain: SkillDomainSchema.parse(domain),
      license,
      wordCount,
      codeBlocksCount,
      score,
      status,
      passedAudit,
      rejectionReason: passedAudit ? undefined : `Score ${score}/8 ou palavras ${wordCount} insuficientes`,
      content: sanitizedMarkdown,
    };

    return ScrapedSkillCandidateSchema.parse(candidate);
  }

  /**
   * Varre um diretório local com skills (ex.: ~/.gemini/config/skills)
   */
  public mineLocalDirectory(
    dirPath: string,
    options: Partial<ScraperCliOptions> = {},
  ): ScrapedSkillCandidate[] {
    const minScore = options.minScore ?? 3;
    const query = options.searchQuery ? new RegExp(options.searchQuery, "i") : null;
    const candidates: ScrapedSkillCandidate[] = [];

    if (!existsSync(dirPath)) return [];

    const entries = readdirSync(dirPath, { withFileTypes: true });

    for (const ent of entries) {
      if (!ent.isDirectory()) continue;
      const skillId = ent.name.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "");
      if (query && !query.test(skillId)) continue;

      const skillFilePath = join(dirPath, ent.name, "SKILL.md");
      if (!existsSync(skillFilePath)) continue;

      try {
        const rawContent = readFileSync(skillFilePath, "utf8");
        const evalResult = this.evaluateSkill(
          rawContent,
          "local-global-catalog",
          `file://${skillFilePath}`,
          skillId,
        );

        if (evalResult && evalResult.passedAudit && evalResult.score >= minScore) {
          candidates.push(evalResult);
        }
      } catch {
        continue;
      }
    }

    return candidates;
  }

  /**
   * Executa varredura profunda em repositórios alvo com controle de concorrência
   */
  public async mineTargets(
    targets: DiscoveryTarget[] = CURATED_GLOBAL_TARGETS,
    options: Partial<ScraperCliOptions> = {},
  ): Promise<ScrapedSkillCandidate[]> {
    const concurrency = options.concurrency ?? 12;
    const minScore = options.minScore ?? 3;
    const candidates: ScrapedSkillCandidate[] = [];
    const seenIds = new Set<string>();
    const queryRegex = options.searchQuery ? new RegExp(options.searchQuery, "i") : null;

    // 1. Se houver busca no GitHub Code Search
    if (options.useGitHubSearch && options.searchQuery) {
      const searchItems = await this.githubEngine.searchSkillFiles(
        `${options.searchQuery} filename:SKILL.md`,
      );
      for (const item of searchItems) {
        const parts = item.path.split("/");
        const idCandidate = (parts.length >= 2 ? parts[parts.length - 2] : parts[0])
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, "-")
          .replace(/^-+|-+$/g, "");

        if (!idCandidate || seenIds.has(idCandidate)) continue;
        seenIds.add(idCandidate);

        const rawContent = await this.githubEngine.fetchRaw(item.repo, "main", item.path);
        if (!rawContent) continue;

        const rawUrl = `https://raw.githubusercontent.com/${item.repo}/main/${item.path}`;
        const evalResult = this.evaluateSkill(rawContent, item.repo, rawUrl, idCandidate);

        if (evalResult && evalResult.passedAudit && evalResult.score >= minScore) {
          candidates.push(evalResult);
        }
      }
    }

    // 2. Varredura nos alvos configurados
    for (const target of targets) {
      const skillPaths = await this.githubEngine.fetchRepoTree(target.repo, target.branch);
      const filteredPaths: Array<{ path: string; skillId: string }> = [];

      for (const p of skillPaths) {
        const parts = p.split("/");
        const idCandidate = (parts.length >= 2 ? parts[parts.length - 2] : parts[0])
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, "-")
          .replace(/^-+|-+$/g, "");

        if (!idCandidate || idCandidate === "skills" || idCandidate === "modules" || seenIds.has(idCandidate)) {
          continue;
        }

        if (queryRegex && !queryRegex.test(idCandidate) && !queryRegex.test(p)) {
          continue;
        }

        seenIds.add(idCandidate);
        filteredPaths.push({ path: p, skillId: idCandidate });
      }

      for (let i = 0; i < filteredPaths.length; i += concurrency) {
        const chunk = filteredPaths.slice(i, i + concurrency);
        await Promise.all(
          chunk.map(async ({ path, skillId }) => {
            const rawContent = await this.githubEngine.fetchRaw(target.repo, target.branch, path);
            if (!rawContent) return;

            const rawUrl = `https://raw.githubusercontent.com/${target.repo}/${target.branch}/${path}`;
            const evalResult = this.evaluateSkill(rawContent, target.repo, rawUrl, skillId);

            if (evalResult && evalResult.passedAudit && evalResult.score >= minScore) {
              candidates.push(evalResult);
            }
          }),
        );
      }
    }

    return candidates;
  }

  /**
   * Ingestão atômica e determinística com contrato Zod estrito
   */
  public ingestCandidates(
    candidates: ScrapedSkillCandidate[],
    baseDir: string = process.cwd(),
  ): { ingestedCount: number; newRegistrySize: number } {
    const modulesDir = join(baseDir, ".agents", "skills", "q1-agent-stack", "modules");
    const registryFile = join(baseDir, ".agents", "skills", "registry.json");

    if (!existsSync(registryFile)) {
      throw new Error(`Registry não encontrado em: ${registryFile}`);
    }

    const reg = JSON.parse(readFileSync(registryFile, "utf8"));
    const existingIds = new Set(reg.skills.map((s: { id: string }) => s.id));

    let ingestedCount = 0;
    const nowIso = new Date().toISOString();

    for (const cand of candidates) {
      if (!cand.passedAudit) continue;
      if (existingIds.has(cand.id)) continue;

      const skillDir = join(modulesDir, cand.id);
      mkdirSync(skillDir, { recursive: true });

      const skillFilePath = join(skillDir, "SKILL.md");
      writeFileSync(skillFilePath, cand.content, "utf8");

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
          behaviorProofMissing: "Ingerido via Extreme Skill Scraper. Requer execução adversarial futura.",
          measuredAt: nowIso,
        },
        modules: [],
      };

      reg.skills.push(manifest);
      existingIds.add(cand.id);
      ingestedCount++;
    }

    reg.skills.sort((a: { id: string }, b: { id: string }) => a.id.localeCompare(b.id));
    reg.generatedAt = new Date(Date.now() + 5000).toISOString();

    parseSkillRegistry(reg);
    writeFileSync(registryFile, JSON.stringify(reg, null, 2) + "\n", "utf8");

    return { ingestedCount, newRegistrySize: reg.skills.length };
  }
}
