---
name: security-ast-taint-analysis-dataflow
description: "Rastreamento de fluxo de manchas (taint analysis) em AST para mapeamento determinístico de fontes não confiáveis a coletores de injeção."
domain: security
status: unverified
source_repo: kreftamarcio/q1-agent-stack@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-ast-taint-analysis-dataflow/SKILL.md
license: MIT
---

# Security Ast Taint Analysis Dataflow

Inspeciona a árvore sintática abstrata (AST) traçando o caminho de propagação de entradas de rede e parâmetros de usuário até sinks perigosos de SQL, SSRF e execução de comandos.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Auditorias SAST pré-commit e verificação estática de fluxos de dados em handlers HTTP e rotas de API.
- **Quando Recusar:** Inspeção puramente dinâmica de tráfego de rede ou análise heurística de logs pós-execução.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityAstTaintAnalysisDataflowInputSchema = z.object({
  sourceNodeId: z.string(),
  sinkType: z.enum(["SQL_EXEC", "COMMAND_INJECTION", "FILE_PATH", "SSRF"]),
  astFlowPath: z.array(z.string()).min(2),
  sanitizersApplied: z.array(z.string())
}).strict();

export const SecurityAstTaintAnalysisDataflowOutputSchema = z.object({
  isVulnerable: z.boolean(),
  taintedPathTrace: z.array(z.string()),
  mitigationRecommendation: z.string(),
  confidenceScore: z.number().min(0).max(1)
}).strict();

export type TSecurityAstTaintAnalysisDataflowInput = z.infer<typeof SecurityAstTaintAnalysisDataflowInputSchema>;
export type TSecurityAstTaintAnalysisDataflowOutput = z.infer<typeof SecurityAstTaintAnalysisDataflowOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Analisa a árvore sintática abstrata identificando fontes de entrada (sources).
2. Propaga o identificador de mancha através de atribuições, chamadas e retornos.
3. Verifica se alguma função sanitizadora auditada intercepta o fluxo antes do coletor (sink).
4. Se o sink for alcançado sem sanitização estrita, emite relatório de vulnerabilidade com rastreio exato.

## 4. Guardrails & Invariantes de Segurança
Proibido classificar fluxo como seguro se a sanitização for baseada apenas em regex permissivo.
