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
export const SKILL_PATH_PATTERN = /^(?:skills|packages)\/.*\/SKILL\.md$/;
const ISO_UTC_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;
const SEMVER_PATTERN = /^\d+\.\d+\.\d+$/;
/**
 * Acima deste numero, um unico lastRun identico ao milissegundo compartilhado
 * por skills validadas e assinatura de escrita em lote, nao de N baterias
 * adversariais independentes.
 */
export const BATCH_STAMP_THRESHOLD = 3;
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
    "structurally-verified",
    "structurally_verified",
    "failing",
    "validated",
    "deprecated",
    "insufficient",
    "umbrella",
    "behavior_proven",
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
    // Campos legados e de execucao adversarial
    scope: z.string().optional(),
    totalCases: z.number().int().min(0).optional(),
    passedCases: z.number().int().min(0).optional(),
    failedCases: z.number().int().min(0).optional(),
    notExecutedCases: z.number().int().min(0).optional(),
    adversarialCases: z.number().int().min(0).optional(),
    behaviorProven: z.boolean().optional(),
    pendingBehaviorChecks: z.array(z.string()).optional(),
    lastRun: z.string().regex(ISO_UTC_PATTERN).nullable().optional(),
    // Campos de medicao estatica estrutural (static_structural_v1)
    method: z.string().optional(),
    score: z.number().int().min(0).optional(),
    maxScore: z.number().int().min(0).optional(),
    signals: z.record(z.boolean()).optional(),
    words: z.number().int().min(0).optional(),
    executableTestPresent: z.boolean().optional(),
    behaviorProofMissing: z.string().optional(),
    note: z.string().optional(),
    measuredAt: z.string().regex(ISO_UTC_PATTERN).optional(),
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
    if (manifest.validation.passedCases !== undefined) {
        const total = manifest.validation.adversarialCases ??
            manifest.validation.totalCases ??
            manifest.validation.passedCases;
        if (manifest.validation.passedCases > total) {
            ctx.addIssue({
                code: "custom",
                path: ["validation", "passedCases"],
                message: "passedCases cannot exceed adversarialCases/totalCases",
            });
        }
    }
    if (manifest.status === "validated") {
        const advCases = manifest.validation.adversarialCases ?? manifest.validation.totalCases ?? 0;
        const fullPass = advCases >= 1 &&
            manifest.validation.passedCases === advCases &&
            (manifest.validation.notExecutedCases ?? 0) === 0 &&
            (manifest.validation.pendingBehaviorChecks ?? []).length === 0 &&
            manifest.validation.lastRun !== null &&
            manifest.validation.lastRun !== undefined &&
            manifest.validation.behaviorProven === true;
        if (!fullPass) {
            ctx.addIssue({
                code: "custom",
                path: ["status"],
                message: "status 'validated' requires adversarialCases >= 1, a full pass, behaviorProven === true, zero pending/not-executed checks and a lastRun timestamp",
            });
        }
    }
});
export const ValidationPolicySchema = z
    .object({
    method: z.string(),
    description: z.string(),
    statusLadder: z.record(z.string()),
    knownLimitation: z.string().optional(),
})
    .strict();
export const SkillRegistrySchema = z
    .object({
    version: z.string().regex(SEMVER_PATTERN),
    generatedAt: z.string().regex(ISO_UTC_PATTERN),
    validationPolicy: ValidationPolicySchema.optional(),
    skills: z.array(SkillManifestSchema).min(1),
})
    .strict()
    .superRefine((registry, ctx) => {
    const seen = new Set();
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
    // Evidencia nao pode ser posterior ao arquivo que a declara.
    const generatedAtMs = Date.parse(registry.generatedAt);
    registry.skills.forEach((skill, index) => {
        const timestamp = skill.validation.lastRun ?? skill.validation.measuredAt;
        if (!timestamp)
            return;
        const tsMs = Date.parse(timestamp);
        if (Number.isFinite(generatedAtMs) &&
            Number.isFinite(tsMs) &&
            tsMs > generatedAtMs) {
            const fieldName = skill.validation.lastRun ? "lastRun" : "measuredAt";
            ctx.addIssue({
                code: "custom",
                path: ["skills", index, "validation", fieldName],
                message: `${fieldName} (${timestamp}) is later than generatedAt (${registry.generatedAt}); a generated registry cannot contain runs executed after it was written`,
            });
        }
    });
    // Carimbo em lote: baterias independentes nao terminam no mesmo milissegundo.
    const validatedRuns = registry.skills
        .filter((skill) => skill.status === "validated")
        .map((skill) => skill.validation.lastRun)
        .filter((run) => run !== null && run !== undefined);
    if (validatedRuns.length >= BATCH_STAMP_THRESHOLD &&
        new Set(validatedRuns).size === 1) {
        ctx.addIssue({
            code: "custom",
            path: ["skills"],
            message: `${validatedRuns.length} validated skills share a single identical lastRun (${validatedRuns[0]}); independent adversarial batteries do not finish at the same millisecond`,
        });
    }
});
export function parseSkillRegistry(input) {
    return SkillRegistrySchema.parse(input);
}
