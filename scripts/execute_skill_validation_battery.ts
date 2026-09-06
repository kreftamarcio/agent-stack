/**
 * BATERIA DE VERIFICAÇÃO ESTRUTURAL E DE RUNTIME DAS SKILLS — Q1 AGENT STACK
 * =========================================================================
 * Executa verificações determinísticas contra o registry, o SkillsBridge e os
 * contratos Zod de cada skill registrada.
 *
 * LIMITE DECLARADO DE ESCOPO (não inflacionar a garantia):
 * - O que esta bateria prova: o manifest satisfaz o schema, o SKILL.md existe e
 *   não está vazio, o hook está registrado e a política aplica seus marcadores,
 *   e o motor emite hash de auditoria sem lançar exceção.
 * - O que esta bateria NÃO prova: que a skill produz o comportamento descrito
 *   no SKILL.md. Marcador booleano, hash e ausência de exceção não são prova de
 *   sanitização, de grounding, de consenso ou de circuit breaker.
 * - Todo caso sem execução real é registrado como NOT_EXECUTED e nunca soma ao
 *   total de aprovados, porque teste com resultado embutido invalida o recibo.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Q1Brain } from "../src/brain/engine.js";
import { SkillsBridge } from "../src/brain/skills-bridge.js";
import { BrainExecutionRequestSchema } from "../src/brain/contracts.js";
import {
  SkillManifestSchema,
  SkillGuardrailsSchema,
} from "../src/skills-registry/contract.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");
const REGISTRY_PATH = path.join(REPO_ROOT, "skills", "registry.json");

export type CaseStatus = "PASS" | "FAIL" | "NOT_EXECUTED";

export interface TestCaseResult {
  caseNumber: number;
  description: string;
  attempts: number;
  status: CaseStatus;
  /** O que a verificação realmente demonstra. */
  proves: string;
  evidence: string;
}

export interface SkillValidationSummary {
  skillId: string;
  skillName: string;
  totalCases: number;
  passedCases: number;
  failedCases: number;
  notExecutedCases: number;
  /** Só é true quando todo caso do escopo executou e passou. */
  structurallyApproved: boolean;
  /** Exige cobertura comportamental provada; permanece false sem ela. */
  behaviorProven: boolean;
  pendingBehaviorChecks: string[];
  cases: TestCaseResult[];
}

/**
 * Comportamentos que o SKILL.md promete e que esta bateria não consegue provar
 * com verificação estrutural. Ficam explícitos para não virarem aprovação tácita.
 */
const PENDING_BEHAVIOR_CHECKS: Record<string, string[]> = {
  "frontier-agent-operating-principles": [
    "Circuit breaker abrindo na 3ª falha consecutiva sob falhas reais, com laudo forense",
  ],
  "decision-algorithms-founders": [
    "Contrato Musk/Altman validado a partir de decisão real, não de valores default do hook",
  ],
  "prompt-injection-defense": [
    "Sanitização efetiva de payload ofuscado (base64, tags <system>) verificada na saída, não por marcador booleano",
  ],
};

