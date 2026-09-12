---
name: mlops-inference-payload-pii-tokenization-scrubber
description: "Detecção, anonimização e tokenização de dados pessoais sensíveis (PII) em payloads de inferência e logs de auditoria de IA."
domain: mlops
status: unverified
source_repo: kreftamarcio/q1-agent-stack@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-inference-payload-pii-tokenization-scrubber/SKILL.md
license: MIT
---

# Mlops Inference Payload Pii Tokenization Scrubber

Identifica CPFs, números de cartão de crédito, e-mails e registros médicos nos prompts e os substitui por tokens anônimos irreversíveis nos logs.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sistemas de IA corporativos em conformidade estrita com LGPD e GDPR.
- **Quando Recusar:** Processamento de dados totalmente sintéticos desprovidos de vínculo com pessoas reais.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsInferencePayloadPiiTokenizationScrubberInputSchema = z.object({
  rawPayloadText: z.string(),
  anonymizationPolicy: z.enum(["MASK", "HASH_TOKEN", "REDACT"]).default("HASH_TOKEN")
}).strict();

export const MlopsInferencePayloadPiiTokenizationScrubberOutputSchema = z.object({
  scrubbedText: z.string(),
  detectedEntitiesCount: z.number().int().nonnegative(),
  detectedTypes: z.array(z.string()),
  isSafeForLogging: z.boolean()
}).strict();

export type TMlopsInferencePayloadPiiTokenizationScrubberInput = z.infer<typeof MlopsInferencePayloadPiiTokenizationScrubberInputSchema>;
export type TMlopsInferencePayloadPiiTokenizationScrubberOutput = z.infer<typeof MlopsInferencePayloadPiiTokenizationScrubberOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Executa regex determinísticos e modelo de NER treinado em entidades sensíveis.
2. Localiza as coordenadas de cada menção a dados identificáveis.
3. Substitui os valores sensíveis pelo token anônimo formatado conforme a política.
4. Libera o texto sanitizado para armazenamento seguro de telemetria.

## 4. Guardrails & Invariantes de Segurança
Proibido gravar payloads com dados sensíveis sem higienização nos logs de produção.
