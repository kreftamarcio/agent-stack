---
name: quality-deterministic-seed-test-suite-runner
description: "Padronização de sementes determinísticas para testes com geração pseudo-aleatória reproduzível."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-deterministic-seed-test-suite-runner/SKILL.md
license: MIT
---

# Quality Deterministic Seed Test Suite Runner

Controla a semente inicial de geradores de números pseudo-aleatórios permitindo que suítes de teste estocásticas sejam reproduzidas de forma exata e determinística quando ocorre uma falha.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Testes com fixtures geradas dinamicamente, algoritmos genéticos e simulações probabilísticas.
- **Quando Recusar:** Geração de chaves criptográficas em ambientes reais que exigem entropia de CSPRNG verdadeira.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityDeterministicSeedTestSuiteRunnerInputSchema = z.object({
  masterSeedValue: z.number().int().positive(),
  testSuiteScope: z.string()
}).strict();

export const QualityDeterministicSeedTestSuiteRunnerOutputSchema = z.object({
  seedApplied: z.number().int().positive(),
  deterministicReplayPossible: z.boolean(),
  suiteExecutionLog: z.string()
}).strict();

export type TQualityDeterministicSeedTestSuiteRunnerInput = z.infer<typeof QualityDeterministicSeedTestSuiteRunnerInputSchema>;
export type TQualityDeterministicSeedTestSuiteRunnerOutput = z.infer<typeof QualityDeterministicSeedTestSuiteRunnerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Define a semente inicial global do gerador pseudo-aleatório no início do ciclo de testes.
2. Imprime a semente utilizada no cabeçalho do log do CI para permitir reprodução local idêntica.
3. Executa os testes parametrizados com garantia de ordem e valores de entrada reproduzíveis.
4. Permite passar uma semente específica via flag para depurar falhas isoladas ocorridas no CI.

## 4. Guardrails & Invariantes de Segurança
Sempre exibir a semente nos relatórios de falha para assegurar a auditabilidade da reprodução do bug.
