---
name: context-session-fingerprint-hasher
description: "Digest criptográfico SHA-256 de estados de sessão de contexto para auditoria forense e replay determinístico."
domain: context
status: unverified
source_repo: kreftamarcio/q1-agent-stack@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-session-fingerprint-hasher/SKILL.md
license: MIT
---

# Context Session Fingerprint Hasher

Gera um hash imutável representando a soma canônica de todas as entradas, ferramentas e saídas de um turno de contexto de agente.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Auditorias de conformidade, certificação de determinismo em testes de agentes e depuração de regressões.
- **Quando Recusar:** Sessões puramente informais de chat sem requisitos de rastreabilidade forense.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextSessionFingerprintHasherInputSchema = z.object({
  sessionTurns: z.array(z.record(z.any())).min(1),
  environmentSalt: z.string().default("ski-canonical-anchor")
}).strict();

export const ContextSessionFingerprintHasherOutputSchema = z.object({
  sessionFingerprintSha256: z.string().regex(/^[0-9a-f]{64}$/),
  turnsCount: z.number().int().positive(),
  isReplayable: z.literal(true)
}).strict();

export type TContextSessionFingerprintHasherInput = z.infer<typeof ContextSessionFingerprintHasherInputSchema>;
export type TContextSessionFingerprintHasherOutput = z.infer<typeof ContextSessionFingerprintHasherOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Ordena todas as chaves de cada objeto do turno conversacional lexicograficamente.
2. Converte a estrutura canônica para string UTF-8 determinística sem espaços variáveis.
3. Concatena o salt de ambiente fixo para prevenir ataques de colisão de tabelas de arco-íris.
4. Computa o hash SHA-256 e anexa ao registro de auditoria da sessão.

## 4. Guardrails & Invariantes de Segurança
Qualquer alteração em um único caractere do histórico de contexto deve produzir um fingerprint completamente divergente.
