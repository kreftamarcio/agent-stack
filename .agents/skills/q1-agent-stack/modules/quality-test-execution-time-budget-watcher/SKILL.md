---
name: quality-test-execution-time-budget-watcher
description: "Monitoramento de orçamento de tempo de execução por teste com interrupção automática de suítes lentas."
domain: quality
status: unverified
source_repo: kreftamarcio/q1-agent-stack@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-test-execution-time-budget-watcher/SKILL.md
license: MIT
---

# Quality Test Execution Time Budget Watcher

Mede a duração individual de cada caso de teste em milissegundos, alertando ou falhando a suíte quando testes unitários ultrapassam limites de velocidade aceitáveis.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Manutenção de pipelines de CI rápidos e ágeis com feedback contínuo em menos de 5 minutos.
- **Quando Recusar:** Testes de carga de longa duração planejados especificamente para estresse contínuo.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityTestExecutionTimeBudgetWatcherInputSchema = z.object({
  testDurationsMap: z.record(z.number()),
  maxAllowedPerUnitTestMs: z.number().int().positive().default(200)
}).strict();

export const QualityTestExecutionTimeBudgetWatcherOutputSchema = z.object({
  slowTestsList: z.array(z.object({ testName: z.string(), durationMs: z.number() })),
  budgetExceeded: z.boolean(),
  averageDurationMs: z.number()
}).strict();

export type TQualityTestExecutionTimeBudgetWatcherInput = z.infer<typeof QualityTestExecutionTimeBudgetWatcherInputSchema>;
export type TQualityTestExecutionTimeBudgetWatcherOutput = z.infer<typeof QualityTestExecutionTimeBudgetWatcherOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Coleta o tempo de execução reportado pelo motor de testes para cada asserção executada.
2. Compara a duração com o limite máximo configurado para testes unitários rápidos.
3. Identifica testes que estão realizando I/O de disco oculto ou conexões reais de rede desnecessárias.
4. Emite alerta de lentidão orientando o desenvolvedor a utilizar mocks ou isolamento adequado.

## 4. Guardrails & Invariantes de Segurança
Testes unitários não devem ultrapassar 500ms sob hipótese alguma para manter a agilidade da equipe.
