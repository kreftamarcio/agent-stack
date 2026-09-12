---
name: rag-dynamic-context-assembler-token-cap
description: "Montador de contexto de inferência que empacota passagens ordenadas por relevância respeitando teto de tokens."
domain: rag
status: unverified
source_repo: kreftamarcio/q1-agent-stack@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-dynamic-context-assembler-token-cap/SKILL.md
license: MIT
---

# Rag Dynamic Context Assembler Token Cap

Seleciona e formata os melhores documentos retornados pelo pipeline RAG, truncando a lista exatamente no limite de orçamento de tokens estipulado.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Etapa final antes de submeter o prompt ao modelo gerador em qualquer arquitetura RAG.
- **Quando Recusar:** Processamento assíncrono em lote sem restrição de tamanho de janela.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagDynamicContextAssemblerTokenCapInputSchema = z.object({
  rankedPassages: z.array(z.object({
    passageId: z.string(),
    text: z.string(),
    score: z.number()
  })).min(1),
  maxTokenBudget: z.number().int().positive().default(4096)
}).strict();

export const RagDynamicContextAssemblerTokenCapOutputSchema = z.object({
  assembledContextString: z.string(),
  includedPassagesCount: z.number().int().positive(),
  totalTokensUsed: z.number().int().positive(),
  tokenBudgetRespected: z.literal(true)
}).strict();

export type TRagDynamicContextAssemblerTokenCapInput = z.infer<typeof RagDynamicContextAssemblerTokenCapInputSchema>;
export type TRagDynamicContextAssemblerTokenCapOutput = z.infer<typeof RagDynamicContextAssemblerTokenCapOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Inicializa o buffer de contexto vazio e o contador acumulado de tokens em zero.
2. Itera sobre as passagens ranqueadas da maior para a menor relevância.
3. Mede a contagem de tokens de cada passagem antes de adicioná-la ao buffer.
4. Se a próxima passagem fizer o total exceder o orçamento máximo, interrompe o empacotamento e fecha o contexto.

## 4. Guardrails & Invariantes de Segurança
Proibido ultrapassar o teto estrito de tokens configurado para evitar erros de estouro de janela no modelo.
