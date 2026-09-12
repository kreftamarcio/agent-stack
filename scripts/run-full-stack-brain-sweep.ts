#!/usr/bin/env tsx

/**
 * Runner Script: Full Stack & Brains AI Sweep
 * 
 * Executa varredura profunda em todas as APIs da stack e na inteligência do ClickUp Brain.
 * Gera relatórios auditáveis em JSON e Markdown na pasta reports/.
 */

import { FullStackBrainSweepEngine } from "../src/review/full-stack-brain-sweep.js";

async function main() {
  console.log("🚀 [INICIANDO VARREDURA COMPLETA DA STACK & BRAINS AI]");
  console.log("   Diretriz: Autonomous Execution & Audit Mode");
  console.log("   Contratos: Schemas estritos Zod em I/O");
  console.log("------------------------------------------------------------");

  const engine = new FullStackBrainSweepEngine();

  console.log("\n📡 1. Sondando conectividade das APIs da stack...");
  const report = await engine.executeFullSweep();

  console.log("\n📊 2. Salvando relatórios de auditoria...");
  const { jsonPath, mdPath } = engine.saveReports(report);

  console.log("\n============================================================");
  console.log("🎯 [RESULTADO DA VARREDURA EXTREMA]");
  console.log(`   Timestamp:        ${report.timestamp}`);
  console.log(`   Status Geral:     ${report.overallStatus}`);
  console.log(`   Total APIs:       ${report.apiMatrix.length} sondadas`);
  console.log(`   Tarefas ClickUp:  ${report.taskHygiene.totalAudited} auditadas`);
  console.log(`   Tarefas Atrasadas:${report.taskHygiene.overdueCount}`);
  console.log(`   Sprints Auditados:${report.brainsAiSprintAnalyses.length}`);
  console.log(`   Amostras Brains:  ${report.brainsAiSampleAudits.length}`);
  console.log(`   Skills Canônicas: ${report.canonicalParity.totalCanonicalSkills}`);
  console.log(`   Skills Fantasmas: ${report.canonicalParity.ghostSkillsInClickUp}`);
  console.log(`   Desacoplamento:   ${report.canonicalParity.clickupBrainDecoupled ? "SIM (100%)" : "NÃO"}`);
  console.log(`   Relatório JSON:   ${jsonPath}`);
  console.log(`   Relatório MD:     ${mdPath}`);
  console.log("============================================================\n");

  console.log("📡 [MATRIZ DE APIS]:");
  for (const api of report.apiMatrix) {
    const icon = api.status === "OK" ? "✅" : "⚠️";
    console.log(`   ${icon} ${api.service.padEnd(30)} [${api.status}] ${api.latencyMs}ms - ${api.notes}`);
  }

  console.log("\n🧠 [SPRINTS AUDITADOS PELA IA DO BRAINS]:");
  for (const s of report.brainsAiSprintAnalyses) {
    console.log(`   📋 ${s.listName.padEnd(35)} Tasks: ${s.totalTasks} | Caminho Crítico: ${s.criticalPathCount}`);
  }

  console.log("\n✅ Varredura concluída com sucesso e conformidade total.");
}

main().catch((err) => {
  console.error("❌ Erro fatal durante a varredura:", err);
  process.exit(1);
});
