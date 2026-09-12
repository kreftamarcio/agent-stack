import { z } from 'zod';

/**
 * Contrato Estrito Zod do CanonicalSkillManifest (Fonte Única da Verdade)
 * Conforme especificação do PROMPT BRUXO ULTRA-SOTA (+70% HARDENING)
 */
export const CanonicalSkillManifest = z.object({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().min(2).max(64),
  description: z.string().min(10).max(1024), // Limite duro do ClickUp Brain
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
  license: z.object({
    spdx: z.string(),
    verdict: z.enum(['allow', 'review', 'block']),
    attribution: z.string()
  }),
  triggers: z.array(z.string().min(3)).min(1),
  doNotUse: z.array(z.string().min(3)).min(1),
  inputs: z.array(z.string()).min(1),
  procedure: z.string().min(40),
  definitionOfDone: z.string().min(20),
  status: z.enum(['validated', 'draft', 'deprecated'])
}).strict();

export type CanonicalSkillManifest = z.infer<typeof CanonicalSkillManifest>;

/**
 * Contrato Canônico retrocompatível para pipelines anteriores
 */
export const CanonicalSkillSchema = z.object({
  name: z.string().min(1).regex(/^[a-z0-9-]+$/, 'O name deve estar no formato kebab-case (^[a-z0-9-]+$)'),
  description: z.string().min(10, 'A descrição deve ter no mínimo 10 caracteres').max(1024, 'A descrição não pode ultrapassar 1024 caracteres (limite ClickUp Brain)'),
  license: z.union([
    z.string().min(1, 'A licença é obrigatória'),
    z.object({
      spdx: z.string(),
      verdict: z.enum(['allow', 'review', 'block']),
      attribution: z.string()
    })
  ]),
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
  procedure: z.string().min(40, 'O procedimento deve ter no mínimo 40 caracteres'),
  definitionOfDone: z.string().min(20, 'A definição de pronto deve ter no mínimo 20 caracteres'),
  status: z.enum(['validated', 'draft', 'deprecated'])
}).strict();

export type CanonicalSkill = z.infer<typeof CanonicalSkillSchema>;

/**
 * Classificação de Licenças SPDX em conformidade com o Gate de Licenças Fail-Closed
 */
export const PermissiveLicenses = [
  'MIT',
  'Apache-2.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'ISC',
  'CC0-1.0',
  'Unlicense'
] as const;

export const ReviewLicenses = [
  'GPL-3.0',
  'LGPL-3.0',
  'AGPL-3.0',
  'CC-BY-4.0',
  'CC-BY-SA-4.0'
] as const;

export function evaluateSpdxLicense(spdxRaw: string): {
  spdx: string;
  verdict: 'allow' | 'review' | 'block';
  reason: string;
  attribution: string;
} {
  const normalized = (spdxRaw || '').trim();
  const upper = normalized.toUpperCase();

  for (const perm of PermissiveLicenses) {
    if (upper === perm.toUpperCase() || upper.includes(perm.toUpperCase())) {
      return {
        spdx: perm,
        verdict: 'allow',
        reason: 'Licença permissiva auditada compatível com uso industrial no Q1 Agent Stack.',
        attribution: 'Preservar aviso de copyright e termos da licença original.'
      };
    }
  }

  for (const rev of ReviewLicenses) {
    if (upper === rev.toUpperCase() || upper.includes(rev.toUpperCase())) {
      return {
        spdx: rev,
        verdict: 'review',
        reason: 'Licença de documentação/copyleft requer isolamento referencial (stub de documentação).',
        attribution: 'Uso apenas referencial como stub de documentação sem inclusão de código binário.'
      };
    }
  }

  return {
    spdx: normalized || 'UNKNOWN',
    verdict: 'block',
    reason: 'Licença não permissiva, source-available com restrições ou ausência de termos permissivos.',
    attribution: 'Não autorizado para ingestão ou distribuição.'
  };
}

/**
 * Esquema para Deadletter (falha após 3 tentativas de healing)
 */
export const DeadletterEntrySchema = z.object({
  id: z.string(),
  reason: z.string(),
  attempts: z.number().int().min(1).max(3),
  errors: z.array(z.string()),
  discardedHypotheses: z.array(z.string()),
  timestamp: z.string()
}).strict();

export type DeadletterEntry = z.infer<typeof DeadletterEntrySchema>;

/**
 * Esquema para Registros Rejeitados (licença, duplicatas LSH, circuit breaker)
 */
export const RejectedEntrySchema = z.object({
  candidateId: z.string().optional(),
  id: z.string().optional(),
  repo: z.string().optional(),
  path: z.string().optional(),
  license: z.string().optional(),
  sourceUrl: z.string().optional(),
  reason: z.string(),
  details: z.string().optional(),
  timestamp: z.string()
}).strict();

export type RejectedEntry = z.infer<typeof RejectedEntrySchema>;