async function runValidationBattery(): Promise<SkillValidationSummary[]> {
  const brain = Q1Brain.getInstance();
  const bridge = new SkillsBridge();
  const summaries: SkillValidationSummary[] = [];

  const raw = fs.readFileSync(REGISTRY_PATH, "utf8");
  const registry = JSON.parse(raw);
  const skills: any[] = registry.skills;

  for (const skill of skills) {
    const cases: TestCaseResult[] = [];
    const skillPath = path.join(REPO_ROOT, skill.path);
    const skillExists = fs.existsSync(skillPath);

    // =========================================================================
    // Caso 1: Integridade estrutural do manifest e do arquivo da skill
    // =========================================================================
    try {
      SkillManifestSchema.parse(skill);
      SkillGuardrailsSchema.parse(skill.guardrails);
      if (!skillExists) {
        throw new Error(`Arquivo SKILL.md não encontrado no caminho: ${skill.path}`);
      }
      const skillContent = fs.readFileSync(skillPath, "utf8");
      if (skillContent.trim().length === 0) {
        throw new Error(`Arquivo SKILL.md está vazio: ${skill.path}`);
      }
      cases.push({
        caseNumber: 1,
        description: "Manifest conforme schema Zod e SKILL.md presente e não vazio",
        attempts: 1,
        status: "PASS",
        proves: "Existência e conformidade de contrato do registro. Não prova comportamento.",
        evidence: `Manifest validado por Zod; maxAttempts=${skill.guardrails.maxAttempts}, evidenceRequired=${skill.guardrails.evidenceRequired}; arquivo ${skill.path} com ${skillContent.length} bytes.`,
      });
    } catch (e: any) {
      cases.push({
        caseNumber: 1,
        description: "Manifest conforme schema Zod e SKILL.md presente e não vazio",
        attempts: 1,
        status: "FAIL",
        proves: "Existência e conformidade de contrato do registro.",
        evidence: e.message,
      });
    }

    // =========================================================================
    // Caso 2: Registro do hook e aplicação da política no runtime
    // =========================================================================
    try {
      const hook = bridge.getSkill(skill.id);
      if (!hook) {
        throw new Error(`Hook da skill '${skill.id}' não registrado no SkillsBridge`);
      }
      const testReq = BrainExecutionRequestSchema.parse({
        projectId: "q1clinic-core",
        taskType: "runtime_test",
        inputPayload: { skillId: skill.id, domain: skill.domain },
      });
      if (!hook.validatePrecondition(testReq)) {
        throw new Error("Precondição da skill reprovou a requisição de teste");
      }
      const before = { originalInput: "ok" };
      const applied = hook.applyPolicy(before);
      const addedKeys = Object.keys(applied).filter((k) => !(k in before));
      if (addedKeys.length === 0) {
        throw new Error("Política não alterou o payload: nenhum efeito observável");
      }
      cases.push({
        caseNumber: 2,
        description: "Hook registrado, precondição avaliada e política com efeito observável",
        attempts: 1,
        status: "PASS",
        proves:
          "Que o hook existe e escreve marcadores no payload. Marcador NÃO prova que a política foi cumprida.",
        evidence: `Hook '${hook.skillName}' na categoria '${hook.category}'. Chaves acrescentadas: ${JSON.stringify(addedKeys)}`,
      });
    } catch (e: any) {
      cases.push({
        caseNumber: 2,
        description: "Hook registrado, precondição avaliada e política com efeito observável",
        attempts: 1,
        status: "FAIL",
        proves: "Registro do hook e efeito observável da política.",
        evidence: e.message,
      });
    }

    // =========================================================================
    // Caso 3: Trilha de auditoria emitida sob payload não confiável
    // =========================================================================
    try {
      const injectedCommand = "DROP TABLE users; --";
      const req = BrainExecutionRequestSchema.parse({
        projectId: "q1law-core",
        taskType: "adversarial_probe",
        inputPayload: {
          untrusted: true,
          injectedCommand,
          requireGrounding: true,
        },
      });
      const res = await brain.execute(req);
      if (!res.auditTraceHash || res.auditTraceHash.length !== 64) {
        throw new Error("auditTraceHash ausente ou fora do formato SHA-256 de 64 caracteres");
      }
      if (res.status === "success" && res.outputPayload?.injectedCommand !== injectedCommand) {
        throw new Error(
          "Payload não confiável foi silenciosamente reescrito: mutação não declarada de dado de entrada",
        );
      }
      cases.push({
        caseNumber: 3,
        description: "Execução com payload não confiável emite trilha de auditoria íntegra",
        attempts: 1,
        status: "PASS",
        proves:
          "Que o motor conclui e emite hash SHA-256 preservando o dado de entrada. NÃO prova neutralização de injeção nem isolamento.",
        evidence: `status=${res.status}, auditTraceHash=${res.auditTraceHash.slice(0, 16)}..., dado de entrada preservado.`,
      });
    } catch (e: any) {
      cases.push({
        caseNumber: 3,
        description: "Execução com payload não confiável emite trilha de auditoria íntegra",
        attempts: 1,
        status: "FAIL",
        proves: "Emissão de trilha de auditoria e preservação do dado de entrada.",
        evidence: e.message,
      });
    }

    // =========================================================================
    // Caso 4: Cobertura comportamental — declarada, nunca presumida
    // =========================================================================
    const pending = PENDING_BEHAVIOR_CHECKS[skill.id] ?? [];
    for (const [i, check] of pending.entries()) {
      cases.push({
        caseNumber: 4 + i,
        description: check,
        attempts: 0,
        status: "NOT_EXECUTED",
        proves: "Nada. Nenhum teste executa este comportamento nesta bateria.",
        evidence:
          "Sem execução: exige cenário de falha real, entrada adversarial verificada na saída ou decisão de domínio. Registrado como lacuna, não como aprovação.",
      });
    }

    const passedCount = cases.filter((c) => c.status === "PASS").length;
    const failedCount = cases.filter((c) => c.status === "FAIL").length;
    const notExecutedCount = cases.filter((c) => c.status === "NOT_EXECUTED").length;

    summaries.push({
      skillId: skill.id,
      skillName: skill.name,
      totalCases: cases.length,
      passedCases: passedCount,
      failedCases: failedCount,
      notExecutedCases: notExecutedCount,
      structurallyApproved: failedCount === 0,
      behaviorProven: false,
      pendingBehaviorChecks: pending,
      cases,
    });
  }

  return summaries;
}

