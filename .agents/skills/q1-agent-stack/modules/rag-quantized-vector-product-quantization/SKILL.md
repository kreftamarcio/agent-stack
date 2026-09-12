---
name: rag-quantized-vector-product-quantization
description: "Compactação e busca vetorial acelerada usando quantização de produto (PQ) e compressão FP16/INT8."
domain: rag
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-quantized-vector-product-quantization/SKILL.md
license: MIT
---

# Rag Quantized Vector Product Quantization

Subdivide vetores densos de alta dimensão em subvetores menores quantizados em dicionários de centróides, reduzindo o consumo de memória RAM em até 95%.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Armazenamento e busca em bases com mais de 10 milhões de vetores em servidores com restrição de memória física.
- **Quando Recusar:** Bases de pequeno porte onde a preservação de precisão máxima float32 não sobrecarrega a infraestrutura.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagQuantizedVectorProductQuantizationInputSchema = z.object({
  rawVectorDimension: z.number().int().positive().default(768),
  subVectorSegmentsM: z.number().int().positive().default(64),
  bitsPerCentroidIndex: z.number().int().min(4).max(8).default(8)
}).strict();

export const RagQuantizedVectorProductQuantizationOutputSchema = z.object({
  compressedVectorBytes: z.number().int().positive(),
  compressionFactorRatio: z.number().positive(),
  recallLossPercent: z.number().min(0).max(10)
}).strict();

export type TRagQuantizedVectorProductQuantizationInput = z.infer<typeof RagQuantizedVectorProductQuantizationInputSchema>;
export type TRagQuantizedVectorProductQuantizationOutput = z.infer<typeof RagQuantizedVectorProductQuantizationOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Divide o vetor float32 em M subvetores ortogonais de dimensão D/M.
2. Substitui cada subvetor pelo índice do centróide mais próximo pré-treinado no codebook.
3. Armazena o vetor como uma sequência compacta de bytes inteiros de 8 bits.
4. Executa a busca por tabela de consulta assimétrica (ADC) alcançando alta taxa de consultas por segundo.

## 4. Guardrails & Invariantes de Segurança
A perda de recall top-10 após a quantização de produto não deve exceder 5% do benchmark float32 de referência.
