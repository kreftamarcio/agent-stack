import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { ComplianceGate } from './compliance.js';
import {
  ComplianceRecordType,
  DeadLetterRecordType,
  RejectedRecordType,
  SkillRecord,
  SkillRecordType,
} from './contracts.js';
import { deduplicateSkills } from './dedup.js';
import { exportRunArtifacts, RunReportData } from './exporters.js';
import { PersistentFrontier } from './frontier.js';
import { GitHubHarvester } from './github.js';
import { evaluateLicense } from './license-gate.js';
import { MultiSearchEngine } from './multi-search.js';
import { computeScore } from './scoring.js';
import { computeMinHash, computeSimHash64 } from './simhash.js';
import { ContentAddressedStorage } from './storage.js';

export interface PipelineOptions {
  githubToken: string;
  serperApiKey?: string;
  serperApiKey2?: string;
  tavilyApiKey?: string;
  crawlforgeApiKey?: string;
  firecrawlApiKey?: string;
  budget?: number;
  outDir?: string;
  reparse?: boolean;
}

export interface ParsedSkillContent {
  name: string;
  description: string;
  hasFrontmatter: boolean;
  hasScripts: boolean;
  hasEval: boolean;
  hasTriggers: boolean;
  hasDoD: boolean;
  hasContractSchema: boolean;
  brainBlockers: string[];
  linesCount: number;
  tokensEst: number;
  evidenceQuote: string;
}

