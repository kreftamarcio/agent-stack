import { z } from "zod";
import { SkillGuardrailsSchema } from "../skills-registry/contract.js";

/**
 * 📰 TACOCLIP CANONICAL CONTRACTS (PHASE B SPEC)
 * ============================================
 * Contratos tipados estritos com validação em tempo de execução Zod.
 * Princípios aplicados:
 * - Fail-closed: Campos obrigatórios não podem ser omitidos.
 * - Discriminação de tipos em Candidate (candidate vs validated).
 * - FACT exige evidence_ref obrigatoriamente.
 * - validated exige identity_proof na evidência.
 * - Inclusão temporal exige published_at com source e precision.
 * - Isolamento multi-inquilino estrito via client_id.
 */

export const ISO_UTC_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;

export const TacoClipChannelSchema = z.enum([
  "EARNED",
  "SHARED",
  "OWNED",
  "AGENDA",
  "BROADCAST",
  "RELATED",
  "UNMEASURED",
]);
export type TacoClipChannel = z.infer<typeof TacoClipChannelSchema>;

export const TacoClipConfidenceSchema = z.enum([
  "comprovado",
  "forte-evidência",
  "plausível",
  "especulativo",
]);
export type TacoClipConfidence = z.infer<typeof TacoClipConfidenceSchema>;

export const MatchVerdictSchema = z.enum(["ACCEPT", "REVIEW", "REJECT"]);
export type MatchVerdict = z.infer<typeof MatchVerdictSchema>;

export const ClaimTypeSchema = z.enum(["FACT", "OPINION", "STATISTIC", "PREDICTION"]);
export type ClaimType = z.infer<typeof ClaimTypeSchema>;

export const TemporalPrecisionSchema = z.enum(["exact", "day", "month"]);
export type TemporalPrecision = z.infer<typeof TemporalPrecisionSchema>;

/**
 * 1. Scope — Delimitação da Coleta
 */
export const ScopeSchema = z
  .object({
    territory: z.string().min(2),
    channels: z.array(TacoClipChannelSchema).min(1),
    startDate: z.string().regex(ISO_UTC_REGEX),
    endDate: z.string().regex(ISO_UTC_REGEX),
    keywords: z.array(z.string().min(1)).min(1),
    client_id: z.string().min(1),
  })
  .strict();
export type Scope = z.infer<typeof ScopeSchema>;

/**
 * 2. Briefing — Diretriz Editorial
 */
export const BriefingSchema = z
  .object({
    briefingId: z.string().min(1),
    client_id: z.string().min(1),
    scope: ScopeSchema,
    targetEntities: z.array(z.string().min(1)).min(1),
    exclusionKeywords: z.array(z.string()).default([]),
    guardrails: SkillGuardrailsSchema,
  })
  .strict();
export type Briefing = z.infer<typeof BriefingSchema>;

/**
 * 3. SourceRecord — Cadastro do Veículo
 */
export const SourceRecordSchema = z
  .object({
    url: z.string().url(),
    sourceName: z.string().min(2),
    domain: z.string().min(3),
    isTrustedDomain: z.boolean(),
    client_id: z.string().min(1),
  })
  .strict();
export type SourceRecord = z.infer<typeof SourceRecordSchema>;

/**
 * 4. Evidence — Evidência Rastreável de Clipping
 */
export const EvidenceSchema = z
  .object({
    evidence_ref: z.string().min(8),
    client_id: z.string().min(1),
    raw_text: z.string().min(5),
    extracted_at: z.string().regex(ISO_UTC_REGEX),
    primary_source_verified: z.boolean(),
    identity_proof: z.string().nullable().optional(),
  })
  .strict();
export type Evidence = z.infer<typeof EvidenceSchema>;

/**
 * 5. AtomicClaim — Alegação Factual Individual
 * Invariante: tipo FACT exige obrigatoriamente evidence_ref válido.
 */
export const AtomicClaimSchema = z
  .object({
    id: z.string().min(1),
    type: ClaimTypeSchema,
    statement: z.string().min(3),
    evidence_ref: z.string().nullable().optional(),
    client_id: z.string().min(1),
  })
  .strict()
  .superRefine((claim, ctx) => {
    if (claim.type === "FACT" && (!claim.evidence_ref || claim.evidence_ref.trim().length === 0)) {
      ctx.addIssue({
        code: "custom",
        path: ["evidence_ref"],
        message: "Alegações do tipo FACT exigem evidence_ref obrigatório para auditoria de grounding.",
      });
    }
  });
export type AtomicClaim = z.infer<typeof AtomicClaimSchema>;

/**
 * 6. Placement — Veiculação
 */
export const PlacementSchema = z
  .object({
    channel: TacoClipChannelSchema,
    section: z.string().min(1),
    reach: z.number().int().min(0).optional(),
  })
  .strict();
export type Placement = z.infer<typeof PlacementSchema>;

/**
 * 7. Candidate — Item Candidato ou Validado (Discriminated Union)
 * Invariante: 'validated' exige identity_proof em todas as evidências e published_at completo.
 */
const BaseCandidateSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(3),
    url: z.string().url(),
    client_id: z.string().min(1),
    published_at: z
      .object({
        iso: z.string().regex(ISO_UTC_REGEX),
        source: z.string().min(2),
        precision: TemporalPrecisionSchema,
      })
      .strict(),
    channel: TacoClipChannelSchema,
    claims: z.array(AtomicClaimSchema).default([]),
    evidence: z.array(EvidenceSchema).default([]),
  })
  .strict();

export const UnvalidatedCandidateSchema = BaseCandidateSchema.extend({
  status: z.literal("candidate"),
}).strict();

export const ValidatedCandidateObjectSchema = BaseCandidateSchema.extend({
  status: z.literal("validated"),
}).strict();

export const ValidatedCandidateSchema = ValidatedCandidateObjectSchema.superRefine(
  (candidate, ctx) => {
    if (candidate.evidence.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["evidence"],
        message: "Candidato com status 'validated' exige pelo menos uma evidência registrada.",
      });
    }
    for (let i = 0; i < candidate.evidence.length; i++) {
      const ev = candidate.evidence[i];
      if (!ev.identity_proof || ev.identity_proof.trim().length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["evidence", i, "identity_proof"],
          message: "Candidato validado exige identity_proof não nulo em todas as evidências.",
        });
      }
    }
  }
);

export const CandidateSchema = z
  .discriminatedUnion("status", [
    UnvalidatedCandidateSchema,
    ValidatedCandidateObjectSchema,
  ])
  .superRefine((candidate, ctx) => {
    if (candidate.status === "validated") {
      if (candidate.evidence.length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["evidence"],
          message: "Candidato com status 'validated' exige pelo menos uma evidência registrada.",
        });
      }
      for (let i = 0; i < candidate.evidence.length; i++) {
        const ev = candidate.evidence[i];
        if (!ev.identity_proof || ev.identity_proof.trim().length === 0) {
          ctx.addIssue({
            code: "custom",
            path: ["evidence", i, "identity_proof"],
            message: "Candidato validado exige identity_proof não nulo em todas as evidências.",
          });
        }
      }
    }
  });
export type Candidate = z.infer<typeof CandidateSchema>;

/**
 * 8. MatchDecision — Decisão Determinística de Pareamento
 */
export const MatchDecisionSchema = z
  .object({
    decision: MatchVerdictSchema,
    reason: z.string().min(3),
    matchedEntities: z.array(z.string()),
    confidence: TacoClipConfidenceSchema,
    isHomonym: z.boolean(),
    client_id: z.string().min(1),
  })
  .strict();
export type MatchDecision = z.infer<typeof MatchDecisionSchema>;

/**
 * 9. RunState — Estado de Execução da Trajetória
 */
export const RunStateSchema = z
  .object({
    runId: z.string().min(1),
    client_id: z.string().min(1),
    status: z.enum(["INITIALIZING", "COLLECTING", "AUDITING", "COMPLETED", "FAILED"]),
    attempts: z.number().int().min(0).max(3),
    circuitBreakerOpen: z.boolean(),
    error: z.string().nullable().optional(),
    updatedAt: z.string().regex(ISO_UTC_REGEX),
  })
  .strict();
export type RunState = z.infer<typeof RunStateSchema>;

/**
 * 10. EvaluationResult — Resultado da Bateria de Avaliação
 */
export const EvaluationResultSchema = z
  .object({
    evalId: z.string().min(1),
    timestamp: z.string().regex(ISO_UTC_REGEX),
    totalFixtures: z.number().int().min(0),
    correctDecisions: z.number().int().min(0),
    falseAcceptCount: z.number().int().min(0),
    reviewRate: z.number().min(0).max(1),
    passed: z.boolean(),
    notes: z.string(),
  })
  .strict();
export type EvaluationResult = z.infer<typeof EvaluationResultSchema>;

/**
 * 11. ClippingReport — Relatório Consolidado de Clipping
 * Invariante: Reconciliação exata de contagens.
 */
export const ClippingReportSchema = z
  .object({
    reportId: z.string().min(1),
    client_id: z.string().min(1),
    totalItems: z.number().int().min(0),
    acceptedCount: z.number().int().min(0),
    reviewCount: z.number().int().min(0),
    rejectedCount: z.number().int().min(0),
    items: z.array(CandidateSchema),
    decisions: z.array(MatchDecisionSchema),
    generatedAt: z.string().regex(ISO_UTC_REGEX),
  })
  .strict()
  .superRefine((report, ctx) => {
    const sum = report.acceptedCount + report.reviewCount + report.rejectedCount;
    if (sum !== report.totalItems) {
      ctx.addIssue({
        code: "custom",
        path: ["totalItems"],
        message: `Contagens não reconciliam: accepted (${report.acceptedCount}) + review (${report.reviewCount}) + rejected (${report.rejectedCount}) != totalItems (${report.totalItems})`,
      });
    }
    if (report.decisions.length !== report.totalItems) {
      ctx.addIssue({
        code: "custom",
        path: ["decisions"],
        message: `Número de decisões (${report.decisions.length}) diverge do total de itens (${report.totalItems})`,
      });
    }
    for (let i = 0; i < report.items.length; i++) {
      if (report.items[i].client_id !== report.client_id) {
        ctx.addIssue({
          code: "custom",
          path: ["items", i, "client_id"],
          message: `Violação de isolamento: item.client_id (${report.items[i].client_id}) diverge de report.client_id (${report.client_id})`,
        });
      }
    }
  });
