---
name: integration-schema-drift-breaking-change-detector
description: "Detecção algorítmica de deriva de esquema e mudanças disruptivas em contratos de API JSON Schema e OpenAPI."
domain: integration
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-schema-drift-breaking-change-detector/SKILL.md
license: MIT
---

# Integration Schema Drift Breaking Change Detector

Compara versões sucessivas de definições de interfaces de API identificando remoção de propriedades obrigatórias, relaxamento ou restrição de tipos primitivos e alterações semânticas que quebram clientes existentes.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Validação de compatibilidade regressiva em esteiras de integração contínua e governança de microsserviços.
- **Quando Recusar:** Projetos monolíticos com tipagem compartilhada em tempo de compilação sem fronteiras de serialização de rede.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationSchemaDriftBreakingChangeDetectorInputSchema = z.object({
  baselineSchema: z.record(z.unknown()),
  candidateSchema: z.record(z.unknown()),
  strictRequiredCheck: z.boolean().default(true)
}).strict();

export const IntegrationSchemaDriftBreakingChangeDetectorOutputSchema = z.object({
  isBackwardCompatible: z.boolean(),
  breakingChanges: z.array(z.object({ path: z.string(), rule: z.string(), description: z.string() })),
  nonBreakingAdditions: z.array(z.string())
}).strict();

export type TIntegrationSchemaDriftBreakingChangeDetectorInput = z.infer<typeof IntegrationSchemaDriftBreakingChangeDetectorInputSchema>;
export type TIntegrationSchemaDriftBreakingChangeDetectorOutput = z.infer<typeof IntegrationSchemaDriftBreakingChangeDetectorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Normaliza as duas versões do esquema em árvores canônicas de nós e propriedades.
2. Varre propriedades obrigatórias do esquema base verificando se foram removidas ou renomeadas no esquema candidato.
3. Avalia novas propriedades obrigatórias no candidato que não possuam valores padrão configurados.
4. Emite relatório formal discriminando alterações retrocompatíveis e mudanças que rompem o contrato vigente.

## 4. Guardrails & Invariantes de Segurança
Bloquear automaticamente o merge de pull requests que introduzam mudanças que quebrem contratos sem versionamento de URL.
