import { describe, expect, it } from 'vitest';
import { deduplicateSkills } from '../src/dedup.js';

describe('Deduplication & Canonical Selection', () => {
  it('mantém o item de maior score quando nomes ou conteúdos são duplicados', () => {
    const candidates = [
      {
        id: 'skill-low-score',
        name: 'agent-orchestrator',
        bodyText: 'Instruções para orquestração de agentes autônomos no workspace.',
        score: 45,
      },
      {
        id: 'skill-high-score',
        name: 'agent-orchestrator',
        bodyText: 'Instruções completas para orquestração de agentes autônomos no workspace com validação.',
        score: 95,
      },
      {
        id: 'skill-distinct',
        name: 'sec-audit-tool',
        bodyText: 'Análise de vulnerabilidades SAST e modelagem de ameaças STRIDE.',
        score: 80,
      },
    ];

    const result = deduplicateSkills(candidates, 0.85);

    expect(result.canonical.length).toBe(2);
    expect(result.canonical[0].id).toBe('skill-high-score');
    expect(result.canonical[1].id).toBe('skill-distinct');
    expect(result.duplicates.length).toBe(1);
    expect(result.duplicates[0].item.id).toBe('skill-low-score');
    expect(result.duplicates[0].duplicateOfId).toBe('skill-high-score');
  });
});
