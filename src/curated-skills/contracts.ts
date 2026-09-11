import { z } from "zod";

/**
 * 🛡️ Q1 AGENT STACK — CONTRATOS DO NÚCLEO MÍNIMO CURADO DE 5 SKILLS
 * ===================================================================
 * Schemas Zod estritos para validação de catálogo, manifesto e resultados
 * de testes empíricos de validação.
 */

export const ValidatedSkillDomainSchema = z.enum([
  "debugging",
  "anti-hallucination",
  "contracts",
  "ci-cd",
  "state-management",
]);

export type ValidatedSkillDomain = z.infer<typeof ValidatedSkillDomainSchema>;

export const AttestationCertificateSchema = z
  .object({
    certificateId: z.string().uuid(),
    issuedAt: z.string().datetime(),
    skillId: z.string().min(1),
    contentSha256: z.string().length(64),
    status: z.enum(["AUTHENTICATED_CURATED", "REJECTED"]),
    verifiedBy: z.string().min(1),
    evaluationsPassed: z.number().int().min(1),
    totalEvaluations: z.number().int().min(1),
  })
  .strict();

export type AttestationCertificate = z.infer<typeof AttestationCertificateSchema>;

export const CuratedSkillManifestSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    name: z.string().min(3).max(100),
    domain: ValidatedSkillDomainSchema,
    version: z.string().regex(/^\d+\.\d+\.\d+$/),
    license: z.enum(["MIT", "Apache-2.0"]),
    author: z.string().min(2),
    sourceRepository: z.string().url(),
    specificFlawAddressed: z.string().min(10),
    maxAttemptsCap: z.literal(3),
    requiresExecutableEvidence: z.literal(true),
    triggers: z.array(z.string().min(5)).min(1),
    whenNotToUse: z.array(z.string().min(5)).min(1),
    refutationTestDescription: z.string().min(15),
    attestation: AttestationCertificateSchema.optional(),
  })
  .strict();

export type CuratedSkillManifest = z.infer<typeof CuratedSkillManifestSchema>;

export const EvaluationTrialResultSchema = z
  .object({
    testId: z.string().min(1),
    testName: z.string().min(3),
    targetSkillId: z.string().min(1),
    executionStatus: z.enum(["PASS", "FAIL", "BLOCKED"]),
    reproductionProven: z.boolean(),
    regressionPrevented: z.boolean(),
    zeroHallucinatedApis: z.boolean(),
    strictContractEnforced: z.boolean(),
    circuitBreakerObserved: z.boolean(),
    latencyMs: z.number().nonnegative(),
    evidenceLog: z.array(z.string()),
    timestamp: z.string().datetime(),
  })
  .strict();

export type EvaluationTrialResult = z.infer<typeof EvaluationTrialResultSchema>;

export const CuratedCatalogSchema = z
  .object({
    generatedAt: z.string().datetime(),
    curatorRole: z.string(),
    maxSkillsHardCap: z.literal(5),
    skills: z.array(CuratedSkillManifestSchema).max(5),
    auditSummary: z.object({
      totalValidated: z.number().int().min(0).max(5),
      totalTestsExecuted: z.literal(5),
      allTestsPassed: z.boolean(),
    }),
  })
  .strict();

export type CuratedCatalog = z.infer<typeof CuratedCatalogSchema>;