export type ClippingReport = z.infer<typeof ClippingReportSchema>;

/**
 * 12. TacoclipExecutionReport — Contrato de Execução e Saída YAML (ClickUp AI Skill Standard)
 */
export const PlacementAccessStatusSchema = z.enum(["OPENED", "BLOCKED", "PARTIAL"]);
export type PlacementAccessStatus = z.infer<typeof PlacementAccessStatusSchema>;

export const PlacementConfidenceSchema = z.enum(["HIGH", "MEDIUM", "LOW"]);
export type PlacementConfidence = z.infer<typeof PlacementConfidenceSchema>;

export const ExclusionReasonSchema = z.enum([
  "DUPLICATE",
  "HOMONYM",
  "OUT_OF_WINDOW",
  "NO_TARGET_EVIDENCE",
  "INACCESSIBLE",
]);
export type ExclusionReason = z.infer<typeof ExclusionReasonSchema>;

export const ExecutionVerdictSchema = z.enum(["PASS", "PASS_WITH_GAPS", "ABSTAIN"]);
export type ExecutionVerdict = z.infer<typeof ExecutionVerdictSchema>;

export const ExecutionMetadataSchema = z
  .object({
    client: z.string().min(1),
    target: z.string().min(1),
    cutoff: z.string().regex(ISO_UTC_REGEX),
    territories_checked: z.array(z.string().min(1)).min(1),
    channels_checked: z.array(TacoClipChannelSchema).min(1),
    queries_run: z.array(z.string().min(1)).min(1),
    candidates_found: z.number().int().min(0),
    urls_opened: z.number().int().min(0),
    placements_validated: z.number().int().min(0),
    independent_origins: z.number().int().min(0),
    canonical_stories: z.number().int().min(0),
  })
  .strict();
export type ExecutionMetadata = z.infer<typeof ExecutionMetadataSchema>;

export const ValidatedPlacementOutputSchema = z
  .object({
    title: z.string().min(1),
    canonical_url: z.string().url(),
    outlet: z.string().min(1),
    author: z.string().nullable(),
    published_at: z.string().regex(ISO_UTC_REGEX).nullable(),
    channel: TacoClipChannelSchema,
    territory: z.string().min(1),
    origin_group: z.string().min(1),
    evidence_excerpt: z.string().min(1),
    access_status: PlacementAccessStatusSchema,
    confidence: PlacementConfidenceSchema,
  })
  .strict();
export type ValidatedPlacementOutput = z.infer<typeof ValidatedPlacementOutputSchema>;

export const ExcludedItemSchema = z
  .object({
    url: z.string().url(),
    reason: ExclusionReasonSchema,
  })
  .strict();
export type ExcludedItem = z.infer<typeof ExcludedItemSchema>;

export const TacoclipExecutionReportSchema = z
  .object({
    execution: ExecutionMetadataSchema,
    placements: z.array(ValidatedPlacementOutputSchema),
    excluded: z.array(ExcludedItemSchema),
    gaps: z.array(z.string()),
    next_action: z.string().min(1),
    verdict: ExecutionVerdictSchema,
  })
  .strict()
  .superRefine((report, ctx) => {
    if (report.execution.placements_validated !== report.placements.length) {
      ctx.addIssue({
        code: "custom",
        path: ["execution", "placements_validated"],
        message: `placements_validated (${report.execution.placements_validated}) não coincide com o tamanho do array placements (${report.placements.length})`,
      });
    }
    if (report.execution.independent_origins > report.execution.placements_validated) {
      ctx.addIssue({
        code: "custom",
        path: ["execution", "independent_origins"],
        message: `independent_origins (${report.execution.independent_origins}) não pode exceder placements_validated (${report.execution.placements_validated})`,
      });
    }
    if (report.execution.canonical_stories > report.execution.independent_origins) {
      ctx.addIssue({
        code: "custom",
        path: ["execution", "canonical_stories"],
        message: `canonical_stories (${report.execution.canonical_stories}) não pode exceder independent_origins (${report.execution.independent_origins})`,
      });
    }
    for (let i = 0; i < report.placements.length; i++) {
      const p = report.placements[i];
      if (p.access_status === "BLOCKED") {
        ctx.addIssue({
          code: "custom",
          path: ["placements", i, "access_status"],
          message: `Hard gate: placement '${p.canonical_url}' com status BLOCKED não pode constar como placement validado.`,
        });
      }
    }
  });
export type TacoclipExecutionReport = z.infer<typeof TacoclipExecutionReportSchema>;

// Aliases de retrocompatibilidade
export const TacoClipTerritorySchema = ScopeSchema;
export const TacoClipEditorialBriefingSchema = BriefingSchema;
export const TacoClipItemSchema = CandidateSchema;

