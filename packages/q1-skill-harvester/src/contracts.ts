import { z } from 'zod';

export const LicenseVerdictEnum = z.enum(['allow', 'review', 'block']);
export type LicenseVerdict = z.infer<typeof LicenseVerdictEnum>;

export const LabelEnum = z.enum(['FATO', 'INFERENCIA', 'LACUNA']);
export type LabelType = z.infer<typeof LabelEnum>;

export const SourceProviderEnum = z.enum(['github', 'gitlab', 'serper', 'directory']);
export type SourceProvider = z.infer<typeof SourceProviderEnum>;

export const SkillRecord = z
  .object({
    id: z.string(), // sha256(host + repo + path)
    name: z.string().min(1),
    description: z.string().min(1).max(1024), // limite duro do ClickUp Brain
    source: z
      .object({
        provider: SourceProviderEnum,
        repo: z.string(),
        path: z.string(),
        rawUrl: z.string().url(),
        commitSha: z.string().length(40),
        fileLastCommitAt: z.string().datetime(),
        stars: z.number().int().nonnegative(),
        curationHits: z.number().int().nonnegative(),
        rawBlob: z.string(), // sha256 em raw/
      })
      .strict(),
    license: z
      .object({
        spdx: z.string(),
        verdict: LicenseVerdictEnum,
        reason: z.string(),
        attribution: z.string(),
      })
      .strict(),
    body: z
      .object({
        lines: z.number().int(),
        tokensEst: z.number().int(),
        hasFrontmatter: z.boolean(),
        hasTriggers: z.boolean(),
        hasDefinitionOfDone: z.boolean(),
        hasScripts: z.boolean(),
        hasEval: z.boolean(),
        simhash: z.string(),
        minhash: z.array(z.number()),
      })
      .strict(),
    brain: z
      .object({
        compatible: z.boolean(),
        blockers: z.array(z.string()),
      })
      .strict(),
    score: z
      .object({
        total: z.number().min(0).max(100),
        breakdown: z.record(z.number()),
      })
      .strict(),
    evidence: z
      .array(
        z
          .object({
            url: z.string().url(),
            quote: z.string().min(20),
            readAt: z.string().datetime(),
          })
          .strict(),
      )
      .min(1),
    label: LabelEnum,
    duplicateOf: z.string().nullable(),
  })
  .strict();

export type SkillRecordType = z.infer<typeof SkillRecord>;

export const RejectedReasonEnum = z.enum([
  'license_blocked',
  'missing_skill_md',
  'inactive_repository',
  'duplicate',
  'schema_validation_failed',
  'skipped_by_policy',
]);
export type RejectedReason = z.infer<typeof RejectedReasonEnum>;

export const RejectedRecord = z
  .object({
    candidateId: z.string(),
    repo: z.string(),
    path: z.string(),
    reason: RejectedReasonEnum,
    details: z.string(),
    timestamp: z.string().datetime(),
  })
  .strict();

export type RejectedRecordType = z.infer<typeof RejectedRecord>;

export const DeadLetterRecord = z
  .object({
    target: z.string(),
    attempts: z.number().int().min(3),
    lastError: z.string(),
    discardedHypotheses: z.array(z.string()),
    timestamp: z.string().datetime(),
  })
  .strict();

export type DeadLetterRecordType = z.infer<typeof DeadLetterRecord>;

export const ComplianceVerdictEnum = z.enum(['ALLOWED', 'SKIPPED_BY_POLICY']);

export const ComplianceRecord = z
  .object({
    host: z.string(),
    robotsStatus: z.enum(['allowed', 'disallowed', 'crawl_delay_applied']),
    crawlDelaySeconds: z.number().nonnegative(),
    tosApiPreference: z.enum(['api_available_preferred', 'html_only_permitted', 'scraping_prohibited']),
    licenseAllowed: z.boolean(),
    verdict: ComplianceVerdictEnum,
    policyClause: z.string(),
    evaluatedAt: z.string().datetime(),
  })
  .strict();

export type ComplianceRecordType = z.infer<typeof ComplianceRecord>;
