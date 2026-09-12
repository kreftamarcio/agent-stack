import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ComplianceRecordType, SkillRecordType } from '../src/contracts.js';
import { exportRunArtifacts, RunReportData } from '../src/exporters.js';

describe('Exporters (Definição de Pronto - Arquivos Obrigatórios)', () => {
  const tmpOut = path.resolve(process.cwd(), 'out/test-run-' + Date.now());

  const mockSkills: SkillRecordType[] = [
    {
      id: 'mock-1',
      name: 'test-skill',
      description: 'Skill de teste para validação de artefatos de exportação.',
      source: {
        provider: 'github',
        repo: 'kreftamarcio/q1-agent-stack',
        path: 'skills/test/SKILL.md',
        rawUrl: 'https://raw.githubusercontent.com/kreftamarcio/q1-agent-stack/main/skills/test/SKILL.md',
        commitSha: '3ba9fc43e9ea8b8165f269874cd2e99f2b5f4cd8',
        fileLastCommitAt: '2026-09-11T20:00:00.000Z',
        stars: 50,
        curationHits: 1,
        rawBlob: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      },
      license: {
        spdx: 'MIT',
        verdict: 'allow',
        reason: 'Permissiva',
        attribution: 'Exige menção de copyright original.',
      },
      body: {
        lines: 50,
        tokensEst: 300,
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
        total: 88,
        breakdown: {
          adoption: 15,
          recency: 20,
          structuralQuality: 18,
          verifiability: 15,
          brainCompatibility: 10,
          originality: 10,
        },
      },
      evidence: [
        {
          url: 'https://raw.githubusercontent.com/kreftamarcio/q1-agent-stack/main/skills/test/SKILL.md',
          quote: 'Skill de teste para validação de artefatos de exportação.',
          readAt: '2026-09-11T20:00:00.000Z',
        },
      ],
      label: 'FATO',
      duplicateOf: null,
    },
  ];

  const mockCompliance: ComplianceRecordType[] = [
    {
      host: 'github.com',
      robotsStatus: 'allowed',
      crawlDelaySeconds: 1,
      tosApiPreference: 'api_available_preferred',
      licenseAllowed: true,
      verdict: 'ALLOWED',
      policyClause: 'GitHub ToS permite acesso via API.',
      evaluatedAt: new Date().toISOString(),
    },
  ];

  const mockReport: RunReportData = {
    runId: 'test-run-id',
    timestamp: new Date().toISOString(),
    totalDiscovered: 10,
    totalValidated: 1,
    totalRejected: 5,
    totalDeadLetter: 2,
    creditsSpent: 5,
    errorRatePercent: 20,
    canonicalSkillsCount: 1,
    declaredGaps: ['Nenhuma'],
  };

  const mockRejected = [
    {
      candidateId: 'rej-1',
      repo: 'some/repo',
      path: 'bad/SKILL.md',
      reason: 'license_blocked' as const,
      details: 'GPL-3.0 copyleft',
      timestamp: new Date().toISOString(),
    },
  ];

  const mockDeadletters = [
    {
      target: 'dead/repo',
      attempts: 3,
      lastError: 'HTTP 404',
      discardedHypotheses: ['Repo existe'],
      timestamp: new Date().toISOString(),
    },
  ];

  it('gera exatamente todos os arquivos obrigatórios da Definição de Pronto', () => {
    const { filesWritten } = exportRunArtifacts(
      tmpOut,
      mockSkills,
      mockRejected,
      mockDeadletters,
      mockCompliance,
      mockReport,
    );

    expect(filesWritten.length).toBe(8);

    const expected = [
      'skills.jsonl',
      'top100.md',
      'top_by_domain.md',
      'licenses.csv',
      'rejected.jsonl',
      'deadletter.jsonl',
      'compliance.csv',
      'RUN_REPORT.md',
    ];

    for (const f of expected) {
      const fullPath = path.join(tmpOut, f);
      expect(fs.existsSync(fullPath)).toBe(true);
      expect(fs.statSync(fullPath).size).toBeGreaterThan(0);
    }

    // Cleanup
    fs.rmSync(tmpOut, { recursive: true, force: true });
  });
});
