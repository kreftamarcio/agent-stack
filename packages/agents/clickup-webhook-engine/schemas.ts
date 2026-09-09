import { z } from 'zod';

// ClickUp Webhook Event Types
export const ClickUpEventTypeSchema = z.enum([
  'taskCreated',
  'taskUpdated',
  'taskStatusUpdated',
  'taskDeleted',
  'taskCommentPosted'
]);

export type ClickUpEventType = z.infer<typeof ClickUpEventTypeSchema>;

// ClickUp Webhook History Item
export const HistoryItemSchema = z.object({
  id: z.string().optional(),
  field: z.string().optional(),
  before: z.any().optional(),
  after: z.any().optional()
});

// ClickUp Webhook Payload Schema
export const ClickUpWebhookPayloadSchema = z.object({
  event: ClickUpEventTypeSchema,
  webhook_id: z.string().min(1, 'webhook_id is required'),
  task_id: z.string().min(1, 'task_id is required'),
  history_items: z.array(HistoryItemSchema).default([]),
  timestamp: z.number().int().positive().default(() => Date.now())
});

export type ClickUpWebhookPayload = z.infer<typeof ClickUpWebhookPayloadSchema>;

// Node State Schema in Execution Graph
export const NodeStateSchema = z.enum([
  'IDLE',
  'PENDENTE',
  'EM_PROGRESSO',
  'AUDITADO',
  'CONCLUIDO',
  'FALHA_CIRCUIT_BREAKER'
]);

export type NodeState = z.infer<typeof NodeStateSchema>;

// Task Context Schema
export const TaskContextSchema = z.object({
  taskId: z.string(),
  currentState: NodeStateSchema,
  attempts: z.number().int().min(0).default(0),
  maxAttempts: z.number().int().positive().default(3),
  history: z.array(z.object({
    state: NodeStateSchema,
    timestamp: z.number(),
    details: z.string()
  })).default([]),
  circuitBreakerOpen: z.boolean().default(false)
});

export type TaskContext = z.infer<typeof TaskContextSchema>;
