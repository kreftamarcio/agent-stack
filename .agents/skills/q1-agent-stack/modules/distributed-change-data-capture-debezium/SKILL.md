---
name: distributed-change-data-capture-debezium
description: "Captura e streaming de alterações em bancos de dados (CDC) a partir de logs transacionais (WAL/binlog) com ordenação estrita e baixo overhead."
domain: distributed
status: unverified
source_repo: kreftamarcio/q1-agent-stack@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-change-data-capture-debezium/SKILL.md
license: MIT
---

# Distributed Change Data Capture Debezium

Extrai eventos de insert, update e delete diretamente do log binário do banco sem executar polling em tabelas.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Replicação de dados em tempo real para data warehouses, caches e índices de busca sem alterar o código de aplicação.
- **Quando Recusar:** Bancos que não expõem logs binários de replicação lógica ou volumes sem tráfego de alteração.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedChangeDataCaptureDebeziumInputSchema = z.object({
  databaseSource: z.string(),
  tableWhiteList: z.array(z.string()).min(1),
  walLsnOffset: z.string()
}).strict();

export const DistributedChangeDataCaptureDebeziumOutputSchema = z.object({
  eventsCaptured: z.number().int().nonnegative(),
  latestLsn: z.string(),
  lagMs: z.number().nonnegative()
}).strict();

export type TDistributedChangeDataCaptureDebeziumInput = z.infer<typeof DistributedChangeDataCaptureDebeziumInputSchema>;
export type TDistributedChangeDataCaptureDebeziumOutput = z.infer<typeof DistributedChangeDataCaptureDebeziumOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Estabelece conexão com o slot de replicação lógica do banco.
2. Lê o stream de bytes do WAL convertendo registros de alteração física em eventos de domínio estruturados.
3. Inclui os metadados 'before' e 'after' do registro para reconstrução de contexto.
4. Publica em tópicos Kafka particionados pela primary key da tabela de origem.

## 4. Guardrails & Invariantes de Segurança
A ordenação por chave primária deve ser estritamente mantida utilizando a mesma partição do broker.
