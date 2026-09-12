---
name: security-zip-slip-archive-extractor
description: "Extração segura de arquivos tar e zip com validação de caminho relativo para neutralizar vulnerabilidades de Zip Slip."
domain: security
status: unverified
source_repo: kreftamarcio/q1-agent-stack@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-zip-slip-archive-extractor/SKILL.md
license: MIT
---

# Security Zip Slip Archive Extractor

Inspeciona os metadados de cada arquivo dentro do pacote compactado rejeitando entradas que contenham caminhos absolutos ou sequências de fuga de diretório.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Processamento de arquivos compactados enviados por usuários ou bibliotecas de terceiros.
- **Quando Recusar:** Criação de arquivos compactados confiáveis gerados exclusivamente pelo próprio sistema.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityZipSlipArchiveExtractorInputSchema = z.object({
  archiveFilePath: z.string(),
  destinationDirectory: z.string(),
  maxTotalExtractedBytes: z.number().int().positive().default(524288000)
}).strict();

export const SecurityZipSlipArchiveExtractorOutputSchema = z.object({
  extractedFilesCount: z.number().int().nonnegative(),
  totalBytesWritten: z.number().int().nonnegative(),
  maliciousEntriesBlockedCount: z.number().int().nonnegative(),
  isSafe: z.boolean()
}).strict();

export type TSecurityZipSlipArchiveExtractorInput = z.infer<typeof SecurityZipSlipArchiveExtractorInputSchema>;
export type TSecurityZipSlipArchiveExtractorOutput = z.infer<typeof SecurityZipSlipArchiveExtractorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Abre o índice do arquivo compactado inspecionando o cabeçalho de cada entrada.
2. Normaliza o caminho de destino de cada arquivo garantindo que não contenha sequências ../ ou caminhos absolutos.
3. Valida se o destino canônico está estritamente contido no destinationDirectory autorizado.
4. Monitora a taxa de compressão e o total de bytes extraídos para mitigar ataques de descompressão infinita (Zip Bomb).

## 4. Guardrails & Invariantes de Segurança
Qualquer entrada de arquivo que tente gravar fora do diretório de destino deve interromper a extração imediatamente.
