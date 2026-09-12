---
name: automation-streaming-ndjson-pipeline-transformer
description: "Transformador de stream de dados no formato NDJSON (Newline Delimited JSON) com consumo de memória constante."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-streaming-ndjson-pipeline-transformer/SKILL.md
license: MIT
---

# Automation Streaming Ndjson Pipeline Transformer

Processa coleções gigantescas de registros linha a linha sem carregar o arquivo completo na RAM, permitindo filtragem, conversão e agregação em tempo real com uso previsível de recursos.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Processamento de exportações de dados, dumps analíticos e logs de eventos volumosos.
- **Quando Recusar:** Cargas JSON com estrutura de grafo profundamente aninhada que exigem parsing em árvore completa.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationStreamingNdjsonPipelineTransformerInputSchema = z.object({
  sourceNdjsonStreamChunk: z.string(),
  filterPredicateFieldName: z.string().optional(),
  expectedFieldCount: z.number().int().positive().default(5)
}).strict();

export const AutomationStreamingNdjsonPipelineTransformerOutputSchema = z.object({
  parsedRecordsCount: z.number().int().nonnegative(),
  filteredRecordsCount: z.number().int().nonnegative(),
  malformedLinesCount: z.number().int().nonnegative(),
  processedBytes: z.number().int().positive()
}).strict();

export type TAutomationStreamingNdjsonPipelineTransformerInput = z.infer<typeof AutomationStreamingNdjsonPipelineTransformerInputSchema>;
export type TAutomationStreamingNdjsonPipelineTransformerOutput = z.infer<typeof AutomationStreamingNdjsonPipelineTransformerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Fragmenta a fatia do stream recebida em linhas individuais utilizando o separador newline padrão.
2. Aplica validação de JSON linha a linha descartando ou isolando linhas malformadas sem abortar o fluxo.
3. Executa as transformações e filtros declarativos repassando o item diretamente ao consumidor downstream.
4. Mantém o consumo de memória O(1) proporcional apenas ao tamanho da maior linha do dataset.

## 4. Guardrails & Invariantes de Segurança
Isolar linhas com erros de parsing em arquivo de auditoria sem interromper o processamento das demais.