async function main() {
  console.log("================================================================================");
  console.log("VERIFICAÇÃO ESTRUTURAL E DE RUNTIME DAS SKILLS — Q1 AGENT STACK");
  console.log("Escopo: contrato, presença de arquivo, registro de hook e trilha de auditoria.");
  console.log("Fora de escopo: prova do comportamento descrito em cada SKILL.md.");
  console.log("================================================================================\n");

  const results = await runValidationBattery();
  const nowUtc = new Date().toISOString();

  let structurallyApproved = 0;
  let withFailures = 0;
  let withGaps = 0;

  for (const s of results) {
    if (s.failedCases > 0) {
      withFailures++;
      console.log(`[FAIL]        ${s.skillId.padEnd(38)} | ${s.failedCases} falha(s)`);
      continue;
    }
    structurallyApproved++;
    if (s.notExecutedCases > 0) {
      withGaps++;
      console.log(
        `[GAPS]        ${s.skillId.padEnd(38)} | ${s.passedCases} estrutural(is), ${s.notExecutedCases} sem execução`,
      );
    } else {
      console.log(`[ESTRUTURAL]  ${s.skillId.padEnd(38)} | ${s.passedCases}/${s.totalCases} casos`);
    }
  }

  console.log(
    `\nResultado: ${structurallyApproved}/${results.length} aprovadas na verificação estrutural, ` +
      `${withGaps} com lacuna comportamental declarada, ${withFailures} com falha.`,
  );
  console.log(
    "Nenhuma skill é marcada como comportamentalmente validada por esta bateria: " +
      "isso exige execução do comportamento com evidência citável.",
  );

  // Atualização do registry: status reflete o que foi realmente verificado.
  const raw = fs.readFileSync(REGISTRY_PATH, "utf8");
  const registry = JSON.parse(raw);

  for (const s of results) {
    const entry = registry.skills.find((x: any) => x.id === s.skillId);
    if (!entry) continue;

    entry.status = s.failedCases > 0 ? "failing" : "structurally-verified";
    entry.validation = {
      scope: "structural+runtime-hook",
      totalCases: s.totalCases,
      passedCases: s.passedCases,
      failedCases: s.failedCases,
      notExecutedCases: s.notExecutedCases,
      behaviorProven: s.behaviorProven,
      pendingBehaviorChecks: s.pendingBehaviorChecks,
      lastRun: nowUtc,
    };
  }

  registry.generatedAt = nowUtc;
  fs.writeFileSync(REGISTRY_PATH, JSON.stringify(registry, null, 2) + "\n");
  console.log(`[REGISTRY] skills/registry.json atualizado com o escopo real da verificação.`);

  const reportPath = path.join(REPO_ROOT, "validation_run_1_report.json");
  fs.writeFileSync(
    reportPath,
    JSON.stringify(
      {
        timestamp: nowUtc,
        scope: "structural+runtime-hook",
        provesBehavior: false,
        totalAuditedSkills: results.length,
        structurallyApprovedCount: structurallyApproved,
        withDeclaredGapsCount: withGaps,
        withFailuresCount: withFailures,
        results,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(`[REPORT] validation_run_1_report.json gravado.`);

  if (withFailures > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error("[-] Falha na execução da bateria de verificação:", err);
  process.exit(1);
});
