import { z } from "zod";

/**
 * Strict runtime contract for the Q1 Agent Stack skill registry.
 * Principles enforced at parse time:
 * - No unknown fields (strict objects).
 * - Guardrails hard-capped: maxAttempts <= 3, bounded timeouts.
 * - evidenceRequired is non-negotiable (literal true).
 * - A skill can only be 'validated' after a full adversarial pass.
 */

export const SKILL_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const SKILL_PATH_PATTERN = /^skills\/[a-z0-9]+(?:-[a-z0-9]+)*\/SKILL\.md$/;
const ISO_UTC_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;
const SEMVER_PATTERN = /^\d+\.\d+\.\d+$/;

export const SkillDomainSchema = z.enum([
  "agents",
  "rag",
  "mlops",
  "distributed",
  "security",
  "plugins",
  "anti-hallucination",
  "quality",
  "automation",
  "design",
  "context",
  "integration",
]);

export const SkillStatusSchema = z.enum([
  "unverified",
  "draft",
  "validated",
  "deprecated",
]);

export const SkillGuardrailsSchema = z
  .object({
    maxAttempts: z.number().int().min(1).max(3),
    timeoutMs: z.number().int().min(1_000).max(600_000),
    evidenceRequired: z.literal(true),
    humanApprovalForWrites: z.boolean(),
  })
  .strict();

export const SkillValidationSchema = z
  .object({
    adversarialCases: z.number().int().min(0),
    passedCases: z.number().int().min(0),
    lastRun: z.string().regex(ISO_UTC_PATTERN).nullable(),
  })
  .strict();

export const SkillManifestSchema = z
  .object({
    id: z.string().regex(SKILL_ID_PATTERN),
    name: z.string().min(3).max(120),
    domain: SkillDomainSchema,
    path: z.string().regex(SKILL_PATH_PATTERN),
    status: SkillStatusSchema,
    guardrails: SkillGuardrailsSchema,
    validation: SkillValidationSchema,
    modules: z.array(z.string().min(1)),
  })
  .strict()
  .superRefine((manifest, ctx) => {
    if (manifest.validation.passedCases > manifest.validation.adversarialCases) {
      ctx.addIssue({
        code: "custom",
        path: ["validation", "passedCases"],
        message: "passedCases cannot exceed adversarialCases",
      });
    }
    if (manifest.status === "validated") {
      const fullPass =
        manifest.validation.adversarialCases >= 1 &&
        manifest.validation.passedCases === manifest.validation.adversarialCases &&
        manifest.validation.lastRun !== null;
      if (!fullPass) {
        ctx.addIssue({
          code: "custom",
          path: ["status"],
          message:
            "status 'validated' requires adversarialCases >= 1, a full pass and a lastRun timestamp",
        });
      }
    }
  });

export const SkillRegistrySchema = z
  .object({
    version: z.string().regex(SEMVER_PATTERN),
    generatedAt: z.string().regex(ISO_UTC_PATTERN),
    skills: z.array(SkillManifestSchema).min(1),
  })
  .strict()
  .superRefine((registry, ctx) => {
    const seen = new Set<string>();
    registry.skills.forEach((skill, index) => {
      if (seen.has(skill.id)) {
        ctx.addIssue({
          code: "custom",
          path: ["skills", index, "id"],
          message: `duplicate skill id: ${skill.id}`,
        });
      }
      seen.add(skill.id);
    });
  });

export type SkillManifest = z.infer<typeof SkillManifestSchema>;
export type SkillRegistry = z.infer<typeof SkillRegistrySchema>;

export function parseSkillRegistry(input: unknown): SkillRegistry {
  return SkillRegistrySchema.parse(input);
}
