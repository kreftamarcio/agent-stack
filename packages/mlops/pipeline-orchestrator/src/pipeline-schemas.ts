import { z } from 'zod';

export const OptimizationMetricsSchema = z.object({
  bundleSizeKb: z.number().nonnegative(),
  hasCacheControlHeaders: z.boolean(),
  hasSecurityHeaders: z.boolean(),
  serverlessTimeoutCompliant: z.boolean(),
  freeTierMemoryOptimized: z.boolean(),
  cleanUrlsEnabled: z.boolean()
});

export type OptimizationMetrics = z.infer<typeof OptimizationMetricsSchema>;

export const DeploymentResultSchema = z.object({
  success: z.boolean(),
  deploymentUrl: z.string().url(),
  inspectionUrl: z.string().optional(),
  status: z.enum(['READY', 'QUEUED', 'BUILDING', 'ERROR']),
  metrics: OptimizationMetricsSchema,
  deployedAt: z.number().int().positive().default(() => Date.now())
});

export type DeploymentResult = z.infer<typeof DeploymentResultSchema>;

export const ClickUpNotificationSchema = z.object({
  taskId: z.string(),
  listId: z.string(),
  status: z.string(),
  auditReportUrl: z.string().url(),
  commentPosted: z.boolean()
});

export type ClickUpNotification = z.infer<typeof ClickUpNotificationSchema>;
