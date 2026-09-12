---
name: integration-api-payload-gzip-stream-decompressor
description: "Descompressão segura em fluxo de payloads HTTP compactados com contenção rigorosa contra bombas de descompressão (zip bombs)."
domain: integration
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-api-payload-gzip-stream-decompressor/SKILL.md
license: MIT
---

# Integration Api Payload Gzip Stream Decompressor

Processa respostas HTTP de grande porte codificadas com Content-Encoding gzip ou deflate aplicando limites estritos de expansão de bytes para proteger o processo de esgotamento de memória Heap.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Download de relatórios extensos em formato JSON, ingestão de dados em lote e comunicação entre clusters.
- **Quando Recusar:** Cargas de dados pequenas em que a compactação não traga economia significativa de banda de rede.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationApiPayloadGzipStreamDecompressorInputSchema = z.object({
  compressedStreamChunk: z.string(),
  maxDecompressedBytesLimit: z.number().int().positive().default(10485760),
  compressionRatioLimit: z.number().positive().default(100)
}).strict();

export const IntegrationApiPayloadGzipStreamDecompressorOutputSchema = z.object({
  decompressedBytesProcessed: z.number().int().nonnegative(),
  isLimitExceeded: z.boolean(),
  safePayloadSnippet: z.string()
}).strict();

export type TIntegrationApiPayloadGzipStreamDecompressorInput = z.infer<typeof IntegrationApiPayloadGzipStreamDecompressorInputSchema>;
export type TIntegrationApiPayloadGzipStreamDecompressorOutput = z.infer<typeof IntegrationApiPayloadGzipStreamDecompressorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Conecta o fluxo de descompressão monitorando continuamente o total de bytes expandidos em memória.
2. Computa a taxa de compressão entre os bytes lidos e expandidos durante o processamento em streaming.
3. Interrompe sumariamente a descompressão caso o tamanho total ou a taxa de compressão ultrapasse o teto definido.
4. Emite o payload decodificado seguro para o parser de dados da aplicação.

## 4. Guardrails & Invariantes de Segurança
Abortar imediatamente a conexão com erro 413 Payload Too Large ao detectar tentativa de ataque por zip bomb.
