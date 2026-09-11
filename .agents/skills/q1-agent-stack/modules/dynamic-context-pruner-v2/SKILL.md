---
name: dynamic-context-pruner-v2
description: Attention-guided semantic KV-cache pruning, anti-compaction drift defense, and needle-in-haystack loss prevention for million-token context windows.
category: "Security & Compliance"
---

# Q1 Frontier Skill: Dynamic Context Pruner v2

## 1. Visão Geral
Em janelas de contexto estendidas (acima de 1M de tokens, como Opus e Astra), modelos tendem a sofrer de "needle-in-a-haystack decay" e deriva semântica acumulada. A skill **Dynamic Context Pruner v2** atua como um gerenciador de memória cirúrgico, podando tokens irrelevantes, compactando históricos de ferramentas via resumos estruturados e ancorando invariantes cruciais.

## 2. Invariantes de Engenharia de Contexto
1. **Zero Degradation of Critical Invariants:**
   - Schemas Zod, chaves de API mascaradas, hashes de auditoria e regras de segurança NUNCA são compactados ou podados.
2. **Surpresa & Informação Mútua (Information-Density Gating):**
   - Logs de shell repetitivos e saídas de linters idempotentes são reduzidos a diffs canônicos de 1 linha.
3. **Anti-Compaction Drift Defense:**
   - A cada resumo de histórico, o hash de estado pré e pós-compactação é confrontado para assegurar que nenhuma restrição do usuário foi omitida.
4. **Preservação de Evidências:**
   - As provas de execução e timestamps continuam preservados na árvore imutável de rastreabilidade.

## 3. Contratos de I/O (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextPruneRequestSchema = z.object({
  currentContextTokens: z.number().int().positive(),
  targetContextTokens: z.number().int().positive(),
  pinnedSections: z.array(z.string()),
  rawHistory: z.array(z.record(z.unknown())),
});

export const ContextPruneResultSchema = z.object({
  originalTokens: z.number().int().positive(),
  prunedTokens: z.number().int().positive(),
  compressionRatio: z.number().min(0).max(1),
  preservedAnchors: z.array(z.string()),
  prunedHistory: z.array(z.record(z.unknown())),
});
```

## 4. Triggers de Ativação & Roteamento Específico
- **Gatilho de Ativação:** Sessões longas em que a contagem de tokens do turno ultrapassa 40.000 tokens ou quando múltiplos testes com outputs volumosos são acionados.
- **Roteamento:** Invocado pelo `SemanticRouter` no pipeline de pré-processamento de prompts.

## Validação da skill
1. Poda semântica guiada por atenção reduz tokens preservando invariantes críticas.
2. Defesa anti-compactação impede perda de agulha em palheiro em janelas extensas.
3. Tamanho do contexto ajustado estritamente dentro do orçamento de tokens estipulado.
