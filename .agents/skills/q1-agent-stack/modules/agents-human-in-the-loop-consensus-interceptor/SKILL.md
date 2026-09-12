---
name: agents-human-in-the-loop-consensus-interceptor
description: "Interceptação de operações de alto impacto com solicitação estruturada de aprovação e quórum humano."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-human-in-the-loop-consensus-interceptor/SKILL.md
license: MIT
---

# Agents Human In The Loop Consensus Interceptor

Pausa a execução autônoma de forma segura ao detectar operações irreversíveis (ex: deploy em produção, exclusão de dados, pagamentos), formatando um relatório de impacto objetivo e aguardando confirmação explícita para prosseguir.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Deleção de bancos de dados, emissão de cobranças financeiras, alterações em permissões IAM e publicações externas.
- **Quando Recusar:** Operações de leitura ou modificações reversíveis em ambientes de sandbox isolados.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsHumanInTheLoopConsensusInterceptorInputSchema = z.object({
  criticalActionType: z.string(),
  resourceIdentifier: z.string(),
  estimatedImpactSummary: z.string(),
  approvalToken: z.string().optional()
}).strict();

export const AgentsHumanInTheLoopConsensusInterceptorOutputSchema = z.object({
  isActionBlockedForApproval: z.boolean(),
  requiresQuorumCount: z.number().int().positive(),
  formattedApprovalRequest: z.string()
}).strict();

export type TAgentsHumanInTheLoopConsensusInterceptorInput = z.infer<typeof AgentsHumanInTheLoopConsensusInterceptorInputSchema>;
export type TAgentsHumanInTheLoopConsensusInterceptorOutput = z.infer<typeof AgentsHumanInTheLoopConsensusInterceptorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Identifica se a ação pretendida pertence à categoria de operações que exigem autorização humana obrigatória.
2. Congela o estado de execução da sessão gravando um ponto de restauração seguro em disco.
3. Gera mensagem estruturada contendo o recurso alvo, a descrição da ação e os riscos associados.
4. Aguarda a validação do token criptográfico de aprovação antes de liberar o prosseguimento da tarefa.

## 4. Guardrails & Invariantes de Segurança
Nunca burlar ou auto-aprovar requisições de confirmação humana via comandos simulados ou prompts de bypass.
