---
name: agents-tool-side-effect-rollback-compensator
description: "Registro de ações compensatórias associadas a ferramentas para reversão ordenada em caso de falha."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-tool-side-effect-rollback-compensator/SKILL.md
license: MIT
---

# Agents Tool Side Effect Rollback Compensator

Garante que toda ferramenta executada com efeitos colaterais mutáveis no ambiente registre sua contraparte de reversão em uma pilha de compensações, permitindo desfazer alterações parciais caso a tarefa seja abortada.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Operações de modificação em lote de arquivos, criação de recursos temporários em nuvem e alterações de configuração.
- **Quando Recusar:** Operações estritamente de leitura que não modifiquem qualquer estado do ambiente ou do banco de dados.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsToolSideEffectRollbackCompensatorInputSchema = z.object({
  executedActionName: z.string(),
  compensatingActionName: z.string(),
  compensatingActionArgs: z.record(z.unknown()),
  rollbackStackContext: z.array(z.record(z.unknown())).default([])
}).strict();

export const AgentsToolSideEffectRollbackCompensatorOutputSchema = z.object({
  isCompensatorRegistered: z.boolean(),
  totalCompensatorsInStack: z.number().int().positive(),
  rollbackReadySummary: z.string()
}).strict();

export type TAgentsToolSideEffectRollbackCompensatorInput = z.infer<typeof AgentsToolSideEffectRollbackCompensatorInputSchema>;
export type TAgentsToolSideEffectRollbackCompensatorOutput = z.infer<typeof AgentsToolSideEffectRollbackCompensatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Valida se a ferramenta recém-executada possui uma ação compensatória correspondente documentada.
2. Empacota a chamada de reversão com todos os parâmetros necessários para restaurar o estado prévio.
3. Insere a ação no topo da pilha de rollback da sessão seguindo a ordem LIFO (último a entrar, primeiro a sair).
4. Aciona a execução sequencial da pilha caso uma falha fatal ocorra antes da confirmação final do fluxo.

## 4. Guardrails & Invariantes de Segurança
Projetar as ações compensatórias para serem idempotentes e imunes a falhas por estado já revertido.
