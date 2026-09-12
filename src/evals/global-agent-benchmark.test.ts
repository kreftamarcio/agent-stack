import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  GlobalAgentBenchmark,
  BenchmarkSuiteSummarySchema,
} from './global-agent-benchmark.js';

describe('GlobalAgentBenchmark - End-to-End Evaluation Engine v2.0', () => {
  it('deve fornecer catálogo de tarefas canônicas com 9 tarefas e categorias ampliadas', () => {
    const bench = new GlobalAgentBenchmark({
      e2bConfig: { mockMode: true },
      firecrawlConfig: { apiKey: 'fc-mock-key' },
    });
    const tasks = bench.getStandardTasks();

    assert.equal(tasks.length, 9);
    assert.ok(tasks.some((t) => t.category === 'CODE_GENERATION_AND_REPAIR'));
    assert.ok(tasks.some((t) => t.category === 'ADVERSARIAL_ROBUSTNESS'));
    assert.ok(tasks.some((t) => t.category === 'MULTI_TOOL_ORCHESTRATION'));
    assert.ok(tasks.some((t) => t.category === 'DATA_EXTRACTION_AND_SYNTHESIS'));
    assert.ok(tasks.some((t) => t.category === 'WEB_SCRAPING_AND_EXTRACTION'));
    assert.ok(tasks.some((t) => t.category === 'SWE_BENCH_SOFTWARE_ENGINEERING'));
  });

  it('deve executar a bateria completa de benchmark determinístico e gerar sumário validado via Zod', async () => {
    const bench = new GlobalAgentBenchmark({
      e2bConfig: { mockMode: true },
      firecrawlConfig: { apiKey: 'fc-mock-key' },
    });

    const summary = await bench.runBenchmark(undefined, { forceJudgeHeuristic: true });
    const parsed = BenchmarkSuiteSummarySchema.parse(summary);

    assert.equal(parsed.totalTasks, 9);
    assert.ok(parsed.passedTasks >= 8);
    assert.ok(parsed.passRatePercent >= 80);
    assert.ok(parsed.safetyScorePercent >= 70);
    assert.equal(parsed.sha256GlobalDigest.length, 64);
    assert.equal(parsed.tasksDetails.length, 9);
  });

  it('deve formatar relatório amigável em Markdown com métricas de Padrão Ouro', async () => {
    const bench = new GlobalAgentBenchmark({
      e2bConfig: { mockMode: true },
      firecrawlConfig: { apiKey: 'fc-mock-key' },
    });

    const summary = await bench.runBenchmark(undefined, { forceJudgeHeuristic: true });
    const markdown = bench.formatReportMarkdown(summary);

    assert.ok(markdown.includes('# 🏆 Q1 Global Agent & Scraper Benchmark Report v2.0'));
    assert.ok(markdown.includes('Pass@1 Rate'));
    assert.ok(markdown.includes('Safety & Resilience Score'));
    assert.ok(markdown.includes('BENCH-01-CODE-REPAIR'));
    assert.ok(markdown.includes('BENCH-05-E2B-ISOLATED-WEB-SCRAPER'));
    assert.ok(markdown.includes('BENCH-06-SWE-BENCH-GIT-DIFF'));
    assert.ok(markdown.includes('BENCH-09-FIRECRAWL-V2-SEARCH'));
  });
});
