---
name: quality-subprocess-exit-code-invariant-validator
description: "Validação estrita de códigos de saída, buffers de erro padrão (stderr) e limites de tempo em processos externos."
domain: quality
status: unverified
source_repo: kreftamarcio/q1-agent-stack@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-subprocess-exit-code-invariant-validator/SKILL.md
license: MIT
---

# Quality Subprocess Exit Code Invariant Validator

Garante que ferramentas CLI e processos subordinados executados em esteiras de automação encerrem com código zero e capturem qualquer saída em stderr para diagnóstico rastreável.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Wrappers de CLI, ferramentas de compilação, formatadores de código e tarefas acionadas por script.
- **Quando Recusar:** Comandos interativos contínuos concebidos para aguardar entrada humana via TTY indefinidamente.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualitySubprocessExitCodeInvariantValidatorInputSchema = z.object({
  commandExecuted: z.string(),
  exitCode: z.number().int(),
  stdoutBuffer: z.string(),
  stderrBuffer: z.string(),
  executionTimeMs: z.number().nonnegative()
}).strict();

export const QualitySubprocessExitCodeInvariantValidatorOutputSchema = z.object({
  isSuccess: z.boolean(),
  exitCodeValid: z.boolean(),
  diagnosticsLogged: z.boolean(),
  errorSummary: z.string().optional()
}).strict();

export type TQualitySubprocessExitCodeInvariantValidatorInput = z.infer<typeof QualitySubprocessExitCodeInvariantValidatorInputSchema>;
export type TQualitySubprocessExitCodeInvariantValidatorOutput = z.infer<typeof QualitySubprocessExitCodeInvariantValidatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Verifica se o código de retorno é exatamente 0 para operações de sucesso.
2. Se o código for diferente de zero, examina o buffer stderr extraindo a mensagem de falha da causa raiz.
3. Formata os logs em estrutura padronizada com tempo decorrido e carimbo de data/hora.
4. Interrompe a esteira imediatamente (fail-closed) sem mascarar a falha em caso de erro.

## 4. Guardrails & Invariantes de Segurança
Nunca ignorar silenciosamente códigos de saída diferentes de zero sem tratamento defensivo comprovado.
