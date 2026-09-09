/**
 * Q1 BRAIN — SKILLS & KNOWLEDGE BRIDGE (ROTEAMENTO SOB DEMANDA)
 * ============================================================
 * Roteia por intenção e ativa em runtime as skills registradas do Q1 Agent Stack.
 *
 * REGRA DE MARCADOR (por que os nomes mudaram):
 * Um hook aqui declara que a política é EXIGIDA para aquela execução. Ele não
 * executa a verificação. Marcadores como `_groundingVerified: true` ou
 * `_crossModelConsensus: "UNANIMOUS_PASS"` viravam prova falsa: qualquer leitor,
 * humano ou agente, concluía que a checagem havia acontecido. Agora cada política
 * expõe o par `*Required` (exigida) e `*Status` (`not_evaluated` até que um
 * verificador real rode e sobrescreva o valor). Assim o payload nunca afirma
 * mais do que o runtime fez.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..", "..");
const REGISTRY_PATH = path.join(REPO_ROOT, "skills", "registry.json");
/** Estado de uma política roteada, antes de qualquer verificação real. */
export const NOT_EVALUATED = "not_evaluated";
export class SkillsBridge {
    registeredSkills = new Map();
    constructor() {
        this.bootstrapSkills();
    }
    bootstrapSkills() {
        // 1. Loop & Graph Architecture
        this.register({
            skillName: "loop-graph-architecture",
            category: "graph",
            validatePrecondition: (req) => req.maxAttempts <= 3,
            applyPolicy: (p) => ({ ...p, _loopGatingRequired: true, _loopGatingStatus: NOT_EVALUATED }),
        });
        // 2. Anti-Hallucination Grounding
        this.register({
            skillName: "anti-hallucination-adversarial-11",
            category: "rag",
            validatePrecondition: (req) => req.requireGrounding === true,
            applyPolicy: (p) => ({ ...p, _groundingRequired: true, _groundingStatus: NOT_EVALUATED }),
        });
        // 3. Multi-Agent Swarm Orchestrator
        this.register({
            skillName: "multi-agent-swarm-orchestrator",
            category: "swarm",
            validatePrecondition: () => true,
            applyPolicy: (p) => ({ ...p, _swarmConsensusRequired: true, _swarmConsensusStatus: NOT_EVALUATED }),
        });
        // 4. MLOps Feature Pipeline Guard
        this.register({
            skillName: "mlops-feature-pipeline-guard",
            category: "mlops",
            validatePrecondition: () => true,
            applyPolicy: (p) => ({
                ...p,
                _pointInTimeCorrectnessRequired: true,
                _pointInTimeCorrectnessStatus: NOT_EVALUATED,
            }),
        });
        // 5. Agent Supply Chain Security — hash calculado de fato sobre o payload
        this.register({
            skillName: "agent-supply-chain-security",
            category: "security",
            validatePrecondition: () => true,
            applyPolicy: (p) => {
                const auditHash = createHash("sha256").update(JSON.stringify(p)).digest("hex");
                return {
                    ...p,
                    _auditChainHash: auditHash,
                    _supplyChainAuditRequired: true,
                    _supplyChainAuditStatus: NOT_EVALUATED,
                };
            },
        });
        // 6. InstaAntigravity Native Engine
        this.register({
            skillName: "instaantigravity-automation-engine",
            category: "plugin",
            validatePrecondition: () => true,
            applyPolicy: (p) => ({
                ...p,
                _metaGraphComplianceRequired: true,
                _metaGraphComplianceStatus: NOT_EVALUATED,
            }),
        });
        // 7. Extração e Auditoria — os cinco gates precisam ser avaliados, não presumidos
        this.register({
            skillName: "extracao-e-auditoria",
            category: "security",
            validatePrecondition: () => true,
            applyPolicy: (p) => ({
                ...p,
                _auditRequired: true,
                _fiveStaticGates: {
                    gate1_scope: NOT_EVALUATED,
                    gate2_deterministic_procedure: NOT_EVALUATED,
                    gate3_collision_prevention: NOT_EVALUATED,
                    gate4_evidence_discipline: NOT_EVALUATED,
                    gate5_claims_integrity: NOT_EVALUATED,
                },
                _routingTimestamp: new Date().toISOString(),
            }),
        });
        // 8. Code Review Estrito
        this.register({
            skillName: "code-review-estrito",
            category: "security",
            validatePrecondition: () => true,
            applyPolicy: (p) => ({ ...p, _strictCodeReviewRequired: true, _strictCodeReviewStatus: NOT_EVALUATED }),
        });
        // 9. Preflight de Segurança
        this.register({
            skillName: "preflight-de-seguranca",
            category: "security",
            validatePrecondition: () => true,
            applyPolicy: (p) => ({
                ...p,
                _strideThreatModelRequired: true,
                _strideThreatModelStatus: NOT_EVALUATED,
            }),
        });
        // 10. Evals de Prompt e RAG
        this.register({
            skillName: "evals-de-prompt-e-rag",
            category: "rag",
            validatePrecondition: () => true,
            applyPolicy: (p) => ({ ...p, _promptRagEvalsRequired: true, _promptRagEvalsStatus: NOT_EVALUATED }),
        });
        // 11. Review de Arquitetura
        this.register({
            skillName: "review-de-arquitetura",
            category: "architecture",
            validatePrecondition: () => true,
            applyPolicy: (p) => ({
                ...p,
                _architectureInvariantsRequired: true,
                _architectureInvariantsStatus: NOT_EVALUATED,
            }),
        });
        // 12. Anti-Hallucination Source-Driven
        this.register({
            skillName: "anti-hallucination-source-driven",
            category: "rag",
            validatePrecondition: () => true,
            applyPolicy: (p) => ({
                ...p,
                _sourceDrivenGroundingRequired: true,
                _sourceDrivenGroundingStatus: NOT_EVALUATED,
            }),
        });
        // 13. Formal Verification State Guard
        this.register({
            skillName: "formal-verification-state-guard",
            category: "security",
            validatePrecondition: () => true,
            applyPolicy: (p) => ({
                ...p,
                _formalStateGuardRequired: true,
                _formalStateGuardStatus: NOT_EVALUATED,
            }),
        });
        // 14. Distributed Rate Mesh
        this.register({
            skillName: "distributed-rate-mesh",
            category: "architecture",
            validatePrecondition: () => true,
            applyPolicy: (p) => ({ ...p, _rateMeshRequired: true, _rateMeshStatus: NOT_EVALUATED }),
        });
        // --- FRONTIER SKILLS ---
        // 15. Cognitive Verifier Tree
        this.register({
            skillName: "cognitive-verifier-tree",
            category: "reasoning",
            validatePrecondition: () => true,
            applyPolicy: (p) => ({
                ...p,
                _cognitiveTreeRequired: true,
                _cognitiveTreeStatus: NOT_EVALUATED,
                _mctsHypothesesTested: null,
                _proofAnchorStatus: NOT_EVALUATED,
            }),
        });
        // 16. Adversarial Red-Team Probe
        this.register({
            skillName: "adversarial-redteam-probe",
            category: "security",
            validatePrecondition: () => true,
            applyPolicy: (p) => ({
                ...p,
                _redteamProbeRequired: true,
                _redteamProbeStatus: NOT_EVALUATED,
                _zeroTrustSanitizationStatus: NOT_EVALUATED,
            }),
        });
        // 17. Recursive Sub-Goal Decomposer
        this.register({
            skillName: "recursive-subgoal-decomposer",
            category: "graph",
            validatePrecondition: () => true,
            applyPolicy: (p) => ({
                ...p,
                _dagAcyclicPlanRequired: true,
                _dagAcyclicPlanStatus: NOT_EVALUATED,
                _subgoalCount: null,
            }),
        });
        // 18. Dynamic Context Pruner v2
        this.register({
            skillName: "dynamic-context-pruner-v2",
            category: "architecture",
            validatePrecondition: () => true,
            applyPolicy: (p) => ({
                ...p,
                _contextPruningRequired: true,
                _contextPruningStatus: NOT_EVALUATED,
                _antiDriftCheckStatus: NOT_EVALUATED,
            }),
        });
        // 19. Deterministic Self-Healing Loop
        this.register({
            skillName: "deterministic-self-healing-loop",
            category: "automation",
            validatePrecondition: () => true,
            applyPolicy: (p) => ({
                ...p,
                _selfHealingLoopArmed: true,
                _maxRollbacksAllowed: 3,
                _selfHealingOutcomeStatus: NOT_EVALUATED,
            }),
        });
        // 20. Cross-Model Consensus Judge
        this.register({
            skillName: "cross-model-consensus-judge",
            category: "reasoning",
            validatePrecondition: () => true,
            applyPolicy: (p) => ({
                ...p,
                _crossModelConsensusRequired: true,
                _crossModelConsensusStatus: NOT_EVALUATED,
                _consensusScore: null,
            }),
        });
        // 21. Decision Algorithms — Founders (Musk x Altman)
        // O contrato só é preenchido com o que veio no payload. Sem valor real, o
        // campo fica nulo e a lacuna aparece, em vez de virar um default plausível.
        this.register({
            skillName: "decision-algorithms-founders",
            category: "architecture",
            validatePrecondition: () => true,
            applyPolicy: (p) => ({
                ...p,
                _founderDecisionRequired: true,
                _founderDecisionFramework: {
                    musk5StepElimination: [
                        "question_requirements",
                        "delete_part",
                        "simplify",
                        "accelerate",
                        "automate",
                    ],
                    altmanCompounding: [
                        "compounding",
                        "ship_early",
                        "calibrated_conviction",
                        "brutal_focus",
                        "scale_100x",
                    ],
                },
                _founderDecisionContract: {
                    deletado: p.deletado ?? null,
                    requisitos_desafiados: p.requisitos_desafiados ?? null,
                    v1_minima: p.v1_minima ?? null,
                    gatilho_de_reversao: p.gatilho_de_reversao ?? null,
                    quebra_em_100x: p.quebra_em_100x ?? null,
                },
                _founderDecisionContractStatus: NOT_EVALUATED,
            }),
        });
        // 22. TACOCLIP Master Engine
        this.register({
            skillName: "tacoclip",
            category: "automation",
            validatePrecondition: () => true,
            applyPolicy: (p) => ({
                ...p,
                _clippingAuditedRequired: true,
                _clippingAuditedStatus: NOT_EVALUATED,
                _temporalInclusionStatus: NOT_EVALUATED,
                _channelClassificationStatus: NOT_EVALUATED,
                _safeFetchPolicyStatus: NOT_EVALUATED,
            }),
        });
        // Registro dinâmico das demais skills do registry.json
        try {
            if (fs.existsSync(REGISTRY_PATH)) {
                const registryRaw = JSON.parse(fs.readFileSync(REGISTRY_PATH, "utf8"));
                for (const skill of registryRaw.skills) {
                    if (!this.registeredSkills.has(skill.id)) {
                        this.register({
                            skillName: skill.id,
                            category: "plugin",
                            validatePrecondition: () => true,
                            applyPolicy: (p) => {
                                const key = skill.id.replace(/-/g, "_");
                                return {
                                    ...p,
                                    [`_skill_${key}_routed`]: true,
                                    [`_skill_${key}_status`]: NOT_EVALUATED,
                                };
                            },
                        });
                    }
                }
            }
        }
        catch (err) {
            console.error("[Q1Brain] Falha ao carregar skills do registry:", err);
        }
    }
    register(hook) {
        this.registeredSkills.set(hook.skillName, hook);
    }
    getSkill(name) {
        return this.registeredSkills.get(name);
    }
    listActiveSkills() {
        return Array.from(this.registeredSkills.keys());
    }
    /**
     * Roteamento por intenção: carrega apenas os módulos pertinentes ao contexto.
     */
    routeSkills(req) {
        const required = new Set();
        if (req.projectId === "q1clinic-core") {
            required.add("anti-hallucination-adversarial-11");
            required.add("formal-verification-state-guard");
            required.add("extracao-e-auditoria");
            if (req.inputPayload?.urgencyLevel === "high" || req.inputPayload?.preferredDoctorId) {
                required.add("cognitive-verifier-tree");
            }
        }
        else if (req.projectId === "q1law-core") {
            required.add("anti-hallucination-source-driven");
            required.add("loop-graph-architecture");
            required.add("agent-supply-chain-security");
            const clausesStr = Array.isArray(req.inputPayload?.clauses)
                ? req.inputPayload.clauses.join(" ")
                : "";
            const docIdStr = String(req.inputPayload?.documentId || "");
            if (clausesStr.includes("security") ||
                clausesStr.includes("strict") ||
                docIdStr.includes("elite-spec")) {
                required.add("code-review-estrito");
                required.add("preflight-de-seguranca");
                required.add("evals-de-prompt-e-rag");
                required.add("review-de-arquitetura");
                required.add("cross-model-consensus-judge");
            }
        }
        else if (req.projectId === "q1-whatsapp-os") {
            required.add("distributed-rate-mesh");
            required.add("instaantigravity-automation-engine");
            required.add("semantic-memory-router");
        }
        if (req.requireGrounding) {
            required.add("anti-hallucination-adversarial-11");
        }
        if (req.inputPayload?.untrusted || req.inputPayload?.threatLevel) {
            required.add("adversarial-redteam-probe");
        }
        if (req.inputPayload?.failingCommand || req.inputPayload?.errorMessage) {
            required.add("deterministic-self-healing-loop");
        }
        if (req.inputPayload?.complexGoal || req.inputPayload?.multiStep) {
            required.add("recursive-subgoal-decomposer");
        }
        if (req.inputPayload?.architectureDecision ||
            req.inputPayload?.featureElimination ||
            req.inputPayload?.founderReview) {
            required.add("decision-algorithms-founders");
        }
        if (req.inputPayload?.contextPruning ||
            req.inputPayload?.compression ||
            req.inputPayload?.contextWindow) {
            required.add("context-window-engineering");
            required.add("dynamic-context-pruner-v2");
        }
        if (req.inputPayload?.featureStore ||
            req.inputPayload?.mlops ||
            req.inputPayload?.dataDrift) {
            required.add("mlops-feature-pipeline-guard");
        }
        if (req.inputPayload?.clickupDev || req.inputPayload?.clickupTask) {
            required.add("clickup-brain-dev-suite");
        }
        if (req.inputPayload?.engineeringCanon || req.inputPayload?.bestPractices) {
            required.add("global-engineering-canon");
        }
        // TACOCLIP — Roteamento positivo e verificação de intenções negativas
        const taskType = String(req.inputPayload?.taskType || req.taskType || "");
        const negativeClippingIntents = [
            "draft_release",
            "pr_pitching",
            "journalist_contact",
            "publish_external",
            "crisis_management",
        ];
        if (negativeClippingIntents.includes(taskType)) {
            if (req.inputPayload) {
                req.inputPayload._negativeRoutingReason =
                    "Intenção não suportada pelo catálogo de clipping (release/pitching/publicação/crise fora de escopo)";
            }
        }
        else if (req.inputPayload?.clippingBriefing ||
            taskType === "monitor_mentions" ||
            taskType === "locate_publications" ||
            req.inputPayload?.tacoclip) {
            required.add("tacoclip");
        }
        if (Array.isArray(req.inputPayload?.skills)) {
            for (const s of req.inputPayload.skills) {
                if (typeof s === "string")
                    required.add(s);
            }
        }
        if (required.size === 0) {
            required.add("extracao-e-auditoria");
        }
        return Array.from(required);
    }
    /**
     * Roteia e aplica os marcadores de política exigidos pelo contexto.
     */
    evaluateContext(req) {
        const applied = [];
        const routedSkillNames = this.routeSkills(req);
        let payload = { ...req.inputPayload };
        for (const name of routedSkillNames) {
            const hook = this.registeredSkills.get(name);
            if (hook && hook.validatePrecondition(req)) {
                payload = hook.applyPolicy(payload);
                applied.push(name);
            }
        }
        payload._semanticRouting = {
            strategy: "intent-on-demand",
            intent: req.projectId,
            routedSkillsCount: applied.length,
            timestamp: new Date().toISOString(),
            note: "Roteamento aplicado. Políticas marcadas como exigidas ainda não foram verificadas.",
        };
        // `routed` substitui o antigo `approved`, que retornava true sempre e era
        // lido como aprovação de política. Roteamento não aprova nada.
        return {
            routed: true,
            appliedSkills: applied,
            enrichedPayload: payload,
        };
    }
}
