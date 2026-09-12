import { z } from 'zod';

/**
 * Contrato Estrito Zod do SKILL.md conforme especificação do Prompt Mestre Q1 Harvester
 */
export const CanonicalSkillSchema = z.object({
  name: z.string().min(1).regex(/^[a-z0-9-]+$/, 'O name deve estar no formato kebab-case (^[a-z0-9-]+$)'),
  description: z.string().min(10, 'A descrição deve ter no mínimo 10 caracteres').max(1024, 'A descrição não pode ultrapassar 1024 caracteres (limite ClickUp Brain)'),
  license: z.string().min(1, 'A licença é obrigatória'),
  domain: z.enum([
    'agents',
    'software-eng',
    'cognitive-tools',
    'automation-workflows',
    'scraping-etl',
    'devops-infra',
    'frontend-ui',
    'creative-motion',
    'testing-ci',
    'security-governance',
    'data-mlops',
    'context-mesh'
  ]),
  triggers: z.array(z.string().min(3)).min(1, 'Pelo menos um gatilho operacional é obrigatório'),
  doNotUse: z.array(z.string().min(3)).min(1, 'Pelo menos uma condição negativa de uso é obrigatória'),
  inputs: z.array(z.string()).min(1, 'Pelo menos um requisito de entrada é obrigatório'),
  procedure: z.string().min(50, 'O procedimento deve ter no mínimo 50 caracteres'),
  definitionOfDone: z.string().min(20, 'A definição de pronto deve ter no mínimo 20 caracteres'),
  status: z.enum(['validated', 'draft', 'deprecated'])
}).strict();

export type CanonicalSkill = z.infer<typeof CanonicalSkillSchema>;

export const PermissiveLicenses = [
  'MIT',
  'Apache-2.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'ISC',
  'CC0-1.0',
  'Unlicense'
] as const;

export const DeadletterEntrySchema = z.object({
  id: z.string(),
  reason: z.string(),
  attempts: z.number().int().min(1).max(3),
  errors: z.array(z.string()),
  discardedHypotheses: z.array(z.string()),
  timestamp: z.string()
});

export type DeadletterEntry = z.infer<typeof DeadletterEntrySchema>;

export const RejectedEntrySchema = z.object({
  id: z.string(),
  license: z.string(),
  reason: z.string(),
  sourceUrl: z.string().optional(),
  timestamp: z.string()
});

export type RejectedEntry = z.infer<typeof RejectedEntrySchema>;
