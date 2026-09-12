---
name: anti-hallucination-out-of-domain-abstention-circuit
description: "Circuit breaker de abstenção quando a consulta de entrada cai comprovadamente fora da distribuição ou domínio de competência."
domain: anti-hallucination
status: unverified
source_repo: kreftamarcio/q1-agent-stack@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-out-of-domain-abstention-circuit/SKILL.md
license: MIT
---

# Anti Hallucination Out Of Domain Abstention Circuit

Computa a distância semântica e densidade da distribuição de treinamento/RAG para rejeitar consultas fora de domínio.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Agentes especializados (ex: agente fiscal que não deve emitir prescrições médicas).
- **Quando Recusar:** Modelos generalistas de uso irrestrito com acesso amplo à web.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationOutOfDomainAbstentionCircuitInputSchema = z.object({
  inputQuery: z.string(),
  domainCentroidDistance: z.number().nonnegative(),
  maxAllowedDistance: z.number().positive()
}).strict();

export const AntiHallucinationOutOfDomainAbstentionCircuitOutputSchema = z.object({
  isOutOfDomain: z.boolean(),
  circuitAction: z.enum(["EXECUTE", "ABSTAIN", "ESCALATE"]),
  divergenceFactor: z.number().nonnegative()
}).strict();

export type TAntiHallucinationOutOfDomainAbstentionCircuitInput = z.infer<typeof AntiHallucinationOutOfDomainAbstentionCircuitInputSchema>;
export type TAntiHallucinationOutOfDomainAbstentionCircuitOutput = z.infer<typeof AntiHallucinationOutOfDomainAbstentionCircuitOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Gera embedding da consulta e calcula distância euclidiana ou cosseno para o envelope do domínio.
2. Se a distância superar maxAllowedDistance, aciona o circuit breaker de abstenção.
3. Impede que o modelo gere alucinações por extrapolação de fronteira.
4. Redireciona a consulta para o agente ou fila especializada correspondente.

## 4. Guardrails & Invariantes de Segurança
Agentes especializados devem declarar incompetência imediatamente ao detectar consultas fora de seu escopo aprovado.
