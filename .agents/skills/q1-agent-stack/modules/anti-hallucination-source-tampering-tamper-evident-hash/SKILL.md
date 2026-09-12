---
name: anti-hallucination-source-tampering-tamper-evident-hash
description: "Selagem criptográfica de fontes de evidência com verificação de integridade antes da injeção no prompt de contexto."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-source-tampering-tamper-evident-hash/SKILL.md
license: MIT
---

# Anti Hallucination Source Tampering Tamper Evident Hash

Calcula HMAC/SHA-256 no momento da captura e revalida o hash antes de enviar ao modelo, impedindo injeções de memória intermediária.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Pipelines de RAG distribuído onde os dados trafegam por múltiplos serviços e caches externos.
- **Quando Recusar:** Chamadas locais in-memory com passagem síncrona direta sem intermediários.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationSourceTamperingTamperEvidentHashInputSchema = z.object({
  rawSnippet: z.string(),
  expectedHash: z.string().regex(/^[0-9a-f]{64}$/)
}).strict();

export const AntiHallucinationSourceTamperingTamperEvidentHashOutputSchema = z.object({
  isTamperFree: z.boolean(),
  computedHash: z.string(),
  verificationTimestamp: z.string()
}).strict();

export type TAntiHallucinationSourceTamperingTamperEvidentHashInput = z.infer<typeof AntiHallucinationSourceTamperingTamperEvidentHashInputSchema>;
export type TAntiHallucinationSourceTamperingTamperEvidentHashOutput = z.infer<typeof AntiHallucinationSourceTamperingTamperEvidentHashOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Recalcula o hash criptográfico SHA-256 do snippet recebido.
2. Compara em tempo constante com o hash esperado da fonte primária.
3. Se houver discrepância de 1 bit, descarta o snippet e aciona alerta de segurança.
4. Garante que o modelo processe apenas dados íntegros e autênticos.

## 4. Guardrails & Invariantes de Segurança
Snippets com hash divergente são descartados com bloqueio imediato para prevenção de envenenamento de contexto.
