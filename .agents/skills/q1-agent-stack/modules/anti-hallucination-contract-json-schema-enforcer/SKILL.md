---
name: anti-hallucination-contract-json-schema-enforcer
description: "Validação estrita de contratos Zod e JSON Schema em tempo real prevenindo geração de campos fantasmas e tipos corrompidos."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-contract-json-schema-enforcer/SKILL.md
license: MIT
---

# Anti Hallucination Contract Json Schema Enforcer

Aplica interceptador fail-closed que rejeita qualquer saída de modelo que contenha chaves adicionais não declaradas no schema.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Saídas estruturadas (tool-calls, JSON mode, APIs de backend automatizadas).
- **Quando Recusar:** Geração de texto livre não estruturado.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationContractJsonSchemaEnforcerInputSchema = z.object({
  rawJsonResponse: z.string(),
  expectedSchemaJson: z.string()
}).strict();

export const AntiHallucinationContractJsonSchemaEnforcerOutputSchema = z.object({
  isValid: z.boolean(),
  validatedPayload: z.record(z.any()).nullable(),
  schemaErrors: z.array(z.string())
}).strict();

export type TAntiHallucinationContractJsonSchemaEnforcerInput = z.infer<typeof AntiHallucinationContractJsonSchemaEnforcerInputSchema>;
export type TAntiHallucinationContractJsonSchemaEnforcerOutput = z.infer<typeof AntiHallucinationContractJsonSchemaEnforcerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Executa parsing JSON com validação sintática estrita.
2. Valida contra o schema de destino com política .strict() ativa.
3. Em caso de erro de tipo ou presença de chaves espúrias, captura lista detalhada de falhas.
4. Dispara retry ou aciona fallback determinístico.

## 4. Guardrails & Invariantes de Segurança
Nenhuma saída estruturada com campos desconhecidos pode passar para execução a jusante.
