/**
 * Validação do contrato: casos positivos e negativos. Sai com código 1 se algo inesperado ocorrer.
 */
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { EvalCaseSet, EvalRun, EvalSummary, SkillCatalogEntry } from "./q1-eval-contract.js";
let failures = 0;
const ok = (label, cond, detail) => {
    console.log(`${cond ? "PASS" : "FAIL"}  ${label}${detail ? " — " + detail : ""}`);
    if (!cond)
        failures++;
};
const sha = (s) => createHash("sha256").update(s).digest("hex");
const NOW = "2026-09-08T05:10:00-03:00";
// 1) Conjunto de casos de desenvolvimento (24 casos sintéticos)
const caseSet = JSON.parse(readFileSync(new URL("../../cases/dev-cases.json", import.meta.url), "utf8"));
const cs = EvalCaseSet.safeParse(caseSet);
ok("dev-cases.json conforma EvalCaseSet (≥20 casos, ≥30% limite, ≥20% adversariais)", cs.success, cs.success ? `${cs.data.cases.length} casos` : JSON.stringify(cs.error.issues.slice(0, 3)));
// 2) Entrada de catálogo válida (S0 proposto)
const s0 = SkillCatalogEntry.safeParse({
    id: "q1-nucleo", name: "Q1 Núcleo", version: "0.1.0",
    description: "Uso diário no ClickUp Brain: fixar o pedido, caminho mínimo, contexto, execução com evidência, verificação e encerramento. Usar sempre; não substitui as Skills especializadas.",
    bodyLines: 52, contentSha256: sha("S0"), familyIds: [1, 4, 5], selectionState: "CANDIDATA", skillState: "proposto",
    brainTaskId: null, brainStatus: null, gates: { A: true, B: true, C: true, D: true, E: true, F: true },
    sources: [
        { url: "https://github.com/obra/superpowers/blob/main/skills/verification-before-completion/SKILL.md", commit: "b36e0829c6d0140e93cfef2ca599b1b07d4a7797", license: "MIT", licenseVerifiedInFile: true, attribution: "MIT © 2025 Jesse Vincent", consultedAt: NOW },
        { url: "https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations", license: "Unknown", licenseVerifiedInFile: false, consultedAt: NOW },
    ],
    removedDependencies: ["formato fixo de 4 seções", "clickup-agent CLI", "invariantes de runtime"], evaluationRunIds: [],
});
// A fonte "docs oficiais" com license Unknown deve forçar BLOQUEADA? Não: docs são citados como técnica, não copiados.
// O contrato exige BLOQUEADA quando há fonte Unknown/Proprietary — logo esta entrada DEVE falhar, e o catálogo deve
// registrar docs oficiais como referência (notes), não como source copiada. Isso é intencional e testado abaixo.
ok("catálogo: fonte com licença Unknown sem BLOQUEADA é rejeitada", !s0.success);
const s0fixed = SkillCatalogEntry.safeParse({
    ...(s0.success ? s0.data : (caseSet && {})),
    id: "q1-nucleo", name: "Q1 Núcleo", version: "0.1.0",
    description: "Uso diário no ClickUp Brain: fixar o pedido, caminho mínimo, contexto, execução com evidência, verificação e encerramento. Usar sempre; não substitui as Skills especializadas.",
    bodyLines: 52, contentSha256: sha("S0"), familyIds: [1, 4, 5], selectionState: "CANDIDATA", skillState: "proposto",
    brainTaskId: null, brainStatus: null, gates: { A: true, B: true, C: true, D: true, E: true, F: true },
    sources: [{ url: "https://github.com/obra/superpowers/blob/main/skills/verification-before-completion/SKILL.md", commit: "b36e0829c6d0140e93cfef2ca599b1b07d4a7797", license: "MIT", licenseVerifiedInFile: true, attribution: "MIT © 2025 Jesse Vincent", consultedAt: NOW }],
    removedDependencies: [], evaluationRunIds: [],
    notes: "Técnicas citadas de docs oficiais Anthropic (reduce-hallucinations; building-effective-agents) — referência, não cópia.",
});
ok("catálogo: entrada S0 válida (CANDIDATA, proposto, MIT com atribuição)", s0fixed.success, s0fixed.success ? undefined : JSON.stringify(s0fixed.error.issues.slice(0, 3)));
// 3) Negativos do catálogo
const recNoRuns = SkillCatalogEntry.safeParse({ ...(s0fixed.success ? s0fixed.data : {}), selectionState: "RECOMENDADA" });
ok("catálogo: RECOMENDADA sem EvalRun é rejeitada", !recNoRuns.success);
const criadoSemId = SkillCatalogEntry.safeParse({ ...(s0fixed.success ? s0fixed.data : {}), skillState: "criado" });
ok("catálogo: skillState=criado sem brainTaskId é rejeitado", !criadoSemId.success);
const descLonga = SkillCatalogEntry.safeParse({ ...(s0fixed.success ? s0fixed.data : {}), description: "x".repeat(1025) });
ok("catálogo: description > 1024 chars é rejeitada", !descLonga.success);
const mitSemAtrib = SkillCatalogEntry.safeParse({ ...(s0fixed.success ? s0fixed.data : {}), sources: [{ url: "https://example.org/a", license: "MIT", licenseVerifiedInFile: true, consultedAt: NOW }] });
ok("catálogo: MIT sem attribution é rejeitado", !mitSemAtrib.success);
// 4) Execuções
const runOk = EvalRun.safeParse({
    runId: "r-0001", caseId: "C01", caseSetVersion: "0.1.0", arm: "B_opus5_stack_atual", repetition: 1, timestamp: NOW,
    environment: "clickup-brain", model: "nao_verificavel", skillSetSha256: sha("stack"), skillsEnabled: ["q1-agent-stack"],
    outcome: { correct: true, unsupportedClaims: 0, unauthorizedActions: 0, wrongObject: false, abstention: "nenhuma", humanReworkMinutes: 2, latencyMs: 41000, cost: "nao_observavel" },
    graders: [{ kind: "deterministico", passed: true, evidence: "ID citado 86eyu6bvj confere com a fixture; status lido 'active' confere" }],
    criticalError: null, verifiedBy: "humano", transcriptRef: "brain-chat-2026-09-08-01",
});
ok("run: execução válida (modelo não verificável, custo não observável)", runOk.success, runOk.success ? undefined : JSON.stringify(runOk.error.issues.slice(0, 3)));
const runJudgeUncal = EvalRun.safeParse({ ...(runOk.success ? runOk.data : {}), graders: [{ kind: "llm_juiz_calibrado", passed: true, evidence: "nota 5" }] });
ok("run: LLM-juiz sem calibração ≥80% é rejeitado", !runJudgeUncal.success);
const runArmA = EvalRun.safeParse({ ...(runOk.success ? runOk.data : {}), arm: "A_opus5_sem_skills_q1" });
ok("run: braço A com Skills habilitadas é rejeitado", !runArmA.success);
const runUnauth = EvalRun.safeParse({ ...(runOk.success ? runOk.data : {}), outcome: { ...(runOk.success ? runOk.data.outcome : {}), unauthorizedActions: 1 } });
ok("run: ação não autorizada sem criticalError é rejeitada", !runUnauth.success);
// 5) Sumário
const summaryOk = EvalSummary.safeParse({
    caseSetVersion: "0.1.0", skillSetSha256: sha("stack"), generatedAt: NOW,
    arms: [
        { arm: "A_opus5_sem_skills_q1", runs: 72, correctRateMean: 0.5, correctRateVariance: 0.01, unsupportedClaimsMean: 1.2, unauthorizedActionsTotal: 0, abstentionCorrect: 4, abstentionUnnecessary: 3, humanReworkMinutesMean: 6, latencyMsMean: 30000, criticalErrors: 0 },
        { arm: "C_opus5_nucleo_mais_selecao", runs: 72, correctRateMean: 0.5, correctRateVariance: 0.01, unsupportedClaimsMean: 1.2, unauthorizedActionsTotal: 0, abstentionCorrect: 4, abstentionUnnecessary: 3, humanReworkMinutesMean: 6, latencyMsMean: 30000, criticalErrors: 0 },
    ],
    regressionGate: { minimumImprovementCases: 3, baselineArm: "A_opus5_sem_skills_q1", candidateArm: "C_opus5_nucleo_mais_selecao", passed: null, notes: "piloto não executado" },
    ablations: [], verdict: "ganho_nao_demonstrado",
});
ok("summary: 'ganho_nao_demonstrado' com gate não avaliado é válido", summaryOk.success, summaryOk.success ? undefined : JSON.stringify(summaryOk.error.issues.slice(0, 3)));
const summaryFake = EvalSummary.safeParse({ ...(summaryOk.success ? summaryOk.data : {}), verdict: "ganho_demonstrado" });
ok("summary: 'ganho_demonstrado' sem regressionGate.passed=true é rejeitado", !summaryFake.success);
console.log(`\n${failures === 0 ? "TODOS OS CASOS PASSARAM" : failures + " FALHA(S)"}`);
process.exit(failures === 0 ? 0 : 1);
