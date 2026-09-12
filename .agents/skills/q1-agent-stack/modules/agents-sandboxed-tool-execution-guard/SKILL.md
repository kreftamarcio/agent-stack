---
name: agents-sandboxed-tool-execution-guard
description: "Execução isolada de chamadas de ferramentas com controle de timeout, limites de memória e restrições de permissão."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-sandboxed-tool-execution-guard/SKILL.md
license: MIT
---

# Agents Sandboxed Tool Execution Guard

Envolve a invocação de ferramentas externas em uma camada de proteção controlada, interceptando saídas excessivas, monitorando o tempo de resposta e isolando falhas para impedir que ferramentas defeituosas travem o agente.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Invocação de scripts de usuário, interpretadores de código, ferramentas de rede e chamadas de subprocessos.
- **Quando Recusar:** Funções puras e utilitários embutidos na memória do processo que já possuem garantia de término.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsSandboxedToolExecutionGuardInputSchema = z.object({
  toolName: z.string(),
  toolArguments: z.record(z.unknown()),
  timeoutMs: z.number().int().positive().default(10000),
  maxOutputSizeBytes: z.number().int().positive().default(1048576)
}).strict();

export const AgentsSandboxedToolExecutionGuardOutputSchema = z.object({
  executionStatus: z.enum(['SUCCESS', 'TIMEOUT', 'SIZE_EXCEEDED', 'ERROR']),
  capturedOutput: z.string(),
  durationMs: z.number().int().nonnegative()
}).strict();

export type TAgentsSandboxedToolExecutionGuardInput = z.infer<typeof AgentsSandboxedToolExecutionGuardInputSchema>;
export type TAgentsSandboxedToolExecutionGuardOutput = z.infer<typeof AgentsSandboxedToolExecutionGuardOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Valida os argumentos da ferramenta contra o schema contratual tipado correspondente.
2. Inicia a execução em processo filho ou contexto isolado ativando temporizador de interrupção forçada.
3. Monitora o volume de bytes emitidos pelo fluxo de saída truncando caso o teto seja atingido.
4. Retorna a resposta higienizada ou o código de erro para o ciclo de decisão do agente.

## 4. Guardrails & Invariantes de Segurança
Encerrar forçadamente o processo (SIGKILL) se a ferramenta não responder dentro do tempo limite estipulado.
