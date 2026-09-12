---
name: agents-system-prompt-versioning-ledger
description: "Registro auditável e imutável de versões de prompt de sistema com rastreamento de impacto em métricas."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-system-prompt-versioning-ledger/SKILL.md
license: MIT
---

# Agents System Prompt Versioning Ledger

Mantém um histórico criptograficamente indexado de cada alteração introduzida nos prompts de sistema dos agentes, correlacionando versões a testes de regressão e índices de assertividade para auditoria de ciclo de vida.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Governança de engenharia de prompts corporativa, conformidade com a regulamentação de IA e MLOps.
- **Quando Recusar:** Testes exploratórios em ambiente local de rascunho sem pretensão de deploy formal.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsSystemPromptVersioningLedgerInputSchema = z.object({
  agentName: z.string(),
  promptVersionTag: z.string(),
  rawPromptContent: z.string(),
  changelogNotes: z.string()
}).strict();

export const AgentsSystemPromptVersioningLedgerOutputSchema = z.object({
  promptContentSha256: z.string().length(64),
  isVersionRecorded: z.boolean(),
  auditLedgerTimestamp: z.string()
}).strict();

export type TAgentsSystemPromptVersioningLedgerInput = z.infer<typeof AgentsSystemPromptVersioningLedgerInputSchema>;
export type TAgentsSystemPromptVersioningLedgerOutput = z.infer<typeof AgentsSystemPromptVersioningLedgerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Normaliza o conteúdo do prompt e calcula o hash criptográfico SHA-256 do texto canônico.
2. Verifica se a versão declarada segue o padrão de versionamento semântico estabelecido.
3. Grava o registro imutável no livro-razão de governança associando autor e justificativa da mudança.
4. Vincula a versão do prompt aos relatórios de avaliação de desempenho e suítes de testes automatizados.

## 4. Guardrails & Invariantes de Segurança
Nunca alterar um prompt de sistema em produção sem registrar a versão correspondente no livro-razão.
