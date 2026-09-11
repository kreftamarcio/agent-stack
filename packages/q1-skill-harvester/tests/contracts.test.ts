import { describe, expect, it } from 'vitest';
import { ComplianceRecord, DeadLetterRecord, RejectedRecord, SkillRecord } from '../src/contracts.js';

describe('SkillRecord Contract (Zod Strict Invariants)', () => {
  const validRecord = {
    id: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    name: 'q1-agent-orchestrator',
    description: 'Orquestrador autônomo com suporte a grafos acíclicos e tolerância a falhas.',
    source: {
      provider: 'github' as const,
      repo: 'sheenabrantleybfl8f-png/ski',
      path: '.agents/skills/q1-agent-stack/SKILL.md',
      rawUrl: 'https://raw.githubusercontent.com/sheenabrantleybfl8f-png/ski/main/.agents/skills/q1-agent-stack/SKILL.md',
      commitSha: '3ba9fc43e9ea8b8165f269874cd2e99f2b5f4cd8',
      fileLastCommitAt: '2026-09-11T20:00:00.000Z',
      stars: 120,
      curationHits: 1,
      rawBlob: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    },
    license: {
      spdx: 'MIT',
      verdict: 'allow' as const,
      reason: 'Permissiva corporativa homologada',
      attribution: 'Exige inclusão do aviso de copyright e permissão original.',
    },
    body: {
      lines: 150,
      tokensEst: 1200,
      hasFrontmatter: true,
      hasTriggers: true,
      hasDefinitionOfDone: true,
      hasScripts: false,
      hasEval: true,
      simhash: '0000000000000000',
      minhash: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
    },
    brain: {
      compatible: true,
      blockers: [],
    },
    score: {
      total: 92,
      breakdown: {
        adoption: 20,
        recency: 20,
        structuralQuality: 20,
        verifiability: 15,
        brainCompatibility: 10,
        originality: 7,
      },
    },
    evidence: [
      {
        url: 'https://raw.githubusercontent.com/sheenabrantleybfl8f-png/ski/main/.agents/skills/q1-agent-stack/SKILL.md',
        quote: 'Orquestrador autônomo com suporte a grafos acíclicos e tolerância a falhas.',
        readAt: '2026-09-11T20:00:00.000Z',
      },
    ],
    label: 'FATO' as const,
    duplicateOf: null,
  };

  it('valida com sucesso um SkillRecord válido e completo', () => {
    const result = SkillRecord.safeParse(validRecord);
    expect(result.success).toBe(true);
  });

  it('rejeita propriedades extras não declaradas devido a .strict()', () => {
    const invalid = {
      ...validRecord,
      extraPropNotInSchema: 'invalido',
    };
    const result = SkillRecord.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it('rejeita descrição que excede o teto estrito do ClickUp Brain de 1024 caracteres', () => {
    const invalid = {
      ...validRecord,
      description: 'A'.repeat(1025),
    };
    const result = SkillRecord.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it('rejeita commitSha que não possui exatamente 40 caracteres hexadecimais', () => {
    const invalid = {
      ...validRecord,
      source: {
        ...validRecord.source,
        commitSha: 'curto123',
      },
    };
    const result = SkillRecord.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it('rejeita lista de evidências vazia', () => {
    const invalid = {
      ...validRecord,
      evidence: [],
    };
    const result = SkillRecord.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it('rejeita citação de evidência menor que 20 caracteres', () => {
    const invalid = {
      ...validRecord,
      evidence: [
        {
          url: 'https://example.com/raw',
          quote: 'Curto demais',
          readAt: '2026-09-11T20:00:00.000Z',
        },
      ],
    };
    const result = SkillRecord.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it('valida contratos auxiliares RejectedRecord, DeadLetterRecord e ComplianceRecord', () => {
    const rej = RejectedRecord.safeParse({
      candidateId: 'test1',
      repo: 'org/repo',
      path: 'SKILL.md',
      reason: 'missing_skill_md',
      details: 'Sem arquivo',
      timestamp: new Date().toISOString(),
    });
    expect(rej.success).toBe(true);

    const dead = DeadLetterRecord.safeParse({
      target: 'org/privado',
      attempts: 3,
      lastError: 'HTTP 404',
      discardedHypotheses: ['Repo público'],
      timestamp: new Date().toISOString(),
    });
    expect(dead.success).toBe(true);

    const comp = ComplianceRecord.safeParse({
      host: 'github.com',
      robotsStatus: 'allowed',
      crawlDelaySeconds: 1,
      tosApiPreference: 'api_available_preferred',
      licenseAllowed: true,
      verdict: 'ALLOWED',
      policyClause: 'GitHub ToS permite acesso via API.',
      evaluatedAt: new Date().toISOString(),
    });
    expect(comp.success).toBe(true);
  });
});
