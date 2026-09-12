import { describe, expect, it } from 'vitest';
import { computeScore } from '../src/scoring.js';

describe('Scoring Rubric (0-100 auditável)', () => {
  it('calcula pontuação alta para repositório recente, estruturado e com verificabilidade', () => {
    const res = computeScore({
      stars: 1200,
      curationAppearances: 2,
      lastCommitAt: new Date().toISOString(),
      hasFrontmatter: true,
      descriptionLength: 200,
      linesCount: 150,
      hasTriggers: true,
      hasDoD: true,
      hasContractSchema: true,
      hasEvalOrTests: true,
      brainBlockers: [],
      isNearDuplicate: false,
    });

    expect(res.total).toBe(100);
    expect(res.breakdown.adoption).toBe(25);
    expect(res.breakdown.recency).toBe(20);
    expect(res.breakdown.structuralQuality).toBe(20);
    expect(res.breakdown.verifiability).toBe(15);
    expect(res.breakdown.brainCompatibility).toBe(10);
    expect(res.breakdown.originality).toBe(10);
  });

  it('penaliza commits antigos (> 540 dias zeram vigência)', () => {
    const oldDate = new Date(Date.now() - 600 * 24 * 60 * 60 * 1000).toISOString();
    const res = computeScore({
      stars: 100,
      curationAppearances: 0,
      lastCommitAt: oldDate,
      hasFrontmatter: true,
      descriptionLength: 100,
      linesCount: 100,
      hasTriggers: false,
      hasDoD: false,
      hasContractSchema: false,
      hasEvalOrTests: false,
      brainBlockers: [],
      isNearDuplicate: false,
    });

    expect(res.breakdown.recency).toBe(0);
  });

  it('aplica penalidades de compatibilidade Brain quando há dependências externas', () => {
    const res = computeScore({
      stars: 500,
      curationAppearances: 1,
      lastCommitAt: new Date().toISOString(),
      hasFrontmatter: true,
      descriptionLength: 150,
      linesCount: 120,
      hasTriggers: true,
      hasDoD: true,
      hasContractSchema: false,
      hasEvalOrTests: true,
      brainBlockers: ['Dependência de MCP externo', 'Dependência de CLI local', 'Requer servidor dedicado'],
      isNearDuplicate: false,
    });

    // 10 - 3 (MCP) - 3 (CLI) - 2 (servidor) = 2
    expect(res.breakdown.brainCompatibility).toBe(2);
  });

  it('zera pontuação de originalidade para clones / slop', () => {
    const res = computeScore({
      stars: 100,
      curationAppearances: 1,
      lastCommitAt: new Date().toISOString(),
      hasFrontmatter: true,
      descriptionLength: 150,
      linesCount: 120,
      hasTriggers: true,
      hasDoD: true,
      hasContractSchema: false,
      hasEvalOrTests: true,
      brainBlockers: [],
      isNearDuplicate: true,
    });

    expect(res.breakdown.originality).toBe(0);
  });
});
