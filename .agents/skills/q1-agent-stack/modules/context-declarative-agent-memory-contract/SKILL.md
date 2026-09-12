---
name: context-declarative-agent-memory-contract
description: "Contrato declarativo de estado e variáveis de memória imutáveis entre invocações de subagentes."
domain: context
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-declarative-agent-memory-contract/SKILL.md
license: MIT
---

# Context Declarative Agent Memory Contract

Define interfaces e schemas tipados estritos para cada campo persistido na memória de longo prazo do agente, impedindo contaminação de tipos dinâmicos.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sistemas de agentes modulares com persistência de estado em Redis, PostgreSQL ou arquivos de sessão.
- **Quando Recusar:** Scripts efêmeros que rodam em memória de processo única sem persistência de variáveis.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextDeclarativeAgentMemoryContractInputSchema = z.object({
  agentRole: z.string(),
  memoryStatePayload: z.record(z.any()),
  schemaVersion: z.string().default("1.0.0")
}).strict();

export const ContextDeclarativeAgentMemoryContractOutputSchema = z.object({
  isValidMemoryContract: z.boolean(),
  validatedState: z.record(z.any()),
  schemaComplianceErrors: z.array(z.string())

}).strict();

export type TContextDeclarativeAgentMemoryContractInput = z.infer<typeof ContextDeclarativeAgentMemoryContractInputSchema>;
export type TContextDeclarativeAgentMemoryContractOutput = z.infer<typeof ContextDeclarativeAgentMemoryContractOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Carrega a especificação de schema tipada declarativa associada ao papel do agente.
2. Valida o payload de memória contra as regras de tipagem proibindo atributos adicionais não mapeados.
3. Congela o estado validado como imutável (Object.freeze) antes de transmitir para o armazenamento.
4. Emite confirmação de conformidade de contrato de estado para o orquestrador.

## 4. Guardrails & Invariantes de Segurança
Rejeitar qualquer gravação em memória que viole os tipos declarados ou introduza campos não tipados.
