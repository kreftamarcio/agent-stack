import { z } from "zod";
import { SkillDomainSchema, SkillStatusSchema } from "../skills-registry/contract.js";

/**
 * 🌐 Q1 AGENT STACK — EXTREME SKILL SCRAPER CONTRATOS TIPADOS (Zod)
 */

export const ScraperSourceSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    repo: z.string().min(1),
    branch: z.string().default("main"),
    type: z.enum(["github-repo", "github-raw", "gitlab-api", "curated-manifest"]),
    defaultDomain: SkillDomainSchema.default("automation"),
    subpath: z.string().default(""),
  })
  .strict();

export type ScraperSource = z.infer<typeof ScraperSourceSchema>;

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
  })
  .strict();

export type ScraperRunReport = z.infer<typeof ScraperRunReportSchema>;
