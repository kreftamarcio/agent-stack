---
name: automation-payload-chunked-transfer-reassembler
description: "Remontador de cargas úteis fragmentadas em partes (chunked transfer) com verificação de integridade por hash."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-payload-chunked-transfer-reassembler/SKILL.md
license: MIT
---

# Automation Payload Chunked Transfer Reassembler

Recebe e armazena partes individuais de payloads gigantes que excedem os limites de tamanho de brokers de mensagens, remontando o arquivo integral somente após o recebimento e validação de todas as partes.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Transmissão de arquivos grandes, relatórios consolidados ou lotes de imagens através de filas.
- **Quando Recusar:** Mensagens de tamanho padrão que cabem no limite nativo do broker (ex: < 1 MB).

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationPayloadChunkedTransferReassemblerInputSchema = z.object({
  transferSessionId: z.string(),
  totalExpectedChunks: z.number().int().positive(),
  currentChunkIndex: z.number().int().nonnegative(),
  chunkData: z.string(),
  finalCompositeHashExpected: z.string()
}).strict();

export const AutomationPayloadChunkedTransferReassemblerOutputSchema = z.object({
  isTransferComplete: z.boolean(),
  receivedChunksCount: z.number().int().positive(),
  missingChunkIndices: z.array(z.number().int().nonnegative()),
  compositeIntegrityVerified: z.boolean()
}).strict();

export type TAutomationPayloadChunkedTransferReassemblerInput = z.infer<typeof AutomationPayloadChunkedTransferReassemblerInputSchema>;
export type TAutomationPayloadChunkedTransferReassemblerOutput = z.infer<typeof AutomationPayloadChunkedTransferReassemblerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Registra a chegada da parte na tabela de controle da sessão de transferência indexada por índice.
2. Armazena a fatia binária em armazenamento temporário associada ao identificador da sessão.
3. Verifica se a contagem de fatias recebidas atingiu o total esperado de partes da transmissão.
4. Concatena as partes em ordem sequencial estrita e calcula o hash final conferindo se coincide com o esperado.

## 4. Guardrails & Invariantes de Segurança
Descartar a sessão e liberar recursos caso a remontagem não seja concluída em 30 minutos.
