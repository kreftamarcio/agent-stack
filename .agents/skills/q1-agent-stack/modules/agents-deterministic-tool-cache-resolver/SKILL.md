---
name: agents-deterministic-tool-cache-resolver
description: "Cache determinístico de resultados de ferramentas puras baseado no hash SHA-256 dos argumentos de chamada."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-deterministic-tool-cache-resolver/SKILL.md
license: MIT
---

# Agents Deterministic Tool Cache Resolver

Armazena em memória ou disco as saídas de ferramentas que não produzem efeitos colaterais mutáveis (como consultas de documentação, leituras de arquivos estáticos), evitando chamadas repetidas e economizando tempo de execução.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Leitura repetida de especificações, buscas em índices estáticos e consultas a bancos de conhecimento imutáveis.
- **Quando Recusar:** Ferramentas que executem mutações (gravação de arquivo, envio de requisições POST) ou leituras de relógio.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsDeterministicToolCacheResolverInputSchema = z.object({
  toolIdentifier: z.string(),
  callArguments: z.record(z.unknown()),
  isToolSideEffectFree: z.boolean()
}).strict();

export const AgentsDeterministicToolCacheResolverOutputSchema = z.object({
  cacheHit: z.boolean(),
  cachedResultData: z.unknown().optional(),
  computedInvocationHash: z.string().length(64)
}).strict();

export type TAgentsDeterministicToolCacheResolverInput = z.infer<typeof AgentsDeterministicToolCacheResolverInputSchema>;
export type TAgentsDeterministicToolCacheResolverOutput = z.infer<typeof AgentsDeterministicToolCacheResolverOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Confere se a ferramenta foi formalmente declarada como pura e livre de efeitos colaterais.
2. Normaliza os argumentos em string canônica e computa o hash criptográfico SHA-256 da invocação.
3. Consulta o repositório de cache local verificando a existência de resultado prévio válido.
4. Retorna os dados cacheados imediatamente em caso de acerto ou autoriza a execução física da ferramenta.

## 4. Guardrails & Invariantes de Segurança
Invalidar o cache de leitura caso o arquivo alvo tenha sido modificado posteriormente na mesma sessão.
