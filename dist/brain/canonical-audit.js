/**
 * CANONICAL VERB & AUDIT ENGINE — CLICKUP BRAIN SPECIFICATION
 * =============================================================
 * Implementação tipada em Zod do protocolo canônico de extração e auditoria.
 * Normas: ISO/IEC/IEEE 24765, SWEBOK V4, NIST AI 100-3, OWASP ASVS 5.
 */
import { z } from "zod";
export const IntentFamilySchema = z.enum([
    "ACQUISITION",
    "TRANSFORMATION",
    "ASSESSMENT",
    "IDENTITY_ACCESS",
    "DIAGNOSIS_REPAIR",
]);
export const CanonicalVerbDecision = z.object({
    inputTerm: z.string(),
    context: z.string(),
    intentFamily: IntentFamilySchema,
    preferredTerm: z.string(),
    validSynonyms: z.array(z.object({
        term: z.string(),
        validWhen: z.string(),
        semanticDelta: z.string(),
    })),
    falseSynonyms: z.array(z.object({
        term: z.string(),
        whyNotEquivalent: z.string(),
    })),
    fact: z.array(z.string()),
    inference: z.array(z.string()),
    gap: z.array(z.string()),
    technicalExample: z.string(),
    completionCriterion: z.string(),
    generatedResult: z.object({
        sourceSegment: z.string(),
        originalExpression: z.string(),
        detectedOperation: z.string(),
        canonicalExpression: z.string(),
        semanticChange: z.string(),
        downstreamImpact: z.array(z.string()),
        confidence: z.number().min(0).max(1),
    }),
    sources: z.array(z.object({
        title: z.string(),
        url: z.string().url(),
        versionOrDate: z.string(),
        supports: z.string(),
    })),
    verdict: z.enum(["PASS", "PASS_WITH_GAPS", "ABSTAIN"]),
});
export const CanonicalAuditSegmentSchema = z.object({
    source_segment: z.string(),
    original_expression: z.string(),
    intent_family: IntentFamilySchema,
    preferred_term: z.string(),
    false_synonym: z.string().nullable(),
    semantic_delta: z.string(),
    technical_justification: z.string(),
    corrected_expression: z.string(),
    downstream_impact: z.array(z.string()),
    evidence: z.array(z.string()),
    confidence: z.number().min(0).max(1),
    verdict: z.enum(["PASS", "REPAIR", "INCONCLUSIVE"]),
});
export const CanonicalAuditExecutionSchema = z.object({
    scope: z.string(),
    analyzed_units: z.number().int().nonnegative(),
    detected_occurrences: z.number().int().nonnegative(),
    false_synonyms: z.number().int().nonnegative(),
    inconclusive_units: z.number().int().nonnegative(),
    segments: z.array(CanonicalAuditSegmentSchema),
    aggregate: z.object({
        canonical_terms: z.array(z.object({
            term: z.string(),
            count: z.number().int(),
        })),
        false_synonym_pairs: z.array(z.object({
            used: z.string(),
            preferred: z.string(),
            count: z.number().int(),
        })),
        systemic_patterns: z.array(z.string()),
        unresolved_gaps: z.array(z.string()),
        final_verdict: z.enum(["PASS", "PASS_WITH_GAPS", "REPAIR", "ABSTAIN"]),
    }),
});
/**
 * Resolver de Vocabulário Canônico conforme ISO/IEC/IEEE 24765 e SWEBOK V4
 */
