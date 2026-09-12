---
name: anti-hallucination-knowledge-graph-path-checker
description: "Validação de arestas e caminhos em grafos de conhecimento confirmando a veracidade de relações entidade-predicado-objeto."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-knowledge-graph-path-checker/SKILL.md
license: MIT
---

# Anti Hallucination Knowledge Graph Path Checker

Transforma afirmações em triplas RDF (sujeito, predicado, objeto) e consulta se a aresta ou caminho existe na base de conhecimento.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Verificação de relações de parentesco, estrutura societária corporativa, taxonomia e ontologias formais.
- **Quando Recusar:** Opiniões subjetivas e descrições semânticas abertas não modeladas em grafo.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationKnowledgeGraphPathCheckerInputSchema = z.object({
  subject: z.string(),
  predicate: z.string(),
  object: z.string(),
  maxHops: z.number().int().min(1).default(2)
}).strict();

export const AntiHallucinationKnowledgeGraphPathCheckerOutputSchema = z.object({
  pathExists: z.boolean(),
  actualPath: z.array(z.string()),
  isDirectRelation: z.boolean()
}).strict();

export type TAntiHallucinationKnowledgeGraphPathCheckerInput = z.infer<typeof AntiHallucinationKnowledgeGraphPathCheckerInputSchema>;
export type TAntiHallucinationKnowledgeGraphPathCheckerOutput = z.infer<typeof AntiHallucinationKnowledgeGraphPathCheckerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Mapeia sujeito e objeto para nós identificadores no grafo de conhecimento.
2. Executa consulta de vizinhança ou busca em largura (BFS) com profundidade até maxHops.
3. Confirma se o predicado corresponde semanticamente à aresta encontrada.
4. Retorna veredito com a rota completa comprovada.

## 4. Guardrails & Invariantes de Segurança
Relações que não existirem no grafo ou excederem o número de saltos permitido são marcadas como não comprovadas.
