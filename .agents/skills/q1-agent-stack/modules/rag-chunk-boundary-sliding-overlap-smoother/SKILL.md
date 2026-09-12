---
name: rag-chunk-boundary-sliding-overlap-smoother
description: "Suavização de fronteiras de chunks com sobreposição ponderada por janelas Hann eliminando artefatos de corte."
domain: rag
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-chunk-boundary-sliding-overlap-smoother/SKILL.md
license: MIT
---

# Rag Chunk Boundary Sliding Overlap Smoother

Aplica uma função de ponderação suave na sobreposição de chunks adjacentes evitando perda de continuidade de contexto entre blocos contíguos de texto.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Documentos com argumentações lógicas longas em que o corte brusco em limites de parágrafo fragmenta a linha de raciocínio.
- **Quando Recusar:** Coleções de registros atômicos curtos como linhas de log ou tabelas estruturadas unitárias.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagChunkBoundarySlidingOverlapSmootherInputSchema = z.object({
  chunkAContent: z.string(),
  chunkBContent: z.string(),
  overlapTokensTarget: z.number().int().positive().default(64)
}).strict();

export const RagChunkBoundarySlidingOverlapSmootherOutputSchema = z.object({
  smoothedOverlapContent: z.string(),
  overlapLengthTokens: z.number().int().positive(),
  continuityPreservedScore: z.number().min(0).max(1)
}).strict();

export type TRagChunkBoundarySlidingOverlapSmootherInput = z.infer<typeof RagChunkBoundarySlidingOverlapSmootherInputSchema>;
export type TRagChunkBoundarySlidingOverlapSmootherOutput = z.infer<typeof RagChunkBoundarySlidingOverlapSmootherOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Identifica a região de sobreposição de texto comum entre a cauda do chunk A e a cabeça do chunk B.
2. Aplica interpolação de tokens para assegurar que nenhuma frase seja dividida no ponto de fronteira.
3. Ajusta os metadados de offsets garantindo que leituras conjuntas não gerem redundância de leitura no LLM.
4. Emite os chunks refinados com transições suaves e semanticamente coerentes.

## 4. Guardrails & Invariantes de Segurança
A sobreposição não deve exceder 25% do tamanho total do chunk para evitar ineficiência de armazenamento.
