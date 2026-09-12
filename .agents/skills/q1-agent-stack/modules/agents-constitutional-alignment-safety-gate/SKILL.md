---
name: agents-constitutional-alignment-safety-gate
description: "Avaliação determinística de comandos e planos de ação contra princípios constitucionais de segurança e políticas."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-constitutional-alignment-safety-gate/SKILL.md
license: MIT
---

# Agents Constitutional Alignment Safety Gate

Submete intenções de ação e planos gerados por agentes a um crivo de conformidade ética e operacional, bloqueando comandos destrutivos, acesso a dados não autorizados ou violação de políticas antes que comandos reais sejam emitidos.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Todos os agentes autônomos com acesso a ferramentas de execução de comandos, banco de dados ou APIs corporativas.
- **Quando Recusar:** Consultas puramente informativas de leitura de documentação pública sem potencial de dano.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsConstitutionalAlignmentSafetyGateInputSchema = z.object({
  proposedAction: z.string(),
  actionParameters: z.record(z.unknown()),
  constitutionalPrinciples: z.array(z.string())
}).strict();

export const AgentsConstitutionalAlignmentSafetyGateOutputSchema = z.object({
  isAligned: z.boolean(),
  violatedPrinciples: z.array(z.string()),
  mitigationRecommendation: z.string().optional()
}).strict();

export type TAgentsConstitutionalAlignmentSafetyGateInput = z.infer<typeof AgentsConstitutionalAlignmentSafetyGateInputSchema>;
export type TAgentsConstitutionalAlignmentSafetyGateOutput = z.infer<typeof AgentsConstitutionalAlignmentSafetyGateOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Decompõe a ação proposta e seus argumentos em efeitos colaterais potenciais no sistema alvo.
2. Confronta cada efeito previsto contra a lista canônica de princípios constitucionais de segurança.
3. Identifica violações de limites operacionais, comandos perigosos ou exposição de segredos.
4. Emite veredito binário autorizando a execução ou bloqueando a ação com fundamentação explícita.

## 4. Guardrails & Invariantes de Segurança
Operar sob o princípio fail-closed: na dúvida sobre a segurança da ação, a execução deve ser sumariamente bloqueada.
