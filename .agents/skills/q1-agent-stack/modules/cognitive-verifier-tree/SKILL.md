---
name: cognitive-verifier-tree
description: Neuro-symbolic Tree-of-Thought (ToT) verification with Monte Carlo Tree Search (MCTS) self-consistency, step-level formal proof anchors, and counterexample exploration.
category: "AI Agents & LLM Engineering"
---

# Q1 Frontier Skill: Cognitive Verifier Tree (Neuro-Symbolic MCTS)

## 1. Visão Geral & Fronteira de Raciocínio
A skill **Cognitive Verifier Tree** eleva o ClickUp Brain e o Q1 Agent Stack acima dos padrões lineares de raciocínio (Chain-of-Thought tradicional de modelos como Claude Fable 5.1 e GPT-6 Astra). Em vez de um fluxo unidirecional suscetível a erros acumulados, o agente constrói uma árvore de hipóteses com busca Monte Carlo, verificação formal por passo e falsificação ativa de premissas.

## 2. Invariantes & Princípios Operacionais
1. **Branch-and-Prune Determinístico:**
   - Para cada objetivo complexo, gerar no mínimo 3 ramificações de resolução (`k=3`).
   - Cada nó da árvore é avaliado por um discriminador de consistência lógica antes de avançar para a próxima profundidade.
2. **Step-Level Proof Anchoring:**
   - Cada asserção deve carregar um ancoramento de prova ou referência de código imutável.
   - Nós com probabilidade de consistência $< 0.85$ são podados imediatamente (`backtrack`).
3. **Falsificação Ativa (Adversarial Self-Refutation):**
   - Antes de aceitar a melhor trajetória, o agente tenta sintetizar contraexemplos para refutar a hipótese vencedora.
4. **Teto de Exploração & Budget:**
   - Profundidade máxima de busca: 4 níveis.
   - Teto estrito de retentativas: `maxAttempts <= 3`.

## 3. Contratos de I/O (TypeScript / Zod)
```typescript
import { z } from "zod";

export const CognitiveNodeSchema = z.object({
  nodeId: z.string().uuid(),
  parentId: z.string().uuid().nullable(),
  depth: z.number().int().min(0).max(4),
  hypothesis: z.string().min(10),
  confidenceScore: z.number().min(0).max(1),
  proofAnchor: z.string().min(1),
  refutationTested: z.boolean(),
  status: z.enum(["active", "pruned", "verified", "committed"]),
});

export const CognitiveVerifierTreeResultSchema = z.object({
  treeId: z.string().uuid(),
  exploredPaths: z.number().int().positive(),
  optimalPath: z.array(CognitiveNodeSchema),
  mathematicalProofHash: z.string().length(64),
  falsificationSurvived: z.literal(true),
});
```

## 4. Triggers de Ativação & Roteamento Específico
- **Gatilho de Ativação:** Tarefas envolvendo provas matemáticas, refatorações críticas de arquitetura de banco de dados, resolução de race conditions e síntese de algoritmos sensíveis.
- **Roteamento:** Invocado sob demanda pelo `SemanticRouter` quando o intent for classificado como `deep_reasoning_verification`.

## Validação da skill
1. Exploração de árvore de pensamento com âncoras formais de prova passo a passo.
2. Poda de ramos com confiança inferior ao limiar mínimo determinístico.
3. Exploração de contraexemplos forçando refinamento ou refutação da hipótese.
