---
name: rag-hyde-query-expansion
description: "Expansão de consulta via Hypothetical Document Embeddings (HyDE) gerando passagens candidatas sintéticas antes da busca vetorial densa. Usar em buscas de domínio aberto com vocabulário disjunto. Não usar para consultas factuais exatas (IDs, códigos, números de telefone)."
domain: rag
status: validated
source_repo: kreftamarcio/q1-agent-stack@5afd27b437832e23f31f0b0af923ec7b3d7bf214:.agents/skills/q1-agent-stack/modules/rag-hyde-query-expansion/SKILL.md
license: MIT
---

# HyDE — Hypothetical Document Embeddings

Reformula e expande consultas através de sintetização hipotética intermediária para maximizar proximidade vetorial em recuperação densa.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Consultas abstratas, perguntas conceituais e buscas em acervos onde a terminologia do usuário difere substancialmente da documentação técnica indexada.
- **Quando Recusar:** Buscas de strings exatas, identificadores de transação (IDs, GUIDs, hashes) e erros sintáticos de compilador onde o documento hipotético gera alucinação dispersiva.

## 2. Contrato de Entrada e Saída
```typescript
import { z } from "zod";

export const HydeInputSchema = z.object({
  query: z.string().min(5).max(500),
  hypothesisCount: z.number().int().min(1).max(3).default(1),
  targetDomain: z.string()
}).strict();

export const HydeOutputSchema = z.object({
  hypotheticalDoc: z.string(),
  denseVector: z.array(z.number()),
  usedFallback: z.boolean(),
  latencyMs: z.number().int()
}).strict();
```

## 3. Procedimento Executável
1. Receber a consulta e passar pelo prompt determinístico de geração hipotética: 'Escreva um parágrafo conciso respondendo à seguinte consulta técnica...'.
2. Gerar o documento hipotético com teto estrito de 150 tokens e temperatura calibrada a 0.2.
3. Gerar o embedding vetorial denso do documento hipotético (ou a média ponderada caso múltiplas hipóteses sejam calculadas).
4. Submeter o vetor gerado como payload de consulta na API de busca do banco vetorial.

## 4. Invariantes & Guardrails
- **maxAttempts:** 3
- **timeoutMs:** 15000
- **evidenceRequired:** true
- **Circuit Breaker:** Se o gerador de hipóteses falhar ou gerar texto vazio, submeter diretamente o embedding da consulta bruta sem interromper a cadeia.
