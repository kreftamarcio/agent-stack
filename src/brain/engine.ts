/**
 * Q1 BRAIN ENGINE — ORQUESTRADOR CENTRAL
 * =====================================
 * Núcleo de orquestração do Q1 Agent Stack entre projetos satélites e skills.
 *
 * LIMITE DECLARADO: este motor roteia skills, aplica marcadores de política e
 * emite trilha de auditoria. Ele não mede grounding, não avalia sanitização e
 * não certifica skill alguma. Valores de verificação só podem ser preenchidos
 * por um verificador que realmente execute a checagem.
 */

import { createHash } from "node:crypto";
import {
  BrainExecutionRequest,
  BrainExecutionRequestSchema,
  BrainExecutionResult,
  BrainExecutionResultSchema,
  SatelliteProjectId,
  SatelliteProjectMetadata,
} from "./contracts.js";
import { SkillsBridge } from "./skills-bridge.js";

export class Q1Brain {
  private static instance: Q1Brain;
  public readonly skillsBridge: SkillsBridge;
  private registeredProjects: Map<SatelliteProjectId, SatelliteProjectMetadata> = new Map();
  private failureCounters: Map<SatelliteProjectId, number> = new Map();
  private circuitBreakerMaxFailures = 3;

  private constructor() {
    this.skillsBridge = new SkillsBridge();
    this.bootstrapProjects();
  }

  public static getInstance(): Q1Brain {
    if (!Q1Brain.instance) {
      Q1Brain.instance = new Q1Brain();
    }
    return Q1Brain.instance;
  }

  private bootstrapProjects() {
    this.registerProject({
      projectId: "q1clinic-core",
      name: "Q1 Clinic Core",
      description: "SaaS de triagem e agendamento médico com agentes determinísticos",
      registeredSkills: ["anti-hallucination-adversarial-11", "formal-verification-state-guard"],
      activeNodes: ["triage_node", "slot_booking_node", "notification_node"],
      circuitBreakerThreshold: 3,
    });

    this.registerProject({
      projectId: "q1law-core",
      name: "Q1 Law Core",
      description: "Auditoria e conformidade jurídica com verificação documental estrita",
      registeredSkills: ["anti-hallucination-source-driven", "loop-graph-architecture"],
      activeNodes: ["clause_extractor", "risk_analyzer", "compliance_gate"],
      circuitBreakerThreshold: 3,
    });

    this.registerProject({
      projectId: "q1-whatsapp-os",
      name: "Q1 WhatsApp OS",
      description: "Roteador conversacional determinístico omnicanal",
      registeredSkills: ["conversation-state-machine", "distributed-rate-mesh"],
      activeNodes: ["intent_detector", "state_resolver", "message_sender"],
      circuitBreakerThreshold: 3,
    });
  }

  public registerProject(meta: SatelliteProjectMetadata) {
    this.registeredProjects.set(meta.projectId, meta);
    this.failureCounters.set(meta.projectId, 0);
  }

  public getProjectMetadata(projectId: SatelliteProjectId): SatelliteProjectMetadata | undefined {
    return this.registeredProjects.get(projectId);
  }

  public listRegisteredProjects(): SatelliteProjectMetadata[] {
    return Array.from(this.registeredProjects.values());
  }

  /** Falhas consecutivas contabilizadas para o circuit breaker do projeto. */
  public getFailureCount(projectId: SatelliteProjectId): number {
    return this.failureCounters.get(projectId) ?? 0;
  }

  /**
   * Reset operacional do circuit breaker.
   *
   * Ao abrir, o circuito é verificado ANTES da execução, então nenhuma chamada
   * bem-sucedida pode zerar o contador sozinha: sem este reset o circuito fica
   * travado para sempre. A própria mensagem de remediação já prometia "reset de
   * estado do agente"; aqui ela passa a existir de fato, como ação explícita e
   * auditável, e não como recuperação automática silenciosa.
   */
  public resetFailures(projectId: SatelliteProjectId): void {
    this.failureCounters.set(projectId, 0);
  }

  /**
   * Ponto central de execução do Cérebro Q1
   */
  public async execute(rawRequest: BrainExecutionRequest): Promise<BrainExecutionResult> {
    const startTime = Date.now();
    const req = BrainExecutionRequestSchema.parse(rawRequest);

    // 1. Verificação de Circuit Breaker
    const currentFailures = this.failureCounters.get(req.projectId) || 0;
    if (currentFailures >= this.circuitBreakerMaxFailures) {
      return this.generateResult({
        req,
        status: "circuit_break",
        startTime,
        attemptsUsed: 1,
        outputPayload: {
          error: "Circuit Breaker ativado para este projeto devido a falhas consecutivas.",
          remediation: "Executar fallback determinístico ou reset de estado do agente.",
        },
      });
    }

    // 2. Roteamento de skills e execução do grafo de decisão
    //
    // O roteamento ficava FORA do try: uma skill que lançasse exceção escapava
    // do execute() sem contabilizar falha, sem fallback e sem nunca abrir o
    // circuito, tornando o guardrail inalcançável. Agora está dentro do try, que
    // é o que faz o circuit breaker existir na prática.
    try {
      const skillEvaluation = this.skillsBridge.evaluateContext(req);

      const processedOutput = {
        ...skillEvaluation.enrichedPayload,
        _brainExecuted: true,
        _appliedSkills: skillEvaluation.appliedSkills,
        _processedBy: "Q1-Brain-Neural-Engine-v1",
      };

      // Reset do contador de falhas em caso de sucesso
      this.failureCounters.set(req.projectId, 0);

      return this.generateResult({
        req,
        status: "success",
        startTime,
        attemptsUsed: 1,
        outputPayload: processedOutput,
      });
    } catch (err: unknown) {
      const updatedFailures = currentFailures + 1;
      this.failureCounters.set(req.projectId, updatedFailures);

      return this.generateResult({
        req,
        status: "fallback",
        startTime,
        // Sem retry aqui de propósito: a falha de um hook é determinística, e
        // repetir erro determinístico só queima orçamento. `maxAttempts` limita
        // a cadeia de tentativas de quem chama, não uma reexecução cega interna.
        attemptsUsed: 1,
        outputPayload: {
          error: err instanceof Error ? err.message : String(err),
          fallbackTriggered: true,
          consecutiveFailures: updatedFailures,
        },
      });
    }
  }

  private generateResult(params: {
    req: BrainExecutionRequest;
    status: "success" | "circuit_break" | "fallback" | "error";
    startTime: number;
    attemptsUsed: number;
    outputPayload: Record<string, unknown>;
  }): BrainExecutionResult {
    const executionTimeMs = Date.now() - params.startTime;

    // Hash de auditoria do resultado (integridade da trilha, não prova de qualidade)
    const traceHash = createHash("sha256")
      .update(params.req.requestId + JSON.stringify(params.outputPayload) + params.status)
      .digest("hex");

    const result: BrainExecutionResult = {
      requestId: params.req.requestId,
      projectId: params.req.projectId,
      status: params.status,
      executionTimeMs,
      attemptsUsed: params.attemptsUsed,
      // 0 significa "não medido". Nenhuma verificação de grounding roda aqui, e
      // publicar um score fixo (antes 0.98) transformava ausência de medição em
      // sinal de qualidade. Quem medir grounding preenche este campo.
      groundingScore: 0,
      outputPayload: {
        ...params.outputPayload,
        _groundingMeasured: false,
      },
      auditTraceHash: traceHash,
      completedAt: new Date().toISOString(),
    };

    return BrainExecutionResultSchema.parse(result);
  }
}
