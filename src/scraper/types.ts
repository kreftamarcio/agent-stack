import { z } from "zod";
import { SkillDomainSchema, SkillStatusSchema } from "../skills-registry/contract.js";

/**
 * 🌐 SKI — EXTREME SKILL SCRAPER CONTRATOS TIPADOS (Zod)
 * Topologia de dados estrita para orquestração de scraping distribuído,
 * motores de mineração multi-cloud e ingestão determinística.
 */

export const DiscoveryEngineSchema = z.enum([
  "github-tree",
  "github-search",
  "crawlforge",
  "zyte",
  "firecrawl",
  "e2b",
  "tavily",
  "direct-url",
]);
export type DiscoveryEngine = z.infer<typeof DiscoveryEngineSchema>;

export const ScraperSourceSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    repo: z.string().min(1),
    branch: z.string().default("main"),
    type: z.enum([
      "github-repo",
      "github-raw",
      "gitlab-api",
      "curated-manifest",
      "crawlforge",
      "zyte",
      "firecrawl",
      "e2b",
      "tavily",
    ]),
    defaultDomain: SkillDomainSchema.default("automation"),
    subpath: z.string().default(""),
    description: z.string().optional(),
    tags: z.array(z.string()).default([]),
  })
  .strict();

export type ScraperSource = z.infer<typeof ScraperSourceSchema>;

export const SaaSPlatformCategorySchema = z.enum([
  "crm",
  "billing",
  "support",
  "productivity",
  "analytics",
  "devops",
  "ecommerce",
]);
export type SaaSPlatformCategory = z.infer<typeof SaaSPlatformCategorySchema>;

export const SaaSAuthTypeSchema = z.enum([
  "bearer",
  "oauth2",
  "api-key",
  "basic",
  "hmac-webhook",
]);
export type SaaSAuthType = z.infer<typeof SaaSAuthTypeSchema>;

export const SaaSPlatformDefinitionSchema = z
  .object({
    id: z.string().min(2),
    name: z.string().min(2),
    category: SaaSPlatformCategorySchema,
    apiDocsUrl: z.string().url(),
    authTypes: z.array(SaaSAuthTypeSchema).min(1),
    rateLimitRps: z.number().positive().default(10),
    sdkPackages: z.array(z.string()).default([]),
    primaryWebhookEvents: z.array(z.string()).default([]),
    keyFeatures: z.array(z.string()).default([]),
    usedBy: z.array(z.string()).default([]),
  })
  .strict();

export type SaaSPlatformDefinition = z.infer<typeof SaaSPlatformDefinitionSchema>;

export const DiscoveryTargetSchema = z
  .object({
    repo: z.string().min(3),
    branch: z.string().default("main"),
    prefix: z.string().default(""),
    category: z.string().default("general"),
    tags: z.array(z.string()).optional(),
  })
  .strict();

export type DiscoveryTarget = z.infer<typeof DiscoveryTargetSchema>;

export const ScrapedSkillCandidateSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    name: z.string().min(2).max(140),
    description: z.string().min(10),
    sourceRepo: z.string(),
    sourceUrl: z.string().url(),
    domain: SkillDomainSchema,
    license: z.string().default("MIT"),
    wordCount: z.number().int().nonnegative(),
    codeBlocksCount: z.number().int().nonnegative(),
    score: z.number().int().min(0).max(8),
    status: SkillStatusSchema,
    passedAudit: z.boolean(),
    rejectionReason: z.string().optional(),
    content: z.string(),
    metadata: z.record(z.unknown()).optional(),
  })
  .strict();

export type ScrapedSkillCandidate = z.infer<typeof ScrapedSkillCandidateSchema>;

export const ScraperRunReportSchema = z
  .object({
    timestamp: z.string().datetime(),
    sourcesScanned: z.array(z.string()),
    totalDiscovered: z.number().int().nonnegative(),
    totalValidCandidates: z.number().int().nonnegative(),
    totalRejected: z.number().int().nonnegative(),
    totalIngested: z.number().int().nonnegative(),
    candidates: z.array(ScrapedSkillCandidateSchema),
    errors: z.array(z.string()).default([]),
  })
  .strict();

export type ScraperRunReport = z.infer<typeof ScraperRunReportSchema>;

export const ScraperCliOptionsSchema = z
  .object({
    concurrency: z.number().int().min(1).max(50).default(12),
    minScore: z.number().int().min(1).max(8).default(4),
    autoIngest: z.boolean().default(false),
    autoCommit: z.boolean().default(false),
    useCrawlForge: z.boolean().default(true),
    useGitHubSearch: z.boolean().default(true),
    searchQuery: z.string().optional(),
    targetRepo: z.string().optional(),
    outputDir: z.string().default("reports"),
  })
  .strict();

export type ScraperCliOptions = z.infer<typeof ScraperCliOptionsSchema>;