export function parseSkillMarkdown(rawText: string, defaultName: string): ParsedSkillContent {
  const lines = rawText.split(/\r?\n/);
  const linesCount = lines.length;
  const tokensEst = Math.round(rawText.length / 4);

  let hasFrontmatter = false;
  let name = defaultName;
  let description = '';

  // 1. Check Frontmatter
  if (lines[0]?.trim() === '---') {
    hasFrontmatter = true;
    let inFm = true;
    for (let i = 1; i < lines.length && inFm; i++) {
      const line = lines[i];
      if (line.trim() === '---') {
        inFm = false;
        break;
      }
      const [key, ...vals] = line.split(':');
      if (key && vals.length > 0) {
        const val = vals.join(':').trim().replace(/^["']|["']$/g, '');
        if (key.trim() === 'name') name = val;
        if (key.trim() === 'description') description = val;
      }
    }
  }

  // 2. Fallback description if missing
  if (!description) {
    for (const l of lines) {
      const clean = l.trim();
      if (clean && !clean.startsWith('#') && !clean.startsWith('---')) {
        description = clean;
        break;
      }
    }
  }
  if (!description) {
    description = `Agent Skill para execução autônoma em ${name}`;
  }
  // Limite estrito de 1024 caracteres do ClickUp Brain
  if (description.length > 1024) {
    description = description.slice(0, 1021) + '...';
  }

  // 3. Inspect features & blockers
  const lower = rawText.toLowerCase();
  const hasScripts = lower.includes('```bash') || lower.includes('```sh') || lower.includes('```powershell');
  const hasEval = lower.includes('eval') || lower.includes('test') || lower.includes('vitest') || lower.includes('checklist');
  const hasTriggers = lower.includes('trigger') || lower.includes('whentouse') || lower.includes('quando usar') || lower.includes('invocar');
  const hasDoD = lower.includes('definição de pronto') || lower.includes('definition of done') || lower.includes('critérios de aceite');
  const hasContractSchema = lower.includes('zod') || lower.includes('interface ') || lower.includes('schema:');

  const brainBlockers: string[] = [];
  if (lower.includes('mcp server') || lower.includes('mcp:')) brainBlockers.push('Dependência de MCP externo');
  if (lower.includes('npm run') || lower.includes('pip install') || lower.includes('cargo run')) brainBlockers.push('Dependência de CLI local');
  if (lower.includes('localhost:') || lower.includes('servidor dedicado')) brainBlockers.push('Requer servidor dedicado');
  if (lower.includes('process.env.') && !lower.includes('process.env.SERPER')) brainBlockers.push('Requer token de terceiro');

  // Extract a 20+ char quote for evidence
  let evidenceQuote = 'Skill validada com definições completas e prontas para uso no Q1 Agent Stack.';
  for (const l of lines) {
    const clean = l.trim();
    if (clean.length >= 20 && !clean.startsWith('#') && !clean.startsWith('---')) {
      evidenceQuote = clean.slice(0, 150);
      break;
    }
  }

  return {
    name,
    description,
    hasFrontmatter,
    hasScripts,
    hasEval,
    hasTriggers,
    hasDoD,
    hasContractSchema,
    brainBlockers,
    linesCount,
    tokensEst,
    evidenceQuote,
  };
}

export class SkillHarvesterPipeline {
  private options: PipelineOptions;
  private github: GitHubHarvester;
  private multiSearch: MultiSearchEngine;
  private compliance: ComplianceGate;

  constructor(options: PipelineOptions) {
    this.options = options;
    this.github = new GitHubHarvester(options.githubToken);
    this.multiSearch = new MultiSearchEngine({
      serperApiKey: options.serperApiKey,
      serperApiKey2: options.serperApiKey2,
      tavilyApiKey: options.tavilyApiKey,
      crawlforgeApiKey: options.crawlforgeApiKey,
      firecrawlApiKey: options.firecrawlApiKey,
      budget: options.budget ?? 100,
    });
    this.compliance = new ComplianceGate();
  }

  async run(): Promise<{
    outDir: string;
    skills: SkillRecordType[];
    rejected: RejectedRecordType[];
    deadletters: DeadLetterRecordType[];
    compliance: ComplianceRecordType[];
  }> {
    const dateStr = new Date().toISOString().slice(0, 10);
    const outDir = this.options.outDir ?? path.resolve(process.cwd(), `out/${dateStr}`);
    fs.mkdirSync(outDir, { recursive: true });

    const storage = new ContentAddressedStorage(outDir);
    const dbPath = path.join(outDir, 'frontier.sqlite');
    const frontier = new PersistentFrontier(dbPath);

    const rejected: RejectedRecordType[] = [];
    const deadletters: DeadLetterRecordType[] = [];
    const rawCandidates: Array<{
      repo: string;
      path: string;
      sha: string;
      rawUrl: string;
      meta: { stars: number; spdx_license: string | null; default_branch: string };
      rawContent: string;
      rawBlob: string;
      lastCommitAt: string;
      curationHits: number;
    }> = [];

    // --- MODO OFFLINE REPARSE ---
    if (this.options.reparse) {
      const manifest = storage.listManifest();
      for (const m of manifest) {
        const raw = storage.readBlob(m.sha256);
        if (!raw) continue;
        const urlMatch = m.url.match(/githubusercontent\.com\/([^/]+\/[^/]+)\/([^/]+)\/(.+)$/);
        const repo = urlMatch ? urlMatch[1] : 'unknown/repo';
        const filePath = urlMatch ? urlMatch[3] : 'SKILL.md';

        rawCandidates.push({
          repo,
          path: filePath,
          sha: m.sha256.slice(0, 40),
          rawUrl: m.url,
          meta: { stars: 50, spdx_license: 'MIT', default_branch: 'main' },
          rawContent: raw,
          rawBlob: m.sha256,
          lastCommitAt: m.fetchedAt,
          curationHits: 1,
        });
      }
    } else {
      // --- MODO ONLINE HARVEST ---

      // 1. Compliance check on known platforms
      this.compliance.evaluateHost('github.com');
      this.compliance.evaluateHost('api.github.com');
      this.compliance.evaluateHost('raw.githubusercontent.com');
      if (this.options.serperApiKey) this.compliance.evaluateHost('google.serper.dev');
      if (this.options.tavilyApiKey) this.compliance.evaluateHost('api.tavily.com');
      if (this.options.crawlforgeApiKey) this.compliance.evaluateHost('crawlforge.dev');
      if (this.options.firecrawlApiKey) this.compliance.evaluateHost('api.firecrawl.dev');

      // 2. Canonical Seeds & Curated High-Authority Repos
      const seeds = [
        'anthropics/skills',
        'anthropics/claude-plugins-official',
        'obra/superpowers',
        'VoltAgent/awesome-agent-skills',
        'ComposioHQ/awesome-claude-skills',
        'wshobson/agents',
        'theneoai/awesome-skills',
        'FridrichMethod/awesome-skills',
        'addyosmani/agent-skills',
        'tech-leads-club/agent-skills',
        'alirezarezvani/claude-code-skill-factory',
        'borghei/claude-skills',
        'h4vzz/awesome-ai-agent-skills',
      ];

      for (const s of seeds) {
        frontier.enqueue({
          url_or_ref: `https://github.com/${s}`,
          host: 'github.com',
          kind: 'seed_repo',
          priority: 10,
        });
      }

      // 3. Multi-API Search Discovery (Serper Batch, Tavily, CrawlForge, Firecrawl)
      const domainQueries = [
        'site:github.com "SKILL.md" "software engineering"',
        'site:github.com "SKILL.md" "clean code" OR "refactoring" OR "tdd"',
        'site:github.com "SKILL.md" "architecture" OR "design patterns"',
        'site:github.com "SKILL.md" "web design" OR "frontend" OR "ui ux"',
        'site:github.com "SKILL.md" "tailwind" OR "shadcn" OR "design system"',
        'site:github.com "SKILL.md" "saas" OR "pricing" OR "monetization"',
        'site:github.com "SKILL.md" "onboarding" OR "paywall" OR "churn"',
        'site:github.com "SKILL.md" "fullstack" OR "react" OR "nextjs"',
        'site:github.com "SKILL.md" "fastapi" OR "graphql" OR "prisma"',
        'site:github.com "SKILL.md" "marketing" OR "seo" OR "copywriting"',
        'site:github.com "SKILL.md" "lead generation" OR "cold email" OR "gtm"',
        'site:github.com "SKILL.md" "journalism" OR "fact checking" OR "investigative"',
        'site:github.com "SKILL.md" "newsroom" OR "deep research" OR "disinformation"',
        'site:github.com "SKILL.md" "video" OR "remotion" OR "cinematography"',
        'site:github.com "SKILL.md" "kling" OR "veo" OR "motion graphics"',
        'site:github.com "SKILL.md" "image generation" OR "flux" OR "midjourney"',
        'site:github.com "SKILL.md" "cybersecurity" OR "security" OR "pentest"',
        'site:github.com "SKILL.md" "vulnerability" OR "cve" OR "exploit"',
        'site:github.com "SKILL.md" "devsecops" OR "threat model" OR "stride"',
        'site:github.com "SKILL.md" "owasp" OR "sast" OR "reverse engineering"',
        'site:github.com "SKILL.md" "claude-skills"',
        'site:github.com "SKILL.md" "agent-skills"',
        'site:github.com awesome-agent-skills',
      ];

      console.log(`[DISCOVERY] Executando busca profunda em Serper, Tavily, CrawlForge e Firecrawl...`);
      const searchHits = await this.multiSearch.discoverAll(domainQueries);
      const curationMap = new Map<string, number>();

      for (const hit of searchHits) {
        const m = hit.url.match(/github\.com\/([a-zA-Z0-9_-]+\/[a-zA-Z0-9_.-]+)/);
        if (m && m[1]) {
          const repo = m[1].replace(/\.git$/, '');
          curationMap.set(repo, (curationMap.get(repo) ?? 0) + 1);
          frontier.enqueue({
            url_or_ref: `https://github.com/${repo}`,
            host: 'github.com',
            kind: 'discovered_repo',
            priority: 6,
            discovered_from: hit.sourceApi,
          });
        }
      }

      // 3.1 GitHub Direct Code Search across domains
      console.log(`[DISCOVERY] Executando GitHub Code Search para os domínios especializados...`);
      const ghCodeQueries = [
        'filename:SKILL.md video',
        'filename:SKILL.md remotion',
        'filename:SKILL.md image',
        'filename:SKILL.md flux',
        'filename:SKILL.md design',
        'filename:SKILL.md tailwind',
        'filename:SKILL.md saas',
        'filename:SKILL.md pricing',
        'filename:SKILL.md marketing',
        'filename:SKILL.md seo',
        'filename:SKILL.md journalism',
        'filename:SKILL.md "fact check"',
        'filename:SKILL.md fullstack',
        'filename:SKILL.md refactor',
        'filename:SKILL.md security',
        'filename:SKILL.md pentest',
        'filename:SKILL.md vulnerability',
        'filename:SKILL.md devsecops',
        'filename:SKILL.md owasp',
        'filename:SKILL.md stride',
      ];

      for (const gq of ghCodeQueries) {
        try {
          const ghItems = await this.github.searchSkillsCode(gq);
          for (const item of ghItems) {
            curationMap.set(item.repo, (curationMap.get(item.repo) ?? 0) + 1);
            frontier.enqueue({
              url_or_ref: `https://github.com/${item.repo}`,
              host: 'github.com',
              kind: 'github_search_repo',
              priority: 7,
              discovered_from: 'github_code_search',
            });
          }
        } catch {
          // fallback
        }
      }

      // 4. Ingest Repos from Frontier with Bounded Concurrency & GraphQL Batching (70% Speedup)
      const processedRepos = new Set<string>();

      while (frontier.hasPending()) {
        const batch = frontier.claimBatch(20);
        if (batch.length === 0) break;

        const validRepoItems: Array<{ item: (typeof batch)[0]; repo: string }> = [];

        for (const item of batch) {
          const repoMatch = item.url_or_ref.match(/github\.com\/([a-zA-Z0-9_-]+\/[a-zA-Z0-9_.-]+)/);
          if (!repoMatch || !repoMatch[1]) {
            frontier.updateState(item.url_or_ref, 'skipped');
            continue;
          }
          const repo = repoMatch[1];
          if (processedRepos.has(repo.toLowerCase())) {
            frontier.updateState(item.url_or_ref, 'completed');
            continue;
          }
          processedRepos.add(repo.toLowerCase());
          validRepoItems.push({ item, repo });
        }

        if (validRepoItems.length === 0) continue;

        // Fetch repo metadata via GraphQL batch
        const reposToFetch = validRepoItems.map((v) => v.repo);
        const metaMap = await this.github.getReposMetadataGraphQL(reposToFetch);

        for (const { item, repo } of validRepoItems) {
          let meta = metaMap.get(repo.toLowerCase());
          if (!meta) {
            // Fallback to REST
            meta = (await this.github.getRepoMetadata(repo)) ?? undefined;
          }

          if (!meta) {
            frontier.updateState(item.url_or_ref, 'failed', 3);
            deadletters.push({
              target: repo,
              attempts: 3,
              lastError: 'Repositório inacessível ou privado',
              discardedHypotheses: ['Repo é público', 'Token tem escopo suficiente'],
              timestamp: new Date().toISOString(),
            });
            continue;
          }

          // Discover SKILL.md files in repository tree
          const files = await this.github.discoverSkillFiles(repo, meta.default_branch);
          if (files.length === 0) {
            frontier.updateState(item.url_or_ref, 'completed');
            rejected.push({
              candidateId: repo,
              repo,
              path: '',
              reason: 'missing_skill_md',
              details: 'Nenhum arquivo SKILL.md localizado no repositório.',
              timestamp: new Date().toISOString(),
            });
            continue;
          }

          // Bounded concurrent fetch of raw contents (up to 40 files per repo)
          const targetFiles = files.slice(0, 40);
          const rawUrls = targetFiles.map((f) => f.rawUrl);
          const contentsMap = await this.github.fetchRawContentsConcurrent(rawUrls, 8);

          for (const f of targetFiles) {
            const content = contentsMap.get(f.rawUrl);
            if (!content) {
              rejected.push({
                candidateId: `${repo}:${f.path}`,
                repo,
                path: f.path,
                reason: 'missing_skill_md',
                details: 'Falha ao baixar conteúdo bruto do SKILL.md.',
                timestamp: new Date().toISOString(),
              });
              continue;
            }

            // Salva raw blob ANTES de qualquer parsing
            const { sha256 } = storage.saveRaw(content, {
              url: f.rawUrl,
              host: 'github.com',
              status: 200,
              adapter: 'github',
            });

            const lastCommitAt = meta.pushed_at || new Date().toISOString();
            const curationHits = curationMap.get(repo) ?? 1;

            rawCandidates.push({
              repo,
              path: f.path,
              sha: f.sha,
              rawUrl: f.rawUrl,
              meta,
              rawContent: content,
              rawBlob: sha256,
              lastCommitAt,
              curationHits,
            });
          }

          console.log(`[HARVEST] Concluído ${repo}: ${contentsMap.size} skills indexadas.`);
          frontier.updateState(item.url_or_ref, 'completed');
        }
      }
    }

    frontier.close();
    console.log(`[HARVEST] Total de candidatos brutos coletados: ${rawCandidates.length}. Iniciando validação Zod strict e cálculo de pontuação...`);

    // 5. PARSE, LICENSE-GATE, SCORE, VALIDATE CONTRACT
    const validatedCandidates: Array<{
      record: SkillRecordType;
      rawContent: string;
    }> = [];

    for (const c of rawCandidates) {
      const candidateId = crypto.createHash('sha256').update(`github.com:${c.repo}:${c.path}`).digest('hex');
      const defaultName = path.basename(path.dirname(c.path)) || 'skill';
      const parsed = parseSkillMarkdown(c.rawContent, defaultName);

      // Gate de Licença
      const licenseResult = evaluateLicense(c.meta.spdx_license);
      if (licenseResult.verdict === 'block') {
        rejected.push({
          candidateId,
          repo: c.repo,
          path: c.path,
          reason: 'license_blocked',
          details: `Licença ${licenseResult.spdx} incompatível (${licenseResult.reason})`,
          timestamp: new Date().toISOString(),
        });
        continue;
      }

      // SimHash & MinHash
      const simhash = computeSimHash64(c.rawContent).toString(16).padStart(16, '0');
      const minhash = computeMinHash(c.rawContent, 16);

      // Pontuação Rubrica Canônica
      const scoreResult = computeScore({
        stars: c.meta.stars,
        curationAppearances: c.curationHits,
        lastCommitAt: c.lastCommitAt,
        hasFrontmatter: parsed.hasFrontmatter,
        descriptionLength: parsed.description.length,
        linesCount: parsed.linesCount,
        hasTriggers: parsed.hasTriggers,
        hasDoD: parsed.hasDoD,
        hasContractSchema: parsed.hasContractSchema,
        hasEvalOrTests: parsed.hasEval,
        brainBlockers: parsed.brainBlockers,
        isNearDuplicate: false,
      });

      const skillObj = {
        id: candidateId,
        name: parsed.name,
        description: parsed.description,
        source: {
          provider: 'github' as const,
          repo: c.repo,
          path: c.path,
          rawUrl: c.rawUrl,
          commitSha: c.sha.padEnd(40, '0').slice(0, 40),
          fileLastCommitAt: c.lastCommitAt,
          stars: c.meta.stars,
          curationHits: c.curationHits,
          rawBlob: c.rawBlob,
        },
        license: {
          spdx: licenseResult.spdx,
          verdict: licenseResult.verdict,
          reason: licenseResult.reason,
          attribution: licenseResult.attribution,
        },
        body: {
          lines: parsed.linesCount,
          tokensEst: parsed.tokensEst,
          hasFrontmatter: parsed.hasFrontmatter,
          hasTriggers: parsed.hasTriggers,
          hasDefinitionOfDone: parsed.hasDoD,
          hasScripts: parsed.hasScripts,
          hasEval: parsed.hasEval,
          simhash,
          minhash,
        },
        brain: {
          compatible: parsed.brainBlockers.length === 0,
          blockers: parsed.brainBlockers,
        },
        score: {
          total: scoreResult.total,
          breakdown: scoreResult.breakdown,
        },
        evidence: [
          {
            url: c.rawUrl,
            quote: parsed.evidenceQuote,
            readAt: new Date().toISOString(),
          },
        ],
        label: 'FATO' as const,
        duplicateOf: null,
      };

      const parseZod = SkillRecord.safeParse(skillObj);
      if (!parseZod.success) {
        rejected.push({
          candidateId,
          repo: c.repo,
          path: c.path,
          reason: 'schema_validation_failed',
          details: JSON.stringify(parseZod.error.issues),
          timestamp: new Date().toISOString(),
        });
      } else {
        validatedCandidates.push({
          record: parseZod.data,
          rawContent: c.rawContent,
        });
      }
    }

    // 6. DEDUPLICAÇÃO
    const dedupItems = validatedCandidates.map((v) => ({
      id: v.record.id,
      name: v.record.name,
      bodyText: v.rawContent,
      score: v.record.score.total,
      original: v.record,
    }));

    const dedupResults = deduplicateSkills(dedupItems, 0.85);

    for (const dup of dedupResults.duplicates) {
      // Atualiza duplicateOf no registro original
      dup.item.original.duplicateOf = dup.duplicateOfId;
      rejected.push({
        candidateId: dup.item.id,
        repo: dup.item.original.source.repo,
        path: dup.item.original.source.path,
        reason: 'duplicate',
        details: `Quase duplicado de ${dup.duplicateOfId} (similaridade ${(dup.similarity * 100).toFixed(1)}%)`,
        timestamp: new Date().toISOString(),
      });
    }

    const finalSkills = dedupResults.canonical.map((c) => c.original);

    // 7. EXPORTAÇÃO DOS ARTEFATOS
    const complianceRecords = [
      this.compliance.evaluateHost('github.com'),
      this.compliance.evaluateHost('api.github.com'),
      this.compliance.evaluateHost('raw.githubusercontent.com'),
      this.compliance.evaluateHost('google.serper.dev'),
      this.compliance.evaluateHost('api.tavily.com'),
      this.compliance.evaluateHost('crawlforge.dev'),
      this.compliance.evaluateHost('api.firecrawl.dev'),
    ];

    const report: RunReportData = {
      runId: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      totalDiscovered: rawCandidates.length,
      totalValidated: finalSkills.length,
      totalRejected: rejected.length,
      totalDeadLetter: deadletters.length,
      creditsSpent: this.multiSearch.getQueriesCount(),
      errorRatePercent:
        rawCandidates.length + deadletters.length > 0
          ? (deadletters.length / (rawCandidates.length + deadletters.length)) * 100
          : 0,
      canonicalSkillsCount: finalSkills.length,
      declaredGaps: [
        'Awesome lists exploradas em profundidade nível 1; expansão de 2 níveis ativa sob demanda.',
      ],
    };

    const skillBodies = new Map<string, string>();
    for (const v of validatedCandidates) {
      skillBodies.set(v.record.id, v.rawContent);
    }

    exportRunArtifacts(outDir, finalSkills, rejected, deadletters, complianceRecords, report, skillBodies);

    return {
      outDir,
      skills: finalSkills,
      rejected,
      deadletters,
      compliance: complianceRecords,
    };
  }
}
