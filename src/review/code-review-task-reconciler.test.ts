/**
 * Q1 Digital — Code Review Task Reconciler Test Suite
 * Testes unitários e de integração com Node Test Runner (`node:test`)
 * Validação de contratos Zod, regexes blindados, topologia de grafo e circuit breaker.
 */

import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { describe, it } from "node:test";
import {
  CLICKUP_TASK_ID_REGEX,
  ClickUpTaskIdSchema,
  CodeReviewTaskReconciler,
  ReconciliationInputSchema,
  TaskReconcilerCircuitBreaker,
} from "./code-review-task-reconciler.js";

describe("CodeReviewTaskReconciler — Contratos Estritos Zod", () => {
  it("deve aceitar IDs canônicos do ClickUp em múltiplos formatos", () => {
    const validIds = [
      "z9c630k7y2",
      "CU-12345",
      "CU-abc_123",
      "CU-z9c630k7y2",
      "86abc1234",
    ];
    for (const id of validIds) {
      assert.equal(ClickUpTaskIdSchema.safeParse(id).success, true);
    }
  });

  it("deve rejeitar IDs malformados ou com caracteres inválidos (fail-closed)", () => {
    const invalidIds = [
      "",
      "ab",
      "CU-",
      "invalid id with spaces",
      "CU-???invalid",
      "a".repeat(35),
    ];
    for (const id of invalidIds) {
      assert.equal(ClickUpTaskIdSchema.safeParse(id).success, false);
    }
  });

  it("deve validar payload de entrada com preenchimento correto de defaults", () => {
    const parsed = ReconciliationInputSchema.parse({
      workspacePath: process.cwd(),
    });
    assert.equal(parsed.maxAttempts, 3);
    assert.equal(parsed.timeoutMs, 5000);
    assert.equal(parsed.testResultsPassed, true);
  });
});

describe("CodeReviewTaskReconciler — Regex Sanitizado e Extração de IDs", () => {
  it("deve compilar e executar o regex canônico sem erro de range ou colchetes", () => {
    assert.doesNotThrow(() => {
      new RegExp(CLICKUP_TASK_ID_REGEX);
    });
  });

  it("deve extrair IDs de branch, commit messages e descrições de PR", () => {
    const reconciler = new CodeReviewTaskReconciler();
    const sources = [
      "feat/CU-10293-sota-harvester",
      "fix: reconcile task z9c630k7y2 with knowledge base",
      "Resolve issue [z9c630k7y2] and implement CU-45678",
    ];
    const ids = reconciler.extractTaskIds(sources);
    assert.ok(ids.includes("CU-10293"));
    assert.ok(ids.includes("z9c630k7y2"));
    assert.ok(ids.includes("CU-45678"));
  });
});

describe("CodeReviewTaskReconciler — Detecção Resiliente de Workspace Limpo", () => {
  it("deve detectar workspace limpo sem gerar falsos timeouts ou erros de revisão", () => {
    const reconciler = new CodeReviewTaskReconciler();
    // Simula workspace mock limpo sem diff
    const mockState = {
      isClean: true,
      hasDiff: false,
      diffBytes: 0,
      filesChanged: [],
      currentBranch: "main",
      headCommit: "abcdef123456",
    };
    reconciler.inspectWorkspaceState = () => mockState;

    const result = reconciler.reconcile({
      workspacePath: process.cwd(),
      explicitTaskId: "z9c630k7y2",
    });

    assert.equal(result.status, "CLEAN_NO_DIFF_NO_REVIEW");
    assert.equal(result.taskId, "z9c630k7y2");
    assert.equal(result.workspaceState.isClean, true);
    assert.ok(result.criteriaEvaluation.every((c) => c.status === "SKIPPED_CLEAN_DIFF"));
  });
});

describe("CodeReviewTaskReconciler — Reconciliação com Diff e Testes", () => {
  it("deve aprovar todos os critérios quando houver diff e os testes passarem", () => {
    const reconciler = new CodeReviewTaskReconciler();
    reconciler.inspectWorkspaceState = () => ({
      isClean: false,
      hasDiff: true,
      diffBytes: 1540,
      filesChanged: ["src/review/code-review-task-reconciler.ts"],
      currentBranch: "feat/CU-1234-reconcile",
      headCommit: "abcdef123456",
    });

    const result = reconciler.reconcile({
      workspacePath: process.cwd(),
      explicitTaskId: "z9c630k7y2",
      testResultsPassed: true,
    });

    assert.equal(result.status, "VERIFIED_PASSED");
    assert.ok(result.criteriaEvaluation.every((c) => c.status === "PASSED"));
    assert.ok(result.auditSummary.includes("Reconciliação bem-sucedida"));
  });

  it("deve reprovar critérios quando os testes automatizados falharem", () => {
    const reconciler = new CodeReviewTaskReconciler();
    reconciler.inspectWorkspaceState = () => ({
      isClean: false,
      hasDiff: true,
      diffBytes: 500,
      filesChanged: ["file.ts"],
      currentBranch: "main",
      headCommit: "123456",
    });

    const result = reconciler.reconcile({
      workspacePath: process.cwd(),
      explicitTaskId: "z9c630k7y2",
      testResultsPassed: false,
    });

    assert.equal(result.status, "CRITERIA_UNMET");
    assert.ok(result.criteriaEvaluation.some((c) => c.status === "FAILED"));
  });
});

describe("CodeReviewTaskReconciler — Circuit Breaker & Resiliência", () => {
  it("deve abrir o circuito após 3 falhas consecutivas e acionar fallback gracioso", () => {
    const cb = new TaskReconcilerCircuitBreaker(3, 5000);
    assert.equal(cb.getState(), "CLOSED");
    assert.equal(cb.canExecute(), true);

    cb.recordFailure();
    cb.recordFailure();
    assert.equal(cb.getState(), "CLOSED");

    cb.recordFailure();
    assert.equal(cb.getState(), "OPEN");
    assert.equal(cb.canExecute(), false);

    const reconciler = new CodeReviewTaskReconciler(cb);
    const result = reconciler.reconcile({
      workspacePath: process.cwd(),
      explicitTaskId: "z9c630k7y2",
    });

    assert.equal(result.status, "CIRCUIT_BREAKER_FALLBACK");
    assert.equal(result.circuitBreakerState, "OPEN");
  });
});

describe("CodeReviewTaskReconciler — Integração com Base de Conhecimento", () => {
  it("deve carregar os critérios de aceite do index.md canônico", () => {
    const reconciler = new CodeReviewTaskReconciler();
    const task = reconciler.fetchTaskDetails("z9c630k7y2", process.cwd());

    assert.equal(task.id, "z9c630k7y2");
    assert.ok(task.criteria.length >= 3);
    assert.ok(task.criteria.some((c) => c.title.includes("Contratos Estritos")));
  });

  it("deve executar o script bash review-context-extractor.sh com exit code 0", () => {
    const output = execSync("./scripts/review-context-extractor.sh", {
      encoding: "utf-8",
      cwd: process.cwd(),
      maxBuffer: 10 * 1024 * 1024,
    });

    assert.ok(output.includes("Q1 Review Extractor"));
    assert.ok(output.includes("z9c630k7y2"));
  });
});
