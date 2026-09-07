/**
 * Q1 AGENT STACK — CORE SDK & WORKSPACE HUB
 * ==========================================
 * Central typed entrypoint and contract definitions for Q1 Digital agent infrastructure.
 */

import { z } from "zod";

/**
 * Common Execution & State Schema for all Q1 Agents
 */
export const AgentStateSchema = z.object({
  agentId: z.string().uuid(),
  sessionId: z.string().min(1),
  status: z.enum(["idle", "planning", "executing", "evaluating", "halted", "completed", "error"]),
  currentStep: z.number().int().nonnegative().default(0),
  maxAttempts: z.number().int().min(1).max(3).default(3),
  metadata: z.record(z.unknown()).default({}),
  timestamp: z.string().datetime().default(() => new Date().toISOString()),
});

export type AgentState = z.infer<typeof AgentStateSchema>;

/**
 * Standard Circuit Breaker & Graph Node Boundary Contract
 */
export const GraphNodeContractSchema = z.object({
  nodeId: z.string(),
  domain: z.enum(["agents", "rag", "mlops", "distributed", "security", "plugins"]),
  isIdempotent: z.boolean().default(true),
  timeoutMs: z.number().positive().default(30000),
  retryBackoffMs: z.number().positive().default(1000),
});

export type GraphNodeContract = z.infer<typeof GraphNodeContractSchema>;

// Re-export Q1 Brain Neural Core & Satellite Adapters
export * from "./brain/contracts.js";
export * from "./brain/skills-bridge.js";
export * from "./brain/adapters.js";
export * from "./brain/engine.js";
export * from "./brain/canonical-audit.js";
export * from "./master/contracts.js";
export * from "./governance/contracts.js";
export * from "./tacoclip/contracts.js";
export * from "./business-onboarding/contracts.js";
export * from "./business-onboarding/engine.js";

