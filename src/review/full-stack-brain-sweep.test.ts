import { describe, it } from "node:test";
import assert from "node:assert";
import {
  FullStackBrainSweepEngine,
  ApiProbeResultSchema,
  TaskHygieneMetricsSchema,
  SprintAnalysisSchema,
  BrainTaskAnalysisSchema,
  FullStackSweepReportSchema,
} from "./full-stack-brain-sweep.js";

describe("🔬 Full Stack & Brains AI Sweep Engine — Contratos e Validação", () => {
  const engine = new FullStackBrainSweepEngine();

  it("deve validar o schema estrito de ApiProbeResultSchema", () => {
    const sample = {
      service: "Mock Service",
      endpoint: "GET /mock",
      status: "OK" as const,
      httpStatus: 200,
      latencyMs: 15,
      authenticatedAs: "Test User",
      notes: "Serviço operacional",
    };
    const parsed = ApiProbeResultSchema.safeParse(sample);
    assert.strictEqual(parsed.success, true);
  });

  it("deve validar o schema estrito de TaskHygieneMetricsSchema", () => {
    const sample = {
      totalAudited: 10,
      withAssignee: 8,
      withoutAssignee: 2,
      withDueDate: 6,
      withoutDueDate: 4,
      overdueCount: 1,
      emptyDescriptionCount: 3,
      byStatus: { "to do": 5, "complete": 5 },
      byPriority: { "high": 2, "normal": 8 },
    };
    const parsed = TaskHygieneMetricsSchema.safeParse(sample);
    assert.strictEqual(parsed.success, true);
  });

  it("deve validar o schema estrito de SprintAnalysisSchema", () => {
    const sample = {
      listId: "12345",
      listName: "Sprint Teste",
      totalTasks: 5,
      criticalPathCount: 2,
      criticalPath: ["[URGENT] Deploy", "[HIGH] Fix bug"],
      blockersAndRisks: ["2 itens no caminho crítico."],
      executiveBrief: "Sprint com 5 tarefas.",
    };
    const parsed = SprintAnalysisSchema.safeParse(sample);
    assert.strictEqual(parsed.success, true);
  });

  it("deve analisar tarefas e calcular complexidade e riscos determinísticos com o Brains", () => {
    const sampleTask = {
      id: "tsk-001",
      name: "Implementação de Gateway MCP",
      priority: { priority: "urgent" },
      due_date: null,
      assignees: [],
      description: "Descrição detalhada de teste para o gateway MCP com requisitos estritos.",
    };

    const analysis = engine.analyzeTaskWithBrain(sampleTask);
    const parsed = BrainTaskAnalysisSchema.safeParse(analysis);

    assert.strictEqual(parsed.success, true);
    assert.strictEqual(analysis.taskId, "tsk-001");
    assert.strictEqual(analysis.complexityScore >= 4, true);
    assert.strictEqual(analysis.identifiedRisks.length >= 2, true); // Sem prazo e sem assignee
    assert.strictEqual(analysis.acceptanceCriteria.length >= 3, true);
  });

  it("deve gerar Markdown estruturado com tabelas a partir de um relatório válido", () => {
    const mockReport = {
      timestamp: new Date().toISOString(),
      overallStatus: "PERFECT" as const,
      summary: "Relatório de teste",
      apiMatrix: [
        {
          service: "Test API",
          endpoint: "GET /test",
          status: "OK" as const,
          httpStatus: 200,
          latencyMs: 10,
          authenticatedAs: "Tester",
          notes: "OK",
        },
      ],
      clickupWorkspace: {
        teamId: "123",
        teamName: "Test Team",
        activeSpaces: ["Space A"],
        activeFolders: ["Folder B"],
        activeLists: ["List C (1)"],
        totalActiveTasks: 1,
      },
      taskHygiene: {
        totalAudited: 1,
        withAssignee: 1,
        withoutAssignee: 0,
        withDueDate: 1,
        withoutDueDate: 0,
        overdueCount: 0,
        emptyDescriptionCount: 0,
        byStatus: { complete: 1 },
        byPriority: { normal: 1 },
      },
      brainsAiSprintAnalyses: [
        {
          listId: "1",
          listName: "List C",
          totalTasks: 1,
          criticalPathCount: 0,
          criticalPath: [],
          blockersAndRisks: [],
          executiveBrief: "Sprint com 1 tarefa.",
        },
      ],
      brainsAiSampleAudits: [],
      brainsAiCrossReferences: [],
      canonicalParity: {
        skillsSourceOfTruth: "sheenabrantleybfl8f-png/ski",
        totalCanonicalSkills: 9205,
        ghostSkillsInClickUp: 0,
        clickupBrainDecoupled: true,
      },
    };

    assert.strictEqual(FullStackSweepReportSchema.safeParse(mockReport).success, true);
    const md = engine.generateMarkdown(mockReport);
    assert.strictEqual(typeof md, "string");
    assert.strictEqual(md.includes("Relatório de Varredura Completa"), true);
    assert.strictEqual(md.includes("Test API"), true);
    assert.strictEqual(md.includes("9205"), true);
  });
});
