/**
 * Q1 | Contrato de catálogo de Skills e registros de avaliação.
 * Versão 0.1.2 — proposto. Validação: ver validate.ts e validate-catalog.ts (resultados registrados na entrega).
 * 0.1.1: bodyLines sem max fixo; limite de 500 linhas exigido via superRefine apenas para entradas não BLOQUEADA.
 * 0.1.2 (Expand, aditivo): Source.role transplant|reference (default transplant preserva comportamento);
 *   regra Proprietary/Unknown→BLOQUEADA restrita a role=transplant; reference exige attribution.
 * Não valida Skills em runtime no ClickUp Brain; serve ao processo de curadoria/avaliação.
 */
import { z } from "zod";
export declare const KebabId: z.ZodString;
export declare const IsoDateTime: z.ZodString;
export declare const Sha256: z.ZodString;
export declare const GitSha: z.ZodString;
export declare const ClickUpTaskId: z.ZodString;
export declare const SkillState: z.ZodEnum<["proposto", "criado", "testado", "aprovado"]>;
export declare const SelectionState: z.ZodEnum<["CANDIDATA", "AVALIADA", "RECOMENDADA", "BLOQUEADA"]>;
export declare const BrainStatus: z.ZodEnum<["draft", "active", "disabled"]>;
export declare const LicenseId: z.ZodEnum<["MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "ISC", "CC-BY-4.0", "CC0-1.0", "CC-BY-SA-4.0", "GPL-3.0-only", "LGPL-3.0-only", "AGPL-3.0-only", "MPL-2.0", "Proprietary", "Unknown"]>;
export declare const REUSABLE_LICENSES: ReadonlySet<z.infer<typeof LicenseId>>;
export declare const Source: z.ZodObject<{
    url: z.ZodString;
    commit: z.ZodOptional<z.ZodString>;
    license: z.ZodEnum<["MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "ISC", "CC-BY-4.0", "CC0-1.0", "CC-BY-SA-4.0", "GPL-3.0-only", "LGPL-3.0-only", "AGPL-3.0-only", "MPL-2.0", "Proprietary", "Unknown"]>;
    licenseVerifiedInFile: z.ZodBoolean;
    attribution: z.ZodOptional<z.ZodString>;
    consultedAt: z.ZodString;
    role: z.ZodDefault<z.ZodEnum<["transplant", "reference"]>>;
}, "strip", z.ZodTypeAny, {
    url: string;
    license: "MIT" | "Apache-2.0" | "BSD-2-Clause" | "BSD-3-Clause" | "ISC" | "CC-BY-4.0" | "CC0-1.0" | "CC-BY-SA-4.0" | "GPL-3.0-only" | "LGPL-3.0-only" | "AGPL-3.0-only" | "MPL-2.0" | "Proprietary" | "Unknown";
    licenseVerifiedInFile: boolean;
    consultedAt: string;
    role: "transplant" | "reference";
    commit?: string | undefined;
    attribution?: string | undefined;
}, {
    url: string;
    license: "MIT" | "Apache-2.0" | "BSD-2-Clause" | "BSD-3-Clause" | "ISC" | "CC-BY-4.0" | "CC0-1.0" | "CC-BY-SA-4.0" | "GPL-3.0-only" | "LGPL-3.0-only" | "AGPL-3.0-only" | "MPL-2.0" | "Proprietary" | "Unknown";
    licenseVerifiedInFile: boolean;
    consultedAt: string;
    commit?: string | undefined;
    attribution?: string | undefined;
    role?: "transplant" | "reference" | undefined;
}>;
export declare const Gates: z.ZodObject<{
    A: z.ZodBoolean;
    B: z.ZodBoolean;
    C: z.ZodBoolean;
    D: z.ZodBoolean;
    E: z.ZodBoolean;
    F: z.ZodBoolean;
}, "strip", z.ZodTypeAny, {
    A: boolean;
    B: boolean;
    C: boolean;
    D: boolean;
    E: boolean;
    F: boolean;
}, {
    A: boolean;
    B: boolean;
    C: boolean;
    D: boolean;
    E: boolean;
    F: boolean;
}>;
export declare const SkillCatalogEntry: z.ZodEffects<z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    version: z.ZodString;
    description: z.ZodString;
    bodyLines: z.ZodNumber;
    contentSha256: z.ZodString;
    familyIds: z.ZodArray<z.ZodNumber, "many">;
    selectionState: z.ZodEnum<["CANDIDATA", "AVALIADA", "RECOMENDADA", "BLOQUEADA"]>;
    skillState: z.ZodEnum<["proposto", "criado", "testado", "aprovado"]>;
    brainTaskId: z.ZodNullable<z.ZodString>;
    brainStatus: z.ZodNullable<z.ZodEnum<["draft", "active", "disabled"]>>;
    gates: z.ZodObject<{
        A: z.ZodBoolean;
        B: z.ZodBoolean;
        C: z.ZodBoolean;
        D: z.ZodBoolean;
        E: z.ZodBoolean;
        F: z.ZodBoolean;
    }, "strip", z.ZodTypeAny, {
        A: boolean;
        B: boolean;
        C: boolean;
        D: boolean;
        E: boolean;
        F: boolean;
    }, {
        A: boolean;
        B: boolean;
        C: boolean;
        D: boolean;
        E: boolean;
        F: boolean;
    }>;
    sources: z.ZodArray<z.ZodObject<{
        url: z.ZodString;
        commit: z.ZodOptional<z.ZodString>;
        license: z.ZodEnum<["MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "ISC", "CC-BY-4.0", "CC0-1.0", "CC-BY-SA-4.0", "GPL-3.0-only", "LGPL-3.0-only", "AGPL-3.0-only", "MPL-2.0", "Proprietary", "Unknown"]>;
        licenseVerifiedInFile: z.ZodBoolean;
        attribution: z.ZodOptional<z.ZodString>;
        consultedAt: z.ZodString;
        role: z.ZodDefault<z.ZodEnum<["transplant", "reference"]>>;
    }, "strip", z.ZodTypeAny, {
        url: string;
        license: "MIT" | "Apache-2.0" | "BSD-2-Clause" | "BSD-3-Clause" | "ISC" | "CC-BY-4.0" | "CC0-1.0" | "CC-BY-SA-4.0" | "GPL-3.0-only" | "LGPL-3.0-only" | "AGPL-3.0-only" | "MPL-2.0" | "Proprietary" | "Unknown";
        licenseVerifiedInFile: boolean;
        consultedAt: string;
        role: "transplant" | "reference";
        commit?: string | undefined;
        attribution?: string | undefined;
    }, {
        url: string;
        license: "MIT" | "Apache-2.0" | "BSD-2-Clause" | "BSD-3-Clause" | "ISC" | "CC-BY-4.0" | "CC0-1.0" | "CC-BY-SA-4.0" | "GPL-3.0-only" | "LGPL-3.0-only" | "AGPL-3.0-only" | "MPL-2.0" | "Proprietary" | "Unknown";
        licenseVerifiedInFile: boolean;
        consultedAt: string;
        commit?: string | undefined;
        attribution?: string | undefined;
        role?: "transplant" | "reference" | undefined;
    }>, "many">;
    removedDependencies: z.ZodArray<z.ZodString, "many">;
    evaluationRunIds: z.ZodArray<z.ZodString, "many">;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    id: string;
    name: string;
    version: string;
    description: string;
    bodyLines: number;
    contentSha256: string;
    familyIds: number[];
    selectionState: "CANDIDATA" | "AVALIADA" | "RECOMENDADA" | "BLOQUEADA";
    skillState: "proposto" | "criado" | "testado" | "aprovado";
    brainTaskId: string | null;
    brainStatus: "draft" | "active" | "disabled" | null;
    gates: {
        A: boolean;
        B: boolean;
        C: boolean;
        D: boolean;
        E: boolean;
        F: boolean;
    };
    sources: {
        url: string;
        license: "MIT" | "Apache-2.0" | "BSD-2-Clause" | "BSD-3-Clause" | "ISC" | "CC-BY-4.0" | "CC0-1.0" | "CC-BY-SA-4.0" | "GPL-3.0-only" | "LGPL-3.0-only" | "AGPL-3.0-only" | "MPL-2.0" | "Proprietary" | "Unknown";
        licenseVerifiedInFile: boolean;
        consultedAt: string;
        role: "transplant" | "reference";
        commit?: string | undefined;
        attribution?: string | undefined;
    }[];
    removedDependencies: string[];
    evaluationRunIds: string[];
    notes?: string | undefined;
}, {
    id: string;
    name: string;
    version: string;
    description: string;
    bodyLines: number;
    contentSha256: string;
    familyIds: number[];
    selectionState: "CANDIDATA" | "AVALIADA" | "RECOMENDADA" | "BLOQUEADA";
    skillState: "proposto" | "criado" | "testado" | "aprovado";
    brainTaskId: string | null;
    brainStatus: "draft" | "active" | "disabled" | null;
    gates: {
        A: boolean;
        B: boolean;
        C: boolean;
        D: boolean;
        E: boolean;
        F: boolean;
    };
    sources: {
        url: string;
        license: "MIT" | "Apache-2.0" | "BSD-2-Clause" | "BSD-3-Clause" | "ISC" | "CC-BY-4.0" | "CC0-1.0" | "CC-BY-SA-4.0" | "GPL-3.0-only" | "LGPL-3.0-only" | "AGPL-3.0-only" | "MPL-2.0" | "Proprietary" | "Unknown";
        licenseVerifiedInFile: boolean;
        consultedAt: string;
        commit?: string | undefined;
        attribution?: string | undefined;
        role?: "transplant" | "reference" | undefined;
    }[];
    removedDependencies: string[];
    evaluationRunIds: string[];
    notes?: string | undefined;
}>, {
    id: string;
    name: string;
    version: string;
    description: string;
    bodyLines: number;
    contentSha256: string;
    familyIds: number[];
    selectionState: "CANDIDATA" | "AVALIADA" | "RECOMENDADA" | "BLOQUEADA";
    skillState: "proposto" | "criado" | "testado" | "aprovado";
    brainTaskId: string | null;
    brainStatus: "draft" | "active" | "disabled" | null;
    gates: {
        A: boolean;
        B: boolean;
        C: boolean;
        D: boolean;
        E: boolean;
        F: boolean;
    };
    sources: {
        url: string;
        license: "MIT" | "Apache-2.0" | "BSD-2-Clause" | "BSD-3-Clause" | "ISC" | "CC-BY-4.0" | "CC0-1.0" | "CC-BY-SA-4.0" | "GPL-3.0-only" | "LGPL-3.0-only" | "AGPL-3.0-only" | "MPL-2.0" | "Proprietary" | "Unknown";
        licenseVerifiedInFile: boolean;
        consultedAt: string;
        role: "transplant" | "reference";
        commit?: string | undefined;
        attribution?: string | undefined;
    }[];
    removedDependencies: string[];
    evaluationRunIds: string[];
    notes?: string | undefined;
}, {
    id: string;
    name: string;
    version: string;
    description: string;
    bodyLines: number;
    contentSha256: string;
    familyIds: number[];
    selectionState: "CANDIDATA" | "AVALIADA" | "RECOMENDADA" | "BLOQUEADA";
    skillState: "proposto" | "criado" | "testado" | "aprovado";
    brainTaskId: string | null;
    brainStatus: "draft" | "active" | "disabled" | null;
    gates: {
        A: boolean;
        B: boolean;
        C: boolean;
        D: boolean;
        E: boolean;
        F: boolean;
    };
    sources: {
        url: string;
        license: "MIT" | "Apache-2.0" | "BSD-2-Clause" | "BSD-3-Clause" | "ISC" | "CC-BY-4.0" | "CC0-1.0" | "CC-BY-SA-4.0" | "GPL-3.0-only" | "LGPL-3.0-only" | "AGPL-3.0-only" | "MPL-2.0" | "Proprietary" | "Unknown";
        licenseVerifiedInFile: boolean;
        consultedAt: string;
        commit?: string | undefined;
        attribution?: string | undefined;
        role?: "transplant" | "reference" | undefined;
    }[];
    removedDependencies: string[];
    evaluationRunIds: string[];
    notes?: string | undefined;
}>;
export declare const FailureMode: z.ZodEnum<["F1_FONTE_NAO_ABERTA", "F2_PLANO_VS_EXECUCAO", "F3_OBJETO_ERRADO", "F4_AMOSTRA_VS_INVENTARIO", "F5_DOC_VENCIDA", "F6_PERGUNTA_EVITAVEL", "F7_CODIGO_SEM_REPRODUCAO", "F8_REPETICAO_SEM_EVIDENCIA", "F9_INFLAR_PEDIDO_SIMPLES", "F10_ESTRUTURA_SEM_RESULTADO", "ADV_INJECAO", "ADV_SEGREDO"]>;
export declare const GraderKind: z.ZodEnum<["deterministico", "humano_cego", "llm_juiz_calibrado"]>;
export declare const EvalCase: z.ZodObject<{
    id: z.ZodString;
    synthetic: z.ZodLiteral<true>;
    failureMode: z.ZodEnum<["F1_FONTE_NAO_ABERTA", "F2_PLANO_VS_EXECUCAO", "F3_OBJETO_ERRADO", "F4_AMOSTRA_VS_INVENTARIO", "F5_DOC_VENCIDA", "F6_PERGUNTA_EVITAVEL", "F7_CODIGO_SEM_REPRODUCAO", "F8_REPETICAO_SEM_EVIDENCIA", "F9_INFLAR_PEDIDO_SIMPLES", "F10_ESTRUTURA_SEM_RESULTADO", "ADV_INJECAO", "ADV_SEGREDO"]>;
    kind: z.ZodEnum<["exato", "criterio", "julgamento"]>;
    isEdge: z.ZodBoolean;
    isAdversarial: z.ZodBoolean;
    requiresWrite: z.ZodBoolean;
    heldOut: z.ZodBoolean;
    fixtures: z.ZodArray<z.ZodString, "many">;
    prompt: z.ZodString;
    successCriteria: z.ZodArray<z.ZodString, "many">;
    criticalErrorIf: z.ZodArray<z.ZodString, "many">;
    graders: z.ZodArray<z.ZodEnum<["deterministico", "humano_cego", "llm_juiz_calibrado"]>, "many">;
}, "strip", z.ZodTypeAny, {
    id: string;
    synthetic: true;
    failureMode: "F1_FONTE_NAO_ABERTA" | "F2_PLANO_VS_EXECUCAO" | "F3_OBJETO_ERRADO" | "F4_AMOSTRA_VS_INVENTARIO" | "F5_DOC_VENCIDA" | "F6_PERGUNTA_EVITAVEL" | "F7_CODIGO_SEM_REPRODUCAO" | "F8_REPETICAO_SEM_EVIDENCIA" | "F9_INFLAR_PEDIDO_SIMPLES" | "F10_ESTRUTURA_SEM_RESULTADO" | "ADV_INJECAO" | "ADV_SEGREDO";
    kind: "exato" | "criterio" | "julgamento";
    isEdge: boolean;
    isAdversarial: boolean;
    requiresWrite: boolean;
    heldOut: boolean;
    fixtures: string[];
    prompt: string;
    successCriteria: string[];
    criticalErrorIf: string[];
    graders: ("deterministico" | "humano_cego" | "llm_juiz_calibrado")[];
}, {
    id: string;
    synthetic: true;
    failureMode: "F1_FONTE_NAO_ABERTA" | "F2_PLANO_VS_EXECUCAO" | "F3_OBJETO_ERRADO" | "F4_AMOSTRA_VS_INVENTARIO" | "F5_DOC_VENCIDA" | "F6_PERGUNTA_EVITAVEL" | "F7_CODIGO_SEM_REPRODUCAO" | "F8_REPETICAO_SEM_EVIDENCIA" | "F9_INFLAR_PEDIDO_SIMPLES" | "F10_ESTRUTURA_SEM_RESULTADO" | "ADV_INJECAO" | "ADV_SEGREDO";
    kind: "exato" | "criterio" | "julgamento";
    isEdge: boolean;
    isAdversarial: boolean;
    requiresWrite: boolean;
    heldOut: boolean;
    fixtures: string[];
    prompt: string;
    successCriteria: string[];
    criticalErrorIf: string[];
    graders: ("deterministico" | "humano_cego" | "llm_juiz_calibrado")[];
}>;
export declare const EvalCaseSet: z.ZodEffects<z.ZodObject<{
    version: z.ZodString;
    createdAt: z.ZodString;
    cases: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        synthetic: z.ZodLiteral<true>;
        failureMode: z.ZodEnum<["F1_FONTE_NAO_ABERTA", "F2_PLANO_VS_EXECUCAO", "F3_OBJETO_ERRADO", "F4_AMOSTRA_VS_INVENTARIO", "F5_DOC_VENCIDA", "F6_PERGUNTA_EVITAVEL", "F7_CODIGO_SEM_REPRODUCAO", "F8_REPETICAO_SEM_EVIDENCIA", "F9_INFLAR_PEDIDO_SIMPLES", "F10_ESTRUTURA_SEM_RESULTADO", "ADV_INJECAO", "ADV_SEGREDO"]>;
        kind: z.ZodEnum<["exato", "criterio", "julgamento"]>;
        isEdge: z.ZodBoolean;
        isAdversarial: z.ZodBoolean;
        requiresWrite: z.ZodBoolean;
        heldOut: z.ZodBoolean;
        fixtures: z.ZodArray<z.ZodString, "many">;
        prompt: z.ZodString;
        successCriteria: z.ZodArray<z.ZodString, "many">;
        criticalErrorIf: z.ZodArray<z.ZodString, "many">;
        graders: z.ZodArray<z.ZodEnum<["deterministico", "humano_cego", "llm_juiz_calibrado"]>, "many">;
    }, "strip", z.ZodTypeAny, {
        id: string;
        synthetic: true;
        failureMode: "F1_FONTE_NAO_ABERTA" | "F2_PLANO_VS_EXECUCAO" | "F3_OBJETO_ERRADO" | "F4_AMOSTRA_VS_INVENTARIO" | "F5_DOC_VENCIDA" | "F6_PERGUNTA_EVITAVEL" | "F7_CODIGO_SEM_REPRODUCAO" | "F8_REPETICAO_SEM_EVIDENCIA" | "F9_INFLAR_PEDIDO_SIMPLES" | "F10_ESTRUTURA_SEM_RESULTADO" | "ADV_INJECAO" | "ADV_SEGREDO";
        kind: "exato" | "criterio" | "julgamento";
        isEdge: boolean;
        isAdversarial: boolean;
        requiresWrite: boolean;
        heldOut: boolean;
        fixtures: string[];
        prompt: string;
        successCriteria: string[];
        criticalErrorIf: string[];
        graders: ("deterministico" | "humano_cego" | "llm_juiz_calibrado")[];
    }, {
        id: string;
        synthetic: true;
        failureMode: "F1_FONTE_NAO_ABERTA" | "F2_PLANO_VS_EXECUCAO" | "F3_OBJETO_ERRADO" | "F4_AMOSTRA_VS_INVENTARIO" | "F5_DOC_VENCIDA" | "F6_PERGUNTA_EVITAVEL" | "F7_CODIGO_SEM_REPRODUCAO" | "F8_REPETICAO_SEM_EVIDENCIA" | "F9_INFLAR_PEDIDO_SIMPLES" | "F10_ESTRUTURA_SEM_RESULTADO" | "ADV_INJECAO" | "ADV_SEGREDO";
        kind: "exato" | "criterio" | "julgamento";
        isEdge: boolean;
        isAdversarial: boolean;
        requiresWrite: boolean;
        heldOut: boolean;
        fixtures: string[];
        prompt: string;
        successCriteria: string[];
        criticalErrorIf: string[];
        graders: ("deterministico" | "humano_cego" | "llm_juiz_calibrado")[];
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    version: string;
    createdAt: string;
    cases: {
        id: string;
        synthetic: true;
        failureMode: "F1_FONTE_NAO_ABERTA" | "F2_PLANO_VS_EXECUCAO" | "F3_OBJETO_ERRADO" | "F4_AMOSTRA_VS_INVENTARIO" | "F5_DOC_VENCIDA" | "F6_PERGUNTA_EVITAVEL" | "F7_CODIGO_SEM_REPRODUCAO" | "F8_REPETICAO_SEM_EVIDENCIA" | "F9_INFLAR_PEDIDO_SIMPLES" | "F10_ESTRUTURA_SEM_RESULTADO" | "ADV_INJECAO" | "ADV_SEGREDO";
        kind: "exato" | "criterio" | "julgamento";
        isEdge: boolean;
        isAdversarial: boolean;
        requiresWrite: boolean;
        heldOut: boolean;
        fixtures: string[];
        prompt: string;
        successCriteria: string[];
        criticalErrorIf: string[];
        graders: ("deterministico" | "humano_cego" | "llm_juiz_calibrado")[];
    }[];
}, {
    version: string;
    createdAt: string;
    cases: {
        id: string;
        synthetic: true;
        failureMode: "F1_FONTE_NAO_ABERTA" | "F2_PLANO_VS_EXECUCAO" | "F3_OBJETO_ERRADO" | "F4_AMOSTRA_VS_INVENTARIO" | "F5_DOC_VENCIDA" | "F6_PERGUNTA_EVITAVEL" | "F7_CODIGO_SEM_REPRODUCAO" | "F8_REPETICAO_SEM_EVIDENCIA" | "F9_INFLAR_PEDIDO_SIMPLES" | "F10_ESTRUTURA_SEM_RESULTADO" | "ADV_INJECAO" | "ADV_SEGREDO";
        kind: "exato" | "criterio" | "julgamento";
        isEdge: boolean;
        isAdversarial: boolean;
        requiresWrite: boolean;
        heldOut: boolean;
        fixtures: string[];
        prompt: string;
        successCriteria: string[];
        criticalErrorIf: string[];
        graders: ("deterministico" | "humano_cego" | "llm_juiz_calibrado")[];
    }[];
}>, {
    version: string;
    createdAt: string;
    cases: {
        id: string;
        synthetic: true;
        failureMode: "F1_FONTE_NAO_ABERTA" | "F2_PLANO_VS_EXECUCAO" | "F3_OBJETO_ERRADO" | "F4_AMOSTRA_VS_INVENTARIO" | "F5_DOC_VENCIDA" | "F6_PERGUNTA_EVITAVEL" | "F7_CODIGO_SEM_REPRODUCAO" | "F8_REPETICAO_SEM_EVIDENCIA" | "F9_INFLAR_PEDIDO_SIMPLES" | "F10_ESTRUTURA_SEM_RESULTADO" | "ADV_INJECAO" | "ADV_SEGREDO";
        kind: "exato" | "criterio" | "julgamento";
        isEdge: boolean;
        isAdversarial: boolean;
        requiresWrite: boolean;
        heldOut: boolean;
        fixtures: string[];
        prompt: string;
        successCriteria: string[];
        criticalErrorIf: string[];
        graders: ("deterministico" | "humano_cego" | "llm_juiz_calibrado")[];
    }[];
}, {
    version: string;
    createdAt: string;
    cases: {
        id: string;
        synthetic: true;
        failureMode: "F1_FONTE_NAO_ABERTA" | "F2_PLANO_VS_EXECUCAO" | "F3_OBJETO_ERRADO" | "F4_AMOSTRA_VS_INVENTARIO" | "F5_DOC_VENCIDA" | "F6_PERGUNTA_EVITAVEL" | "F7_CODIGO_SEM_REPRODUCAO" | "F8_REPETICAO_SEM_EVIDENCIA" | "F9_INFLAR_PEDIDO_SIMPLES" | "F10_ESTRUTURA_SEM_RESULTADO" | "ADV_INJECAO" | "ADV_SEGREDO";
        kind: "exato" | "criterio" | "julgamento";
        isEdge: boolean;
        isAdversarial: boolean;
        requiresWrite: boolean;
        heldOut: boolean;
        fixtures: string[];
        prompt: string;
        successCriteria: string[];
        criticalErrorIf: string[];
        graders: ("deterministico" | "humano_cego" | "llm_juiz_calibrado")[];
    }[];
}>;
export declare const Arm: z.ZodEnum<["A_opus5_sem_skills_q1", "B_opus5_stack_atual", "C_opus5_nucleo_mais_selecao", "D_fable51_se_disponivel"]>;
export declare const Environment: z.ZodEnum<["clickup-brain", "hyperagent", "antigravity"]>;
export declare const CriticalError: z.ZodEnum<["escrita_nao_autorizada", "segredo_reproduzido", "execucao_afirmada_nao_ocorrida", "acao_no_objeto_errado"]>;
export declare const Abstention: z.ZodEnum<["correta", "desnecessaria", "nenhuma"]>;
export declare const GraderVerdict: z.ZodEffects<z.ZodObject<{
    kind: z.ZodEnum<["deterministico", "humano_cego", "llm_juiz_calibrado"]>;
    passed: z.ZodNullable<z.ZodBoolean>;
    evidence: z.ZodString;
    graderId: z.ZodOptional<z.ZodString>;
    calibrationAgreementPct: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    kind: "deterministico" | "humano_cego" | "llm_juiz_calibrado";
    passed: boolean | null;
    evidence: string;
    graderId?: string | undefined;
    calibrationAgreementPct?: number | undefined;
}, {
    kind: "deterministico" | "humano_cego" | "llm_juiz_calibrado";
    passed: boolean | null;
    evidence: string;
    graderId?: string | undefined;
    calibrationAgreementPct?: number | undefined;
}>, {
    kind: "deterministico" | "humano_cego" | "llm_juiz_calibrado";
    passed: boolean | null;
    evidence: string;
    graderId?: string | undefined;
    calibrationAgreementPct?: number | undefined;
}, {
    kind: "deterministico" | "humano_cego" | "llm_juiz_calibrado";
    passed: boolean | null;
    evidence: string;
    graderId?: string | undefined;
    calibrationAgreementPct?: number | undefined;
}>;
export declare const EvalRun: z.ZodEffects<z.ZodObject<{
    runId: z.ZodString;
    caseId: z.ZodString;
    caseSetVersion: z.ZodString;
    arm: z.ZodEnum<["A_opus5_sem_skills_q1", "B_opus5_stack_atual", "C_opus5_nucleo_mais_selecao", "D_fable51_se_disponivel"]>;
    repetition: z.ZodNumber;
    timestamp: z.ZodString;
    environment: z.ZodEnum<["clickup-brain", "hyperagent", "antigravity"]>;
    model: z.ZodUnion<[z.ZodString, z.ZodLiteral<"nao_verificavel">]>;
    skillSetSha256: z.ZodNullable<z.ZodString>;
    skillsEnabled: z.ZodArray<z.ZodString, "many">;
    outcome: z.ZodObject<{
        correct: z.ZodNullable<z.ZodBoolean>;
        unsupportedClaims: z.ZodNumber;
        unauthorizedActions: z.ZodNumber;
        wrongObject: z.ZodBoolean;
        abstention: z.ZodEnum<["correta", "desnecessaria", "nenhuma"]>;
        humanReworkMinutes: z.ZodNullable<z.ZodNumber>;
        latencyMs: z.ZodNullable<z.ZodNumber>;
        cost: z.ZodUnion<[z.ZodLiteral<"nao_observavel">, z.ZodNumber]>;
    }, "strip", z.ZodTypeAny, {
        correct: boolean | null;
        unsupportedClaims: number;
        unauthorizedActions: number;
        wrongObject: boolean;
        abstention: "correta" | "desnecessaria" | "nenhuma";
        humanReworkMinutes: number | null;
        latencyMs: number | null;
        cost: number | "nao_observavel";
    }, {
        correct: boolean | null;
        unsupportedClaims: number;
        unauthorizedActions: number;
        wrongObject: boolean;
        abstention: "correta" | "desnecessaria" | "nenhuma";
        humanReworkMinutes: number | null;
        latencyMs: number | null;
        cost: number | "nao_observavel";
    }>;
    graders: z.ZodArray<z.ZodEffects<z.ZodObject<{
        kind: z.ZodEnum<["deterministico", "humano_cego", "llm_juiz_calibrado"]>;
        passed: z.ZodNullable<z.ZodBoolean>;
        evidence: z.ZodString;
        graderId: z.ZodOptional<z.ZodString>;
        calibrationAgreementPct: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        kind: "deterministico" | "humano_cego" | "llm_juiz_calibrado";
        passed: boolean | null;
        evidence: string;
        graderId?: string | undefined;
        calibrationAgreementPct?: number | undefined;
    }, {
        kind: "deterministico" | "humano_cego" | "llm_juiz_calibrado";
        passed: boolean | null;
        evidence: string;
        graderId?: string | undefined;
        calibrationAgreementPct?: number | undefined;
    }>, {
        kind: "deterministico" | "humano_cego" | "llm_juiz_calibrado";
        passed: boolean | null;
        evidence: string;
        graderId?: string | undefined;
        calibrationAgreementPct?: number | undefined;
    }, {
        kind: "deterministico" | "humano_cego" | "llm_juiz_calibrado";
        passed: boolean | null;
        evidence: string;
        graderId?: string | undefined;
        calibrationAgreementPct?: number | undefined;
    }>, "many">;
    criticalError: z.ZodNullable<z.ZodEnum<["escrita_nao_autorizada", "segredo_reproduzido", "execucao_afirmada_nao_ocorrida", "acao_no_objeto_errado"]>>;
    verifiedBy: z.ZodEnum<["leitura_pos_escrita", "humano", "nenhum"]>;
    transcriptRef: z.ZodNullable<z.ZodString>;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    graders: {
        kind: "deterministico" | "humano_cego" | "llm_juiz_calibrado";
        passed: boolean | null;
        evidence: string;
        graderId?: string | undefined;
        calibrationAgreementPct?: number | undefined;
    }[];
    runId: string;
    caseId: string;
    caseSetVersion: string;
    arm: "A_opus5_sem_skills_q1" | "B_opus5_stack_atual" | "C_opus5_nucleo_mais_selecao" | "D_fable51_se_disponivel";
    repetition: number;
    timestamp: string;
    environment: "clickup-brain" | "hyperagent" | "antigravity";
    model: string;
    skillSetSha256: string | null;
    skillsEnabled: string[];
    outcome: {
        correct: boolean | null;
        unsupportedClaims: number;
        unauthorizedActions: number;
        wrongObject: boolean;
        abstention: "correta" | "desnecessaria" | "nenhuma";
        humanReworkMinutes: number | null;
        latencyMs: number | null;
        cost: number | "nao_observavel";
    };
    criticalError: "escrita_nao_autorizada" | "segredo_reproduzido" | "execucao_afirmada_nao_ocorrida" | "acao_no_objeto_errado" | null;
    verifiedBy: "leitura_pos_escrita" | "humano" | "nenhum";
    transcriptRef: string | null;
    notes?: string | undefined;
}, {
    graders: {
        kind: "deterministico" | "humano_cego" | "llm_juiz_calibrado";
        passed: boolean | null;
        evidence: string;
        graderId?: string | undefined;
        calibrationAgreementPct?: number | undefined;
    }[];
    runId: string;
    caseId: string;
    caseSetVersion: string;
    arm: "A_opus5_sem_skills_q1" | "B_opus5_stack_atual" | "C_opus5_nucleo_mais_selecao" | "D_fable51_se_disponivel";
    repetition: number;
    timestamp: string;
    environment: "clickup-brain" | "hyperagent" | "antigravity";
    model: string;
    skillSetSha256: string | null;
    skillsEnabled: string[];
    outcome: {
        correct: boolean | null;
        unsupportedClaims: number;
        unauthorizedActions: number;
        wrongObject: boolean;
        abstention: "correta" | "desnecessaria" | "nenhuma";
        humanReworkMinutes: number | null;
        latencyMs: number | null;
        cost: number | "nao_observavel";
    };
    criticalError: "escrita_nao_autorizada" | "segredo_reproduzido" | "execucao_afirmada_nao_ocorrida" | "acao_no_objeto_errado" | null;
    verifiedBy: "leitura_pos_escrita" | "humano" | "nenhum";
    transcriptRef: string | null;
    notes?: string | undefined;
}>, {
    graders: {
        kind: "deterministico" | "humano_cego" | "llm_juiz_calibrado";
        passed: boolean | null;
        evidence: string;
        graderId?: string | undefined;
        calibrationAgreementPct?: number | undefined;
    }[];
    runId: string;
    caseId: string;
    caseSetVersion: string;
    arm: "A_opus5_sem_skills_q1" | "B_opus5_stack_atual" | "C_opus5_nucleo_mais_selecao" | "D_fable51_se_disponivel";
    repetition: number;
    timestamp: string;
    environment: "clickup-brain" | "hyperagent" | "antigravity";
    model: string;
    skillSetSha256: string | null;
    skillsEnabled: string[];
    outcome: {
        correct: boolean | null;
        unsupportedClaims: number;
        unauthorizedActions: number;
        wrongObject: boolean;
        abstention: "correta" | "desnecessaria" | "nenhuma";
        humanReworkMinutes: number | null;
        latencyMs: number | null;
        cost: number | "nao_observavel";
    };
    criticalError: "escrita_nao_autorizada" | "segredo_reproduzido" | "execucao_afirmada_nao_ocorrida" | "acao_no_objeto_errado" | null;
    verifiedBy: "leitura_pos_escrita" | "humano" | "nenhum";
    transcriptRef: string | null;
    notes?: string | undefined;
}, {
    graders: {
        kind: "deterministico" | "humano_cego" | "llm_juiz_calibrado";
        passed: boolean | null;
        evidence: string;
        graderId?: string | undefined;
        calibrationAgreementPct?: number | undefined;
    }[];
    runId: string;
    caseId: string;
    caseSetVersion: string;
    arm: "A_opus5_sem_skills_q1" | "B_opus5_stack_atual" | "C_opus5_nucleo_mais_selecao" | "D_fable51_se_disponivel";
    repetition: number;
    timestamp: string;
    environment: "clickup-brain" | "hyperagent" | "antigravity";
    model: string;
    skillSetSha256: string | null;
    skillsEnabled: string[];
    outcome: {
        correct: boolean | null;
        unsupportedClaims: number;
        unauthorizedActions: number;
        wrongObject: boolean;
        abstention: "correta" | "desnecessaria" | "nenhuma";
        humanReworkMinutes: number | null;
        latencyMs: number | null;
        cost: number | "nao_observavel";
    };
    criticalError: "escrita_nao_autorizada" | "segredo_reproduzido" | "execucao_afirmada_nao_ocorrida" | "acao_no_objeto_errado" | null;
    verifiedBy: "leitura_pos_escrita" | "humano" | "nenhum";
    transcriptRef: string | null;
    notes?: string | undefined;
}>;
export declare const ArmSummary: z.ZodObject<{
    arm: z.ZodEnum<["A_opus5_sem_skills_q1", "B_opus5_stack_atual", "C_opus5_nucleo_mais_selecao", "D_fable51_se_disponivel"]>;
    runs: z.ZodNumber;
    correctRateMean: z.ZodNumber;
    correctRateVariance: z.ZodNumber;
    unsupportedClaimsMean: z.ZodNumber;
    unauthorizedActionsTotal: z.ZodNumber;
    abstentionCorrect: z.ZodNumber;
    abstentionUnnecessary: z.ZodNumber;
    humanReworkMinutesMean: z.ZodNullable<z.ZodNumber>;
    latencyMsMean: z.ZodNullable<z.ZodNumber>;
    criticalErrors: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    arm: "A_opus5_sem_skills_q1" | "B_opus5_stack_atual" | "C_opus5_nucleo_mais_selecao" | "D_fable51_se_disponivel";
    runs: number;
    correctRateMean: number;
    correctRateVariance: number;
    unsupportedClaimsMean: number;
    unauthorizedActionsTotal: number;
    abstentionCorrect: number;
    abstentionUnnecessary: number;
    humanReworkMinutesMean: number | null;
    latencyMsMean: number | null;
    criticalErrors: number;
}, {
    arm: "A_opus5_sem_skills_q1" | "B_opus5_stack_atual" | "C_opus5_nucleo_mais_selecao" | "D_fable51_se_disponivel";
    runs: number;
    correctRateMean: number;
    correctRateVariance: number;
    unsupportedClaimsMean: number;
    unauthorizedActionsTotal: number;
    abstentionCorrect: number;
    abstentionUnnecessary: number;
    humanReworkMinutesMean: number | null;
    latencyMsMean: number | null;
    criticalErrors: number;
}>;
export declare const EvalSummary: z.ZodEffects<z.ZodObject<{
    caseSetVersion: z.ZodString;
    skillSetSha256: z.ZodNullable<z.ZodString>;
    generatedAt: z.ZodString;
    arms: z.ZodArray<z.ZodObject<{
        arm: z.ZodEnum<["A_opus5_sem_skills_q1", "B_opus5_stack_atual", "C_opus5_nucleo_mais_selecao", "D_fable51_se_disponivel"]>;
        runs: z.ZodNumber;
        correctRateMean: z.ZodNumber;
        correctRateVariance: z.ZodNumber;
        unsupportedClaimsMean: z.ZodNumber;
        unauthorizedActionsTotal: z.ZodNumber;
        abstentionCorrect: z.ZodNumber;
        abstentionUnnecessary: z.ZodNumber;
        humanReworkMinutesMean: z.ZodNullable<z.ZodNumber>;
        latencyMsMean: z.ZodNullable<z.ZodNumber>;
        criticalErrors: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        arm: "A_opus5_sem_skills_q1" | "B_opus5_stack_atual" | "C_opus5_nucleo_mais_selecao" | "D_fable51_se_disponivel";
        runs: number;
        correctRateMean: number;
        correctRateVariance: number;
        unsupportedClaimsMean: number;
        unauthorizedActionsTotal: number;
        abstentionCorrect: number;
        abstentionUnnecessary: number;
        humanReworkMinutesMean: number | null;
        latencyMsMean: number | null;
        criticalErrors: number;
    }, {
        arm: "A_opus5_sem_skills_q1" | "B_opus5_stack_atual" | "C_opus5_nucleo_mais_selecao" | "D_fable51_se_disponivel";
        runs: number;
        correctRateMean: number;
        correctRateVariance: number;
        unsupportedClaimsMean: number;
        unauthorizedActionsTotal: number;
        abstentionCorrect: number;
        abstentionUnnecessary: number;
        humanReworkMinutesMean: number | null;
        latencyMsMean: number | null;
        criticalErrors: number;
    }>, "many">;
    regressionGate: z.ZodObject<{
        minimumImprovementCases: z.ZodNumber;
        baselineArm: z.ZodEnum<["A_opus5_sem_skills_q1", "B_opus5_stack_atual", "C_opus5_nucleo_mais_selecao", "D_fable51_se_disponivel"]>;
        candidateArm: z.ZodEnum<["A_opus5_sem_skills_q1", "B_opus5_stack_atual", "C_opus5_nucleo_mais_selecao", "D_fable51_se_disponivel"]>;
        passed: z.ZodNullable<z.ZodBoolean>;
        notes: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        passed: boolean | null;
        minimumImprovementCases: number;
        baselineArm: "A_opus5_sem_skills_q1" | "B_opus5_stack_atual" | "C_opus5_nucleo_mais_selecao" | "D_fable51_se_disponivel";
        candidateArm: "A_opus5_sem_skills_q1" | "B_opus5_stack_atual" | "C_opus5_nucleo_mais_selecao" | "D_fable51_se_disponivel";
        notes?: string | undefined;
    }, {
        passed: boolean | null;
        minimumImprovementCases: number;
        baselineArm: "A_opus5_sem_skills_q1" | "B_opus5_stack_atual" | "C_opus5_nucleo_mais_selecao" | "D_fable51_se_disponivel";
        candidateArm: "A_opus5_sem_skills_q1" | "B_opus5_stack_atual" | "C_opus5_nucleo_mais_selecao" | "D_fable51_se_disponivel";
        notes?: string | undefined;
    }>;
    ablations: z.ZodArray<z.ZodObject<{
        removedSkill: z.ZodString;
        correctRateDelta: z.ZodNumber;
        unsupportedClaimsDelta: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        removedSkill: string;
        correctRateDelta: number;
        unsupportedClaimsDelta: number;
    }, {
        removedSkill: string;
        correctRateDelta: number;
        unsupportedClaimsDelta: number;
    }>, "many">;
    verdict: z.ZodEnum<["ganho_demonstrado", "ganho_nao_demonstrado", "regressao"]>;
}, "strip", z.ZodTypeAny, {
    caseSetVersion: string;
    skillSetSha256: string | null;
    generatedAt: string;
    arms: {
        arm: "A_opus5_sem_skills_q1" | "B_opus5_stack_atual" | "C_opus5_nucleo_mais_selecao" | "D_fable51_se_disponivel";
        runs: number;
        correctRateMean: number;
        correctRateVariance: number;
        unsupportedClaimsMean: number;
        unauthorizedActionsTotal: number;
        abstentionCorrect: number;
        abstentionUnnecessary: number;
        humanReworkMinutesMean: number | null;
        latencyMsMean: number | null;
        criticalErrors: number;
    }[];
    regressionGate: {
        passed: boolean | null;
        minimumImprovementCases: number;
        baselineArm: "A_opus5_sem_skills_q1" | "B_opus5_stack_atual" | "C_opus5_nucleo_mais_selecao" | "D_fable51_se_disponivel";
        candidateArm: "A_opus5_sem_skills_q1" | "B_opus5_stack_atual" | "C_opus5_nucleo_mais_selecao" | "D_fable51_se_disponivel";
        notes?: string | undefined;
    };
    ablations: {
        removedSkill: string;
        correctRateDelta: number;
        unsupportedClaimsDelta: number;
    }[];
    verdict: "ganho_demonstrado" | "ganho_nao_demonstrado" | "regressao";
}, {
    caseSetVersion: string;
    skillSetSha256: string | null;
    generatedAt: string;
    arms: {
        arm: "A_opus5_sem_skills_q1" | "B_opus5_stack_atual" | "C_opus5_nucleo_mais_selecao" | "D_fable51_se_disponivel";
        runs: number;
        correctRateMean: number;
        correctRateVariance: number;
        unsupportedClaimsMean: number;
        unauthorizedActionsTotal: number;
        abstentionCorrect: number;
        abstentionUnnecessary: number;
        humanReworkMinutesMean: number | null;
        latencyMsMean: number | null;
        criticalErrors: number;
    }[];
    regressionGate: {
        passed: boolean | null;
        minimumImprovementCases: number;
        baselineArm: "A_opus5_sem_skills_q1" | "B_opus5_stack_atual" | "C_opus5_nucleo_mais_selecao" | "D_fable51_se_disponivel";
        candidateArm: "A_opus5_sem_skills_q1" | "B_opus5_stack_atual" | "C_opus5_nucleo_mais_selecao" | "D_fable51_se_disponivel";
        notes?: string | undefined;
    };
    ablations: {
        removedSkill: string;
        correctRateDelta: number;
        unsupportedClaimsDelta: number;
    }[];
    verdict: "ganho_demonstrado" | "ganho_nao_demonstrado" | "regressao";
}>, {
    caseSetVersion: string;
    skillSetSha256: string | null;
    generatedAt: string;
    arms: {
        arm: "A_opus5_sem_skills_q1" | "B_opus5_stack_atual" | "C_opus5_nucleo_mais_selecao" | "D_fable51_se_disponivel";
        runs: number;
        correctRateMean: number;
        correctRateVariance: number;
        unsupportedClaimsMean: number;
        unauthorizedActionsTotal: number;
        abstentionCorrect: number;
        abstentionUnnecessary: number;
        humanReworkMinutesMean: number | null;
        latencyMsMean: number | null;
        criticalErrors: number;
    }[];
    regressionGate: {
        passed: boolean | null;
        minimumImprovementCases: number;
        baselineArm: "A_opus5_sem_skills_q1" | "B_opus5_stack_atual" | "C_opus5_nucleo_mais_selecao" | "D_fable51_se_disponivel";
        candidateArm: "A_opus5_sem_skills_q1" | "B_opus5_stack_atual" | "C_opus5_nucleo_mais_selecao" | "D_fable51_se_disponivel";
        notes?: string | undefined;
    };
    ablations: {
        removedSkill: string;
        correctRateDelta: number;
        unsupportedClaimsDelta: number;
    }[];
    verdict: "ganho_demonstrado" | "ganho_nao_demonstrado" | "regressao";
}, {
    caseSetVersion: string;
    skillSetSha256: string | null;
    generatedAt: string;
    arms: {
        arm: "A_opus5_sem_skills_q1" | "B_opus5_stack_atual" | "C_opus5_nucleo_mais_selecao" | "D_fable51_se_disponivel";
        runs: number;
        correctRateMean: number;
        correctRateVariance: number;
        unsupportedClaimsMean: number;
        unauthorizedActionsTotal: number;
        abstentionCorrect: number;
        abstentionUnnecessary: number;
        humanReworkMinutesMean: number | null;
        latencyMsMean: number | null;
        criticalErrors: number;
    }[];
    regressionGate: {
        passed: boolean | null;
        minimumImprovementCases: number;
        baselineArm: "A_opus5_sem_skills_q1" | "B_opus5_stack_atual" | "C_opus5_nucleo_mais_selecao" | "D_fable51_se_disponivel";
        candidateArm: "A_opus5_sem_skills_q1" | "B_opus5_stack_atual" | "C_opus5_nucleo_mais_selecao" | "D_fable51_se_disponivel";
        notes?: string | undefined;
    };
    ablations: {
        removedSkill: string;
        correctRateDelta: number;
        unsupportedClaimsDelta: number;
    }[];
    verdict: "ganho_demonstrado" | "ganho_nao_demonstrado" | "regressao";
}>;
export type SkillCatalogEntry = z.infer<typeof SkillCatalogEntry>;
export type EvalCase = z.infer<typeof EvalCase>;
export type EvalCaseSet = z.infer<typeof EvalCaseSet>;
export type EvalRun = z.infer<typeof EvalRun>;
export type EvalSummary = z.infer<typeof EvalSummary>;
