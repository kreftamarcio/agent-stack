---
name: agents-sandboxed-repl-code-executor
description: "Execução de código Python/JavaScript em ambiente isolado com restrições de chamadas de sistema e rede."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-sandboxed-repl-code-executor/SKILL.md
license: MIT
---

# Agents Sandboxed Repl Code Executor

Permite que agentes avaliem pequenos trechos de código para cálculos matemáticos, transformações de dados ou testes rápidos em um ambiente seguro com limites rigorosos de tempo de CPU, memória e bloqueio total de rede.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Cálculos numéricos de alta precisão, processamento de expressões regulares complexas e validação de algoritmos.
- **Quando Recusar:** Aplicações de produção onde o código executado precise acessar bancos de dados externos ou APIs de rede.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsSandboxedReplCodeExecutorInputSchema = z.object({
  sourceCode: z.string(),
  programmingLanguage: z.enum(['python', 'javascript']),
  maxExecutionTimeMs: z.number().int().positive().default(5000)
}).strict();

export const AgentsSandboxedReplCodeExecutorOutputSchema = z.object({
  stdoutText: z.string(),
  stderrText: z.string(),
  exitCode: z.number().int(),
  isTerminatedByTimeout: z.boolean()
}).strict();

export type TAgentsSandboxedReplCodeExecutorInput = z.infer<typeof AgentsSandboxedReplCodeExecutorInputSchema>;
export type TAgentsSandboxedReplCodeExecutorOutput = z.infer<typeof AgentsSandboxedReplCodeExecutorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Varre o código fonte em busca de módulos e chamadas perigosas de sistema (como exec, eval, subprocess, fs).
2. Cria o contêiner efêmero ou processo sandbox com privilégios reduzidos e sistema de arquivos somente leitura.
3. Dispara a execução do interpretador controlando o consumo de tempo através de temporizador ativo.
4. Coleta os fluxos padrão de saída e erro higienizando o resultado para envio ao agente solicitante.

## 4. Guardrails & Invariantes de Segurança
Bloquear estritamente qualquer tentativa de comunicação de rede ou persistência em disco dentro do sandbox.
