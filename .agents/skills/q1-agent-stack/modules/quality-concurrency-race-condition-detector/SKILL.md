---
name: quality-concurrency-race-condition-detector
description: "Detecção sistemática de condições de corrida em memória compartilhada e acessos não sincronizados."
domain: quality
status: unverified
source_repo: kreftamarcio/q1-agent-stack@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-concurrency-race-condition-detector/SKILL.md
license: MIT
---

# Quality Concurrency Race Condition Detector

Executa blocos de código concorrente sob interleaving forçado e verificadores de sincronização para expor leituras sujas, escritas concorrentes e deadlocks sutis.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Implementações de estruturas de dados concorrentes, caches thread-safe, gerenciadores de conexões e filas.
- **Quando Recusar:** Aplicações de thread única pura sem qualquer operação assíncrona ou compartilhamento de memória.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityConcurrencyRaceConditionDetectorInputSchema = z.object({
  targetRoutineName: z.string(),
  concurrentActorsCount: z.number().int().min(2).max(50).default(10),
  operationsPerActor: z.number().int().positive().default(100)
}).strict();

export const QualityConcurrencyRaceConditionDetectorOutputSchema = z.object({
  dataRaceFound: z.boolean(),
  raceLocationStack: z.string().optional(),
  finalStateConsistent: z.boolean()
}).strict();

export type TQualityConcurrencyRaceConditionDetectorInput = z.infer<typeof QualityConcurrencyRaceConditionDetectorInputSchema>;
export type TQualityConcurrencyRaceConditionDetectorOutput = z.infer<typeof QualityConcurrencyRaceConditionDetectorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Inicializa o estado compartilhado com contadores e estruturas observáveis.
2. Dispara múltiplas rotinas simultâneas disputando escrita e leitura no mesmo recurso.
3. Aplica pausas aleatórias microscópicas (jitter) para maximizar o entrelaçamento de instruções.
4. Valida se o estado final consolidado reflete com exatidão a soma de todas as operações atômicas executadas.

## 4. Guardrails & Invariantes de Segurança
Utilizar primitivas atômicas ou travas de exclusão mútua comprovadas para qualquer variável compartilhada.
