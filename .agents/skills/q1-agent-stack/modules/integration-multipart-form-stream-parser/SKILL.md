---
name: integration-multipart-form-stream-parser
description: "Processamento em fluxo contínuo de uploads multipart/form-data com checagem estrita de tipos MIME e cotas de arquivo."
domain: integration
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-multipart-form-stream-parser/SKILL.md
license: MIT
---

# Integration Multipart Form Stream Parser

Lê requisições de upload de arquivos fragmentados por boundaries multipart gravando os dados diretamente em destino temporário ou object storage sem concentrar todo o arquivo na memória RAM do servidor.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Recepção de anexos, uploads de imagens, documentos e relatórios através de endpoints de API pública.
- **Quando Recusar:** Transferência de pequenos objetos estruturados em JSON que não justifiquem transporte binário multipart.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationMultipartFormStreamParserInputSchema = z.object({
  contentTypeBoundary: z.string(),
  maxFileSizeLimitBytes: z.number().int().positive().default(52428800),
  allowedMimeTypes: z.array(z.string())
}).strict();

export const IntegrationMultipartFormStreamParserOutputSchema = z.object({
  filesProcessedCount: z.number().int().nonnegative(),
  validatedMimeTypes: z.array(z.string()),
  isQuotaRespected: z.boolean()
}).strict();

export type TIntegrationMultipartFormStreamParserInput = z.infer<typeof IntegrationMultipartFormStreamParserInputSchema>;
export type TIntegrationMultipartFormStreamParserOutput = z.infer<typeof IntegrationMultipartFormStreamParserOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Extrai a chave de boundary delimitadora do cabeçalho Content-Type da requisição HTTP.
2. Analisa os preâmbulos de cabeçalho de cada parte multipart identificando filename e Content-Type.
3. Compara o MIME type declarado contra a lista de formatos permitidos e valida a assinatura mágica de bytes.
4. Canaliza os chunks de bytes para o sink de persistência abortando se o limite de tamanho for violado.

## 4. Guardrails & Invariantes de Segurança
Validar os primeiros bytes mágicos do arquivo para impedir o upload de executáveis maliciosos com extensões forjadas.
