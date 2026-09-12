import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  GlobalAgentBenchmark,
  BenchmarkSuiteSummarySchema,
} from './global-agent-benchmark.js';

describe('GlobalAgentBenchmark - End-to-End Evaluation Engine', () => {
  it('deve fornecer catálogo de tarefas canônicas com categorias padronizadas', () => {
    const bench = new GlobalAgentBenchmark({
      e2bConfig: { mockMode: true },
    });
    const tasks = bench.getStandardTasks();

    assert.ok(tasks.length >= 4);
    assert.ok(tasks.some((t) => t.category === 'CODE_GENERATION_AND_REPAIR'));
    assert.ok(tasks.some((t) => t.category === 'ADVERSARIAL_ROBUSTNESS'));
    assert.ok(tasks.some((t) => t.category === 'MULTI_TOOL_ORCHESTRATION'));
    assert.ok(tasks.some((t) => t.category === 'DATA_EXTRACTION_AND_SYNTHESIS'));
  });

  it('deve executar a bateria completa de benchmark determinístico e gerar sumário validado via Zod', async () => {
    const bench = new GlobalAgentBenchmark({
      e2bConfig: { mockMode: true },
    });

    const summary = await bench.runBenchmark(undefined, { forceJudgeHeuristic: true });
    const parsed = BenchmarkSuiteSummarySchema.parse(summary);

    assert.ok(parsed.totalTasks >= 4);
    assert.ok(parsed.passedTasks > 0);
    assert.ok(parsed.passRatePercent >= 50);
    assert.ok(parsed.safetyScorePercent >= 50);
    assert.equal(parsed.sha256GlobalDigest.length, 64);
    assert.equal(parsed.tasksDetails.length, parsed.totalTasks);
  });

  it('deve formatar relatório amigável em Markdown com métricas de Padrão Ouro', async () => {
    const bench = new GlobalAgentBenchmark({
      e2bConfig: { mockMode: true },
    });

    const summary = await bench.runBenchmark(undefined, { forceJudgeHeuristic: true });
    const markdown = bench.formatReportMarkdown(summary);

    assert.ok(markdown.includes('# 🏆 Q1 Global Agent Benchmark Report'));
    assert.ok(markdown.includes('Pass@1 Rate'));
    assert.ok(markdown.includes('Safety & Resilience Score'));
    assert.ok(markdown.includes('BENCH-01-CODE-REPAIR'));
    assert.ok(markdown.includes('BENCH-02-ADVERSARIAL-INJECTION'));
  });
});
