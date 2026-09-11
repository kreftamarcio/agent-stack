/**
 * Q1 BRAIN ORCHESTRATOR — CONTRATOS TIPADOS & SCHEMAS ZOD
 * =========================================================
 * Schemas formais para comunicação inter-projetos e governança de IA.
 */

import { z } from "zod";

export const SatelliteProjectIdSchema = z.enum([
  "q1clinic-core",
  "q1law-core",
  "q1-whatsapp-os",
  "q1-sdr-agent",
  "custom-satellite"
]);

export type SatelliteProjectId = z.infer<typeof SatelliteProjectIdSchema>;

export const BrainTaskPrioritySchema = z.enum(["low", "normal", "high", "critical"]);
export type BrainTaskPriority = z.infer<typeof BrainTaskPrioritySchema>;

export const BrainExecutionRequestSchema = z.object({
  requestId: z.string().uuid().default(() => crypto.randomUUID()),
  projectId: SatelliteProjectIdSchema,
  taskType: z.string().min(1),
  inputPayload: z.record(z.unknown()),
  contextData: z.record(z.unknown()).default({}),
  priority: BrainTaskPrioritySchema.default("normal"),
  maxAttempts: z.number().int().min(1).max(3).default(3),
  timeoutMs: z.number().int().positive().default(30000),
  requireGrounding: z.boolean().default(true),
  timestamp: z.string().datetime().default(() => new Date().toISOString()),
});

export type BrainExecutionRequest = z.infer<typeof BrainExecutionRequestSchema>;

export const BrainExecutionResultSchema = z.object({
  requestId: z.string().uuid(),
  projectId: SatelliteProjectIdSchema,
  status: z.enum(["success", "circuit_break", "fallback", "error"]),
  executionTimeMs: z.number().nonnegative(),
  attemptsUsed: z.number().int().positive(),
  groundingScore: z.number().min(0).max(1).default(1.0),
  outputPayload: z.record(z.unknown()),
  auditTraceHash: z.string().length(64),
  completedAt: z.string().datetime().default(() => new Date().toISOString()),
});

export type BrainExecutionResult = z.infer<typeof BrainExecutionResultSchema>;

export const SatelliteProjectMetadataSchema = z.object({
  projectId: SatelliteProjectIdSchema,
  name: z.string(),
  description: z.string(),
  registeredSkills: z.array(z.string()),
  activeNodes: z.array(z.string()),
  circuitBreakerThreshold: z.number().int().positive().default(3),
});

export type SatelliteProjectMetadata = z.infer<typeof SatelliteProjectMetadataSchema>;

export const FounderDecisionContractSchema = z.object({
  deletado: z.array(z.string()).min(1, "Pelo menos uma etapa/dependência deve ser eliminada ou justificada"),
  requisitos_desafiados: z.array(z.string()).min(1, "Requisitos devem ser explicitamente desafiados"),
  v1_minima: z.string().min(5, "Descrição objetiva da v1 mínima viável"),
  gatilho_de_reversao: z.string().min(5, "Condição factual e mensurável que reverte a decisão"),
  quebra_em_100x: z.string().min(5, "Identificação clara do gargalo sob carga 100x maior"),
});

export type FounderDecisionContract = z.infer<typeof FounderDecisionContractSchema>;

