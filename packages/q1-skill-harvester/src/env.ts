import { z } from 'zod';

export const EnvSchema = z.object({
  SERPER_API_KEY: z.string().min(1, 'SERPER_API_KEY é obrigatório e deve vir do process.env'),
  SERPER_API_KEY_2: z.string().optional(),
  GITHUB_TOKEN: z.string().min(1, 'GITHUB_TOKEN é obrigatório e deve vir do process.env'),
  CRAWLFORGE_API_KEY: z.string().optional(),
  TAVILY_API_KEY: z.string().optional(),
  FIRECRAWL_API_KEY: z.string().optional(),
  NODE_ENV: z.string().optional().default('development'),
});

export type EnvConfig = z.infer<typeof EnvSchema>;

export function validateEnv(env: Record<string, string | undefined> = process.env): EnvConfig {
  return EnvSchema.parse(env);
}
