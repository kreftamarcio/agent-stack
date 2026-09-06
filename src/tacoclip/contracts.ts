import { z } from "zod";
import { SkillGuardrailsSchema } from "../skills-registry/contract.js";

/**
 * TACOCLIP Canonical Enums & Schemas
 * Canal de Mídia e Difusão de Notícias/Conteúdo
 */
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

/**
 * Item Individual de Coleta / Clipping
 */
export const TacoClipItemSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(3),
    url: z.string().url().optional(),
    channel: TacoClipChannelSchema,
    territory: z.string().min(2),
    sourceName: z.string().min(2),
    publishedAt: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/)),
    collectedAt: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/)),
    rawContent: z.string().min(10),
    confidence: TacoClipConfidenceSchema,
    grounded: z.boolean(),
    primarySourceVerified: z.boolean(),
    metadata: z.record(z.unknown()).optional(),
  })
  .strict();

export type TacoClipItem = z.infer<typeof TacoClipItemSchema>;

/**
 * Contrato de Recorte Territorial
 */
export const TacoClipTerritorySchema = z
  .object({
    code: z.string().min(2),
    name: z.string().min(2),
    stateOrRegion: z.string().min(2),
    country: z.string().default("BR"),
    primaryOutlets: z.array(z.string()),
    monitoringRules: z.array(z.string()).default([]),
  })
  .strict();

export type TacoClipTerritory = z.infer<typeof TacoClipTerritorySchema>;

/**
 * Briefing Editorial do TACOCLIP
 */
export const TacoClipEditorialBriefingSchema = z
  .object({
    briefingId: z.string().min(1),
    date: z.string(),
    territory: z.string(),
    channelsAudited: z.array(TacoClipChannelSchema),
    items: z.array(TacoClipItemSchema),
    curationSummary: z.string(),
    editorialDecisions: z.array(
      z.object({
        topic: z.string(),
        rationale: z.string(),
        confidence: TacoClipConfidenceSchema,
        selectedChannel: TacoClipChannelSchema,
      })
    ),
    guardrails: SkillGuardrailsSchema,
  })
  .strict();

export type TacoClipEditorialBriefing = z.infer<typeof TacoClipEditorialBriefingSchema>;

/**
 * Avaliação e Benchmark do Clipping (Anti-Alucinação)
 */
export const TacoClipEvalResultSchema = z
  .object({
    evalId: z.string(),
    timestamp: z.string(),
    totalAudited: z.number().int().min(0),
    groundedCount: z.number().int().min(0),
    unmeasuredCount: z.number().int().min(0),
    hallucinationFreeRate: z.number().min(0).max(1),
    channelsDistribution: z.record(TacoClipChannelSchema, z.number().int().min(0)),
    notes: z.string(),
  })
  .strict();

export type TacoClipEvalResult = z.infer<typeof TacoClipEvalResultSchema>;
