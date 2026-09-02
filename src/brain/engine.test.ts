import { describe, it } from "node:test";
import assert from "node:assert";
import { Q1Brain } from "./engine.js";
import { Q1ClinicAdapter, Q1LawAdapter, Q1WhatsAppOSAdapter } from "./adapters.js";

describe("Q1 Brain Orchestrator — Central Neural Hub", () => {
  const brain = Q1Brain.getInstance();

  it("deve inicializar com os projetos satélites registrados", () => {
    const projects = brain.listRegisteredProjects();
    assert.strictEqual(projects.length >= 3, true);
    
    const clinic = brain.getProjectMetadata("q1clinic-core");
    assert.ok(clinic);
    assert.strictEqual(clinic?.name, "Q1 Clinic Core");
  });

  it("deve processar uma requisição da Q1 Clinic aplicando skills e gerando auditTraceHash", async () => {
    const request = Q1ClinicAdapter.createTriageRequest({
      patientId: "patient-12345",
      symptoms: ["febre", "dor de cabeça"],
      urgencyLevel: "high",
      preferredDoctorId: "doc-007",
    });

    const result = await brain.execute(request);

    assert.strictEqual(result.status, "success");
    assert.strictEqual(result.projectId, "q1clinic-core");
    assert.strictEqual(result.auditTraceHash.length, 64);
    assert.strictEqual(result.outputPayload._brainExecuted, true);
    assert.ok(result.executionTimeMs >= 0);
  });

  it("deve processar uma auditoria de documento da Q1 Law", async () => {
    const request = Q1LawAdapter.createReviewRequest({
      documentId: "doc-contract-99",
      contractType: "saas_sla",
      clauses: ["uptime de 99.9%", "multa de 10%"],
      jurisdiction: "Brasil - LGPD / Código Civil",
    });

    const result = await brain.execute(request);

    assert.strictEqual(result.status, "success");
    assert.strictEqual(result.projectId, "q1law-core");
    assert.ok(result.outputPayload._auditChainHash);
  });

  it("deve processar mensagem do Q1 WhatsApp OS", async () => {
    const request = Q1WhatsAppOSAdapter.createConversationRequest({
      sessionId: "sess-wa-551199999999",
      senderPhone: "+551199999999",
      rawMessage: "Gostaria de agendar uma consulta para amanhã",
      intentDetected: "appointment_booking",
    });

    const result = await brain.execute(request);

    assert.strictEqual(result.status, "success");
    assert.strictEqual(result.projectId, "q1-whatsapp-os");
  });

  it("deve aplicar a skill extracao-e-auditoria com os 5 gates estáticos do ClickUp Brain", async () => {
    const request = Q1ClinicAdapter.createTriageRequest({
      patientId: "patient-audit-99",
      symptoms: ["tosse"],
      urgencyLevel: "low",
    });

    const result = await brain.execute(request);

    assert.strictEqual(result.status, "success");
    assert.strictEqual(result.outputPayload._clickupBrainAudited, true);
    const gates = result.outputPayload._fiveStaticGates as Record<string, string>;
    assert.strictEqual(gates.gate1_scope, "PASS");
    assert.strictEqual(gates.gate2_deterministic_procedure, "PASS");
    assert.strictEqual(gates.gate3_collision_prevention, "PASS");
    assert.strictEqual(gates.gate4_evidence_discipline, "PASS");
    assert.strictEqual(gates.gate5_claims_integrity, "PASS");
  });

  it("deve autenticar e aplicar as 4 novas skills de elite (code review, segurança, evals, arquitetura)", async () => {
    const request = Q1LawAdapter.createReviewRequest({
      documentId: "doc-elite-spec-100",
      contractType: "saas_sla",
      clauses: ["zero trust security", "strict zod contracts", "sub-100ms latency"],
      jurisdiction: "Global - ISO/IEC/IEEE 24765",
    });

    const result = await brain.execute(request);

    assert.strictEqual(result.status, "success");
    // Autenticação dos 4 novos gates
    assert.strictEqual(result.outputPayload._strictCodeReviewed, true);
    assert.strictEqual(result.outputPayload._strideThreatModelEvaluated, true);
    assert.strictEqual(result.outputPayload._promptRAGEvalsPassed, true);
    assert.strictEqual(result.outputPayload._architectureInvariantsVerified, true);
  });
});
