---
name: context-causal-traceback-logger
description: "Gravação de trilha causal passo a passo de como cada decisão foi influenciada pelos nós de contexto."
domain: context
status: unverified
source_repo: kreftamarcio/q1-agent-stack@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-causal-traceback-logger/SKILL.md
license: MIT
---

# Context Causal Traceback Logger

Mantém uma estrutura de metadados relacionando cada trecho de código gerado aos fragmentos específicos de documentação ou requisitos que motivaram sua criação.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Auditorias de código automatizadas, revisões de arquitetura e compliance de sistemas críticos.
- **Quando Recusar:** Geração de código de protótipos descartáveis sem necessidade de justificação formal.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextCausalTracebackLoggerInputSchema = z.object({
  decisionIdentifier: z.string(),
  generatedArtifactSummary: z.string(),
  contributingContextChunkIds: z.array(z.string()).min(1)
}).strict();

export const ContextCausalTracebackLoggerOutputSchema = z.object({
  causalTraceEntry: z.record(z.any()),
  traceabilityHash: z.string().regex(/^[0-9a-f]{64}$/),
  isAuditCompliant: z.literal(true)
}).strict();

export type TContextCausalTracebackLoggerInput = z.infer<typeof ContextCausalTracebackLoggerInputSchema>;
export type TContextCausalTracebackLoggerOutput = z.infer<typeof ContextCausalTracebackLoggerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Mapeia a linha ou componente gerado com os IDs dos chunks de contexto que serviram de suporte.
2. Registra o raciocínio formal e os critérios de aceitação validados.
3. Assina a entrada da trilha com hash criptográfico SHA-256 garantindo imutabilidade.
4. Persiste a trilha causal no arquivo de governança do projeto para futura auditoria.

## 4. Guardrails & Invariantes de Segurança
Nenhuma decisão técnica relevante pode ser registrada sem pelo menos uma referência explícita ao nó de contexto de origem.
