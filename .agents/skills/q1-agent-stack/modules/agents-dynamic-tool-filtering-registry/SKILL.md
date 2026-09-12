---
name: agents-dynamic-tool-filtering-registry
description: "Filtragem dinâmica do catálogo de ferramentas exposto ao modelo baseada na etapa atual do grafo de execução."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-dynamic-tool-filtering-registry/SKILL.md
license: MIT
---

# Agents Dynamic Tool Filtering Registry

Restringe a lista de ferramentas disponíveis ao agente de acordo com a fase do fluxo (ex: apenas ferramentas de pesquisa na fase de planejamento; apenas ferramentas de edição na fase de codificação), reduzindo alucinações e uso indevido.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sistemas de agentes complexos com dezenas de ferramentas disponíveis em múltiplos estágios operacionais.
- **Quando Recusar:** Agentes com poucas ferramentas (menos de 5) onde todas sejam pertinentes em qualquer momento.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsDynamicToolFilteringRegistryInputSchema = z.object({
  currentWorkflowPhase: z.string(),
  fullToolCatalog: z.array(z.object({ name: z.string(), allowedPhases: z.array(z.string()) }))
}).strict();

export const AgentsDynamicToolFilteringRegistryOutputSchema = z.object({
  filteredToolsCount: z.number().int().positive(),
  exposedToolNames: z.array(z.string()),
  suppressedToolNames: z.array(z.string())
}).strict();

export type TAgentsDynamicToolFilteringRegistryInput = z.infer<typeof AgentsDynamicToolFilteringRegistryInputSchema>;
export type TAgentsDynamicToolFilteringRegistryOutput = z.infer<typeof AgentsDynamicToolFilteringRegistryOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Identifica a fase corrente de execução no grafo do fluxo de trabalho do agente.
2. Filtra o catálogo completo selecionando exclusivamente as ferramentas autorizadas para a etapa ativa.
3. Oculta ferramentas irrelevantes ou de alto risco que não devam ser utilizadas no momento corrente.
4. Disponibiliza o subconjunto seguro de esquemas para a requisição de inferência do modelo.

## 4. Guardrails & Invariantes de Segurança
Nunca expor ferramentas com capacidade destrutiva durante fases preliminares de leitura e planejamento.
