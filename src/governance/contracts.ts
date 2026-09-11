import { z } from "zod";

/**
 * 🛡️ Q1 GOVERNANCE CONTRACTS — KERNEL DE CONFIANÇA, AI-BOM & ICE/RICE
 * =================================================================
 * Contratos tipados e esquemas Zod para as novas habilidades canônicas integradas.
 */

// 1. KERNEL DE CONFIANÇA
export const KernelConfidenceVerdictSchema = z.enum([
  "PASS",
  "PASS_COM_LACUNAS",
  "ABSTAIN",
  "ESCALATE",
  "BLOCK",
]);
export type KernelConfidenceVerdict = z.infer<typeof KernelConfidenceVerdictSchema>;

export const KernelInterventionStepSchema = z.enum([
  "executar",
  "reduzir_precisao",
  "buscar_novamente",
  "pedir_esclarecimento",
  "simular",
  "escalar",
  "abortar",
]);
export type KernelInterventionStep = z.infer<typeof KernelInterventionStepSchema>;

export const KernelClaimEvidenceRelationSchema = z.enum([
  "sustenta",
  "contradiz",
  "nao_trata",
]);
export type KernelClaimEvidenceRelation = z.infer<typeof KernelClaimEvidenceRelationSchema>;

export const KernelAtomicClaimSchema = z
  .object({
    id: z.string().min(1),
    claimType: z.enum(["FATO", "INFERENCIA", "LACUNA"]),
    statement: z.string().min(1),
    canonicalSource: z.string().nullable(),
    checkedExcerpt: z.string().nullable(),
    date: z.string().nullable(),
    version: z.string().nullable(),
    jurisdiction: z.string().nullable(),
    evidenceRelation: KernelClaimEvidenceRelationSchema,
  })
  .strict();
export type KernelAtomicClaim = z.infer<typeof KernelAtomicClaimSchema>;

export const KernelExecutionReportSchema = z
  .object({
    verdict: KernelConfidenceVerdictSchema,
    facts: z.array(z.string()),
    inferences: z.array(z.string()),
    gaps: z.array(z.string()),
    executedAction: z.string().min(1),
    evidenceRefs: z.array(z.string()),
    residualRisk: z.string().min(1),
    nextSafeStep: z.string().min(1),
  })
  .strict();
export type KernelExecutionReport = z.infer<typeof KernelExecutionReportSchema>;

// 2. INVENTÁRIO AI-BOM
export const AiBomComponentTypeSchema = z.enum([
  "model",
  "prompt",
  "skill",
  "data",
  "memory",
  "tool",
  "integration",
]);
export type AiBomComponentType = z.infer<typeof AiBomComponentTypeSchema>;

export const AiBomSeveritySchema = z.enum(["P0", "P1", "P2", "RADAR"]);
export type AiBomSeverity = z.infer<typeof AiBomSeveritySchema>;

export const AiBomComponentSchema = z
  .object({
    name: z.string().min(1),
    type: AiBomComponentTypeSchema,
    version: z.string().nullable(),
    provenance: z.string().nullable(),
    permissions: z.array(z.string()),
    dataClasses: z.array(z.string()),
    externalEffects: z.boolean(),
  })
  .strict();
export type AiBomComponent = z.infer<typeof AiBomComponentSchema>;

export const AiBomRelationSchema = z
  .object({
    from: z.string().min(1),
    to: z.string().min(1),
    data: z.string().min(1),
  })
  .strict();
export type AiBomRelation = z.infer<typeof AiBomRelationSchema>;

export const AiBomFindingSchema = z
  .object({
    severity: AiBomSeveritySchema,
    evidence: z.string().min(1),
    action: z.string().min(1),
    owner: z.string().nullable(),
  })
  .strict();
export type AiBomFinding = z.infer<typeof AiBomFindingSchema>;

export const AiBomSchema = z
  .object({
    system: z.string().min(1),
    environment: z.string().min(1),
    owner: z.string().nullable(),
    components: z.array(AiBomComponentSchema),
    relations: z.array(AiBomRelationSchema),
    findings: z.array(AiBomFindingSchema),
    gaps: z.array(z.string()),
  })
  .strict();
export type AiBom = z.infer<typeof AiBomSchema>;

// 3. TRIAGEM ICE RICE
export const IceItemSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1),
    impact: z.number().min(1).max(10),
    confidence: z.number().min(1).max(10),
    ease: z.number().min(1).max(10),
    score: z.number().nonnegative(),
    evidenceOrRationale: z.string().min(3),
  })
  .strict();
export type IceItem = z.infer<typeof IceItemSchema>;

export const RiceItemSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1),
    reach: z.number().positive(),
    impact: z.number().min(0.25).max(3),
    confidence: z.number().min(0.1).max(1.0),
    effort: z.number().positive(),
    score: z.number().nonnegative(),
    evidenceOrRationale: z.string().min(3),
  })
  .strict();
export type RiceItem = z.infer<typeof RiceItemSchema>;

export const TriagemPriorizacaoSchema = z
  .object({
    decisionContext: z.string().min(3),
    framework: z.enum(["ICE", "RICE"]),
    timeHorizon: z.string().min(1),
    items: z.union([z.array(IceItemSchema), z.array(RiceItemSchema)]),
    recommendedCutoffIndex: z.number().int().nonnegative(),
    externalConstraints: z.array(z.string()),
    sensitivityNotes: z.string().min(3),
  })
  .strict();
export type TriagemPriorizacao = z.infer<typeof TriagemPriorizacaoSchema>;