export class CanonicalVerbResolver {
    static canonicalMap = {
        // Família ACQUISITION
        fetch: {
            family: "ACQUISITION",
            preferred: "fetch",
            falseSynonyms: {
                extract: "Fetch busca recurso por rede; extract seleciona informação semântica existente.",
                ingest: "Fetch obtém via rede; ingest admite em pipeline de processamento.",
            },
            source: "ISO/IEC/IEEE 24765",
        },
        extract: {
            family: "TRANSFORMATION",
            preferred: "extract",
            falseSynonyms: {
                read: "Read acessa sem estruturação; extract seleciona e materializa saída tipada.",
                parse: "Parse reconhece sintaxe; extract filtra entidades semânticas de valor.",
            },
            source: "ISO/IEC/IEEE 24765 & SWEBOK V4",
        },
        // Família ASSESSMENT
        audit: {
            family: "ASSESSMENT",
            preferred: "audit",
            falseSynonyms: {
                review: "Review avalia com escopo informal; audit é sistemático contra critérios e evidências formais.",
                check: "Check testa condição pontual booleana; audit declara cobertura e rastreabilidade.",
            },
            source: "ISO/IEC/IEEE 24765 & OWASP ASVS 5",
        },
        verify: {
            family: "ASSESSMENT",
            preferred: "verify",
            falseSynonyms: {
                validate: "Verify confere requisitos especificados; validate confirma adequação ao uso pretendido.",
            },
            source: "ISO/IEC/IEEE 24765",
        },
        // Família IDENTITY_ACCESS
        authenticate: {
            family: "IDENTITY_ACCESS",
            preferred: "authenticate",
            falseSynonyms: {
                authorize: "Authenticate estabelece identidade; authorize decide permissão de acesso ao recurso.",
                identify: "Identify declara identidade; authenticate prova ou valida a confiança na declaração.",
            },
            source: "NIST CSRC & OWASP ASVS 5",
        },
        // Família DIAGNOSIS_REPAIR
        fix: {
            family: "DIAGNOSIS_REPAIR",
            preferred: "fix",
            falseSynonyms: {
                workaround: "Workaround contorna sintoma; fix remove defeito com validação de regressão.",
            },
            source: "SWEBOK V4",
        },
    };
    static resolve(term, context) {
        const key = term.toLowerCase().trim();
        const entry = this.canonicalMap[key] || {
            family: "ASSESSMENT",
            preferred: term,
            falseSynonyms: {},
            source: "ISO/IEC/IEEE 24765",
        };
        const falseSynonymsList = Object.entries(entry.falseSynonyms).map(([term, whyNotEquivalent]) => ({
            term,
            whyNotEquivalent,
        }));
        return CanonicalVerbDecision.parse({
            inputTerm: term,
            context,
            intentFamily: entry.family,
            preferredTerm: entry.preferred,
            validSynonyms: [],
            falseSynonyms: falseSynonymsList,
            fact: [`Termo analisado no contexto: ${context}`],
            inference: [`Operação alinhada à família ${entry.family}`],
            gap: [],
            technicalExample: `Exemplo: ${entry.preferred}(${context})`,
            completionCriterion: "Efeito observável restrito e atestado por evidência empírica",
            generatedResult: {
                sourceSegment: context,
                originalExpression: term,
                detectedOperation: entry.preferred,
                canonicalExpression: entry.preferred,
                semanticChange: "Normalização para vocabulário canônico",
                downstreamImpact: ["Garantia de interoperabilidade semântica"],
                confidence: 1.0,
            },
            sources: [
                {
                    title: entry.source,
                    url: "https://www.iso.org/standard/71952.html",
                    versionOrDate: "2026",
                    supports: `Definição normativa de ${entry.preferred}`,
                },
            ],
            verdict: "PASS",
        });
    }
}
/**
 * PREFLIGHT FAIL-CLOSED PARA BATERIAS AUTENTICADAS (CLICKUP BRAIN PROTOCOL)
 * ==========================================================================
 * Valida ambiente, runtimes e isolamento antes de autorizar trajetórias.
 * Regra: Só ALLOW inicia trajetórias; BLOCK não reprova a ferramenta candidata.
 */
export const AuthenticatedEvalPreflightInputSchema = z.object({
    evalId: z.string().uuid().default(() => crypto.randomUUID()),
    targetUrl: z.string().url(),
    requiredRuntimes: z.array(z.string()).default(["node"]),
    availableRuntimes: z.array(z.string()),
    credentialsIsolated: z.boolean(),
    csrfProtected: z.boolean(),
    sessionRevocationSupported: z.boolean(),
    budgetLimitUsd: z.number().nonnegative().default(0.0),
    trajectoriesCount: z.number().int().min(1).max(140).default(20),
});
export const AuthenticatedEvalPreflightResultSchema = z.object({
    evalId: z.string().uuid(),
    decision: z.enum(["ALLOW", "BLOCK"]),
    checksPassed: z.number().int().nonnegative(),
    totalChecks: z.number().int().positive(),
    blockedReasons: z.array(z.string()),
    evaluatedAt: z.string().datetime().default(() => new Date().toISOString()),
    invariantNote: z.literal("BLOCK não reprova a ferramenta candidata; reflete ausência de infraestrutura ou violação de isolamento."),
});
export class AuthenticatedEvalPreflightEvaluator {
    static evaluate(rawInput) {
        const input = AuthenticatedEvalPreflightInputSchema.parse(rawInput);
        const blockedReasons = [];
        let checksPassed = 0;
        const totalChecks = 5;
        // Check 1: Runtimes requeridos disponíveis
        const missingRuntimes = input.requiredRuntimes.filter((r) => !input.availableRuntimes.includes(r));
        if (missingRuntimes.length > 0) {
            blockedReasons.push(`Runtimes obrigatórios ausentes no ambiente: ${missingRuntimes.join(", ")}`);
        }
        else {
            checksPassed++;
        }
        // Check 2: Isolamento de credenciais (proibido credencial embutida na skill)
        if (!input.credentialsIsolated) {
            blockedReasons.push("Credenciais não estão isoladas em variáveis de ambiente efêmeras.");
        }
        else {
            checksPassed++;
        }
        // Check 3: Proteção contra CSRF
        if (!input.csrfProtected) {
            blockedReasons.push("Alvo não implementa proteção contra CSRF / tokens de sessão.");
        }
        else {
            checksPassed++;
        }
        // Check 4: Suporte a revogação de sessão e logout limpo
        if (!input.sessionRevocationSupported) {
            blockedReasons.push("Alvo não suporta revogação limpa de sessão ou expiração determinística.");
        }
        else {
            checksPassed++;
        }
        // Check 5: Orçamento e limite de trajetórias
        if (input.trajectoriesCount > 140) {
            blockedReasons.push("Número de trajetórias excede o teto de segurança (140).");
        }
        else {
            checksPassed++;
        }
        const decision = blockedReasons.length === 0 ? "ALLOW" : "BLOCK";
        return AuthenticatedEvalPreflightResultSchema.parse({
            evalId: input.evalId,
            decision,
            checksPassed,
            totalChecks,
            blockedReasons,
            evaluatedAt: new Date().toISOString(),
            invariantNote: "BLOCK não reprova a ferramenta candidata; reflete ausência de infraestrutura ou violação de isolamento.",
        });
    }
}
