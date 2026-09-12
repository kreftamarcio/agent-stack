---
name: anti-hallucination-context-drift-sentinel
description: "Sentinela de prevenção de deriva de contexto em sessões de diálogo longas que protege premissas e acordos previamente firmados."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-context-drift-sentinel/SKILL.md
license: MIT
---

# Anti Hallucination Context Drift Sentinel

Rastreia o estado mental da conversa e detecta quando turnos recentes esquecem ou distorcem fatos estabelecidos no início.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Negociações longas, sessões de troubleshooting complexas e suporte contínuo de múltiplos turnos.
- **Quando Recusar:** Consultas pontuais single-turn sem histórico de conversa.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationContextDriftSentinelInputSchema = z.object({
  currentTurnResponse: z.string(),
  sessionInvariants: z.array(z.object({
    key: z.string(),
    establishedFact: z.string(),
    turnEstablished: z.number().int()
  }))
}).strict();

export const AntiHallucinationContextDriftSentinelOutputSchema = z.object({
  driftDetected: z.boolean(),
  violatedInvariants: z.array(z.string()),
  safeTurnResponse: z.string()
}).strict();

export type TAntiHallucinationContextDriftSentinelInput = z.infer<typeof AntiHallucinationContextDriftSentinelInputSchema>;
export type TAntiHallucinationContextDriftSentinelOutput = z.infer<typeof AntiHallucinationContextDriftSentinelOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Carrega a lista de invariantes estabelecidos nos turnos anteriores.
2. Compara a resposta gerada no turno corrente contra cada invariante.
3. Se a resposta violar ou contradizer um fato já acordado, sinaliza deriva de contexto.
4. Restaura a premissa canônica antes de exibir ao usuário.

## 4. Guardrails & Invariantes de Segurança
Fatos estabelecidos com status de invariante não podem ser sobrescritos sem revogação explícita do usuário.
