---
name: quality-load-test-profile-generator-k6
description: "Geração automatizada de perfis de carga sintética com estágios de ramp-up, patamar (soak) e stress no k6."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-load-test-profile-generator-k6/SKILL.md
license: MIT
---

# Quality Load Test Profile Generator K6

Estrutura cenários de teste de estresse distribuído parametrizando usuários virtuais simultâneos, limites de tempo de resposta (p95, p99) e taxas de erro aceitáveis.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Homologação de performance pré-lançamento, testes de capacidade máxima e validação de dimensionamento automático.
- **Quando Recusar:** Testes funcionais de lógica interna que independem de concorrência ou volume.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityLoadTestProfileGeneratorK6InputSchema = z.object({
  targetEndpointUrl: z.string().url(),
  peakVirtualUsers: z.number().int().positive(),
  rampUpDurationMinutes: z.number().int().positive(),
  steadyStateDurationMinutes: z.number().int().positive()
}).strict();

export const QualityLoadTestProfileGeneratorK6OutputSchema = z.object({
  k6ScriptContent: z.string(),
  thresholdsDeclared: z.record(z.string()),
  targetProfileSummary: z.string()
}).strict();

export type TQualityLoadTestProfileGeneratorK6Input = z.infer<typeof QualityLoadTestProfileGeneratorK6InputSchema>;
export type TQualityLoadTestProfileGeneratorK6Output = z.infer<typeof QualityLoadTestProfileGeneratorK6OutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Define os estágios graduais de elevação de tráfego simulando o comportamento de usuários reais.
2. Configura os limites de aceitação para percentis 95 e 99 de latência e taxa máxima de erro HTTP 5xx.
3. Insere cabeçalhos de rastreabilidade para correlação de métricas no backend.
4. Exporta o script declarativo pronto para execução local ou em runners de carga distribuídos.

## 4. Guardrails & Invariantes de Segurança
Nunca apontar testes de carga máxima para ambientes compartilhados de produção sem aprovação de janela.
