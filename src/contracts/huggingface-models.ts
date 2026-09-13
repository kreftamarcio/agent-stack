import { z } from 'zod';

export const HfModelMetadataSchema = z.object({
  id: z.string().min(1, 'Model ID é obrigatório'),
  name: z.string().min(1),
  author: z.string().default('community'),
  pipeline_tag: z.string().default('unknown'),
  downloads: z.number().nonnegative().default(0),
  likes: z.number().nonnegative().default(0),
  gated: z.union([z.boolean(), z.string()]).default(false),
  inference: z.union([z.string(), z.boolean(), z.null()]).optional(),
  is_free_serverless: z.boolean().default(true),
  license: z.string().default('open-source'),
  tags: z.array(z.string()).default([]),
  router_endpoint: z.string().url(),
  recommended_task: z.string(),
});

export type HfModelMetadata = z.infer<typeof HfModelMetadataSchema>;

export const HfModelsCatalogSchema = z.object({
  extracted_at: z.string(),
  total_models: z.number().nonnegative(),
  provider: z.literal('huggingface-hub'),
  categories: z.record(z.string(), z.number()),
  models: z.array(HfModelMetadataSchema),
});

export type HfModelsCatalog = z.infer<typeof HfModelsCatalogSchema>;
