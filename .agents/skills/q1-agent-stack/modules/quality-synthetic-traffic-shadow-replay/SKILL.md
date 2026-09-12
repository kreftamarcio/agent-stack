---
name: quality-synthetic-traffic-shadow-replay
description: "Reexecução em sombra (shadowing) de tráfego produtivo real contra novos serviços em homologação."
domain: quality
status: unverified
source_repo: kreftamarcio/q1-agent-stack@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-synthetic-traffic-shadow-replay/SKILL.md
license: MIT
---

# Quality Synthetic Traffic Shadow Replay

Duplica requisições HTTP assincronamente da produção para o novo ambiente sem afetar o usuário final, comparando latência, status de resposta e conformidade de dados.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Lançamento de novas arquiteturas de backend, migração de bancos de dados e testes de carga em condições reais.
- **Quando Recusar:** Requisições com mutação de estado destrutivo (pagamentos, disparos de SMS) sem mecanismo de sandbox seguro.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualitySyntheticTrafficShadowReplayInputSchema = z.object({
  productionTrafficSampleRate: z.number().min(0.01).max(1.0).default(0.1),
  shadowServiceUrl: z.string().url(),
  compareResponseBodies: z.boolean().default(true)
}).strict();

export const QualitySyntheticTrafficShadowReplayOutputSchema = z.object({
  totalShadowedRequests: z.number().int().positive(),
  errorRateDeltaPercent: z.number(),
  latencyDeltaP99Ms: z.number(),
  payloadDivergenceRate: z.number().min(0).max(1)
}).strict();

export type TQualitySyntheticTrafficShadowReplayInput = z.infer<typeof QualitySyntheticTrafficShadowReplayInputSchema>;
export type TQualitySyntheticTrafficShadowReplayOutput = z.infer<typeof QualitySyntheticTrafficShadowReplayOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Captura uma fração configurada do tráfego real de leitura na camada de roteamento.
2. Encaminha a cópia da requisição em segundo plano para o serviço de teste sem aguardar o retorno.
3. Compara o código de status e o corpo da resposta com o resultado emitido pela produção.
4. Agrega estatísticas de divergência e latência alertando sobre inconsistências comportamentais.

## 4. Guardrails & Invariantes de Segurança
Garantir sanitização de dados sensíveis e desativar qualquer efeito colateral em transações de escrita durante o shadow.
