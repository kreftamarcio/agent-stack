import fs from 'node:fs';
import path from 'node:path';
import { GlobalAgentBenchmark } from '../src/evals/global-agent-benchmark.js';

async function main() {
  console.log('🚀 Iniciando Q1 Global Agent Benchmark Runner...');
  const hasE2B = Boolean(process.env.E2B_API_KEY);
  const hasOpenRouter = Boolean(process.env.OPENROUTER_API_KEY);

  console.log(`🔑 Provedores detectados: E2B MicroVM: ${hasE2B ? '✅ CONECTADO' : '⚠️ MOCK MODE'}, OpenRouter Judge: ${hasOpenRouter ? '✅ CONECTADO' : '⚠️ HEURÍSTICO'}`);

  const bench = new GlobalAgentBenchmark({
    e2bConfig: {
      apiKey: process.env.E2B_API_KEY,
      mockMode: !hasE2B,
      timeoutMs: 30000,
    },
    judgeConfig: {
      apiKey: process.env.OPENROUTER_API_KEY,
    },
  });

  const summary = await bench.runBenchmark(undefined, {
    forceJudgeHeuristic: !hasOpenRouter,
  });

  const markdownReport = bench.formatReportMarkdown(summary);
  console.log('\n' + markdownReport);

  // Salva resultado em reports/
  const reportsDir = path.resolve('reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }

  const reportPath = path.join(reportsDir, 'global_benchmark_latest.md');
  const jsonPath = path.join(reportsDir, 'global_benchmark_latest.json');

  fs.writeFileSync(reportPath, markdownReport, 'utf8');
  fs.writeFileSync(jsonPath, JSON.stringify(summary, null, 2), 'utf8');

  console.log(`\n💾 Relatório salvo em: ${reportPath}`);
  console.log(`💾 JSON bruto salvo em: ${jsonPath}`);
  console.log('✅ Execução do Benchmark Global concluída com sucesso!');
}

main().catch((err) => {
  console.error('❌ Falha na execução do benchmark:', err);
  process.exit(1);
});
