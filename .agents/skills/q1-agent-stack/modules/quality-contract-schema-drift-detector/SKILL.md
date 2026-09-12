---
name: quality-contract-schema-drift-detector
description: "Detecção proativa de divergências e breaking changes entre definições de esquemas de API e payloads de produção."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-contract-schema-drift-detector/SKILL.md
license: MIT
---

# Quality Contract Schema Drift Detector

Monitora e valida payloads de tráfego real contra schemas tipados OpenAPI/Zod, alertando sobre propriedades removidas, tipos alterados ou campos obrigatórios violados.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Comunicação entre microsserviços distribuídos, webhooks externos e gateways de integração.
- **Quando Recusar:** Estruturas de log não tipadas ou esquemas deliberadamente dinâmicos com tipagem polimórfica aberta.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityContractSchemaDriftDetectorInputSchema = z.object({
  canonicalZodSchemaName: z.string(),
  sampledIncomingPayloads: z.array(z.unknown()),
  strictEvaluation: z.boolean().default(true)
}).strict();

export const QualityContractSchemaDriftDetectorOutputSchema = z.object({
  driftDetected: z.boolean(),
  breakingChanges: z.array(z.string()),
  unmappedNewFields: z.array(z.string()),
  complianceRate: z.number().min(0).max(1)
}).strict();

export type TQualityContractSchemaDriftDetectorInput = z.infer<typeof QualityContractSchemaDriftDetectorInputSchema>;
export type TQualityContractSchemaDriftDetectorOutput = z.infer<typeof QualityContractSchemaDriftDetectorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Carrega o schema tipado canônico com validação estrita sem permissão de chaves desconhecidas.
2. Valida a amostra de payloads reais registrando cada falha de conformidade.
3. Classifica as anomalias em quebras de contrato (breaking) ou extensões toleráveis.
4. Emite relatório de deriva com sugestões de versionamento de endpoint ou ajuste de cliente.

## 4. Guardrails & Invariantes de Segurança
Bloquear tráfego em caso de quebra de contrato obrigatório prevenindo propagação de estado corrompido.
