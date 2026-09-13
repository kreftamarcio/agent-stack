import { z } from "zod";

/**
 * 🌐 Q1 Agent Stack — Contratos Zod para MCP & Tool Ecosystem
 */

export const McpToolParameterPropertySchema = z.object({
  type: z.string().optional(),
  description: z.string().optional(),
  enum: z.array(z.string()).optional(),
  items: z.record(z.unknown()).optional(),
}).passthrough();

export const McpToolParametersSchema = z.object({
  type: z.string().default("object"),
  properties: z.record(z.unknown()).default({}),
  required: z.array(z.string()).default([]),
}).passthrough();

export const McpToolDefinitionSchema = z.object({
  server: z.string().min(1),
  name: z.string().min(1),
  description: z.string().default(""),
  parameters: McpToolParametersSchema.optional(),
  toolAction: z.string().optional(),
  toolSummary: z.string().optional(),
}).passthrough();

export type McpToolDefinition = z.infer<typeof McpToolDefinitionSchema>;

export const McpServerCatalogSchema = z.object({
  name: z.string(),
  toolCount: z.number().int().nonnegative(),
  hasInstructions: z.boolean(),
  tools: z.array(z.string()),
});

export type McpServerCatalog = z.infer<typeof McpServerCatalogSchema>;

export const McpToolCallRequestSchema = z.object({
  server: z.string(),
  tool: z.string(),
  arguments: z.record(z.unknown()).default({}),
});

export type McpToolCallRequest = z.infer<typeof McpToolCallRequestSchema>;

export const McpToolCallResultSchema = z.object({
  success: z.boolean(),
  server: z.string(),
  tool: z.string(),
  result: z.unknown().optional(),
  error: z.string().optional(),
  durationMs: z.number().nonnegative(),
});

export type McpToolCallResult = z.infer<typeof McpToolCallResultSchema>;
