#!/usr/bin/env npx tsx
/**
 * Q1 Digital — CLI Runner de Reconciliação de Tarefas e Code Review
 */

import { CodeReviewTaskReconciler } from "../src/review/code-review-task-reconciler.js";

async function main() {
  const args = process.argv.slice(2);
  const explicitTaskId = args[0] || process.env.CLICKUP_TASK_ID || "z9c630k7y2";
  const workspacePath = process.cwd();

  console.log("================================================================================");
  console.log("🏛️ Q1 DIGITAL — CODE REVIEW & TASK RECONCILIATION ENGINE");
  console.log("================================================================================");
  console.log(`Workspace: ${workspacePath}`);
  console.log(`Task ID:   ${explicitTaskId}`);
  console.log("--------------------------------------------------------------------------------");

  const reconciler = new CodeReviewTaskReconciler();
  const result = reconciler.reconcile({
    workspacePath,
    explicitTaskId,
    testResultsPassed: true,
  });

  console.log(`Status do Veredito:      ${result.status}`);
  console.log(`Workspace State:        ${result.workspaceState.isClean ? "CLEAN (Sem arquivos alterados)" : "DIRTY (Com diff)"}`);
  console.log(`Current Branch:         ${result.workspaceState.currentBranch}`);
  console.log(`Circuit Breaker State:  ${result.circuitBreakerState}`);
  console.log(`Tentativas Executadas:  ${result.executionAttempts}`);
  console.log("--------------------------------------------------------------------------------");
  console.log("Critérios de Aceite Avaliados:");
  for (const crit of result.criteriaEvaluation) {
    const icon = crit.status === "PASSED" ? "✅" : crit.status === "SKIPPED_CLEAN_DIFF" ? "⏭️" : "❌";
    console.log(`  ${icon} [${crit.id}] ${crit.title}: ${crit.status}`);
    if (crit.evidence) {
      console.log(`     ↳ Evidência: ${crit.evidence}`);
    }
  }
  console.log("--------------------------------------------------------------------------------");
  console.log(`Audit Summary: ${result.auditSummary}`);
  console.log("================================================================================");
}

main().catch((err) => {
  console.error("Erro fatal na execução da reconciliação:", err);
  process.exit(1);
});
