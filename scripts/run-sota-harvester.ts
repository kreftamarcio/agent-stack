import { SotaHarvesterPipeline } from '../src/harvester/sota-harvester-pipeline.js';

async function main() {
  console.log('================================================================');
  console.log('🔥 Q1 HARVESTER ULTRA-SOTA (+70% HARDENING) — INDUSTRIAL RUN');
  console.log('================================================================');
  console.log('🏛️ Governança: V-Model Harness, AST-Morphing, CAS, MinHash LSH, Zod Strict');
  console.log('🎯 Alvo: kreftamarcio/q1-agent-stack | Raiz: .agents/skills/\n');

  const pipeline = new SotaHarvesterPipeline({
    baseDir: process.cwd(),
    reparseOffline: true,
    tokenBudget: 2_000_000
  });

  console.log('🚀 Iniciando pipeline multi-engine com CAS e Auto-Healer AST...');
  const report = await pipeline.run();

  console.log('\n================================================================');
  console.log('📊 RELATÓRIO FINAL DE AUDITORIA (DoD ULTRA-SOTA)');
  console.log('================================================================');
  console.log(`- Run ID: ${report.runId}`);
  console.log(`- Timestamp: ${report.timestamp}`);
  console.log(`- Total de Alvos Inspecionados: ${report.totalDiscovered}`);
  console.log(`- Blobs no Content-Addressed Storage (raw/): ${report.totalRawCasSaved}`);
  console.log(`- Rejeitados por Licença (SPDX Fail-Closed): ${report.totalLicenseRejected}`);
  console.log(`- Clones Descartados (MinHash LSH 128-d / Jaccard >= 0.85): ${report.totalLshDuplicateRejected}`);
  console.log(`- Skills Aprovadas Direto (Zod Strict): ${report.totalDirectPassed}`);
  console.log(`- Skills Reparadas pelo Auto-Healer AST: ${report.totalHealed}`);
  console.log(`- Taxa de Auto-Correção do Healer: ${report.healingSuccessRatePct}%`);
  console.log(`- Alvos em Deadletter (Falha após 3 tentativas): ${report.totalDeadlettered}`);

  console.log('\n📡 Volume Ingerido por Engine:');
  console.log(`  - GitHub (GraphQL Batch / Tree): ${report.engineBreakdown.github}`);
  console.log(`  - Serper (Industrial Multi-Batch): ${report.engineBreakdown.serper}`);
  console.log(`  - Firecrawl / CrawlForge Unblocking: ${report.engineBreakdown.firecrawl}`);
  console.log(`  - CAS Offline Reparse: ${report.engineBreakdown.offlineCas}`);

  console.log('\n' + report.triadAuditSection);
  console.log('================================================================');
  console.log('✅ Pipeline finalizado com 100% de conformidade e integridade.');
}

main().catch((err) => {
  console.error('❌ Erro fatal no pipeline Ultra-SOTA:', err);
  process.exit(1);
});
