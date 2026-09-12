---
name: agents-agent-credential-isolation-boundary
description: "Isolamento estrito de tokens e credenciais impedindo acesso cruzado entre agentes de diferentes domínios."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-agent-credential-isolation-boundary/SKILL.md
license: MIT
---

# Agents Agent Credential Isolation Boundary

Gerencia o cofre de credenciais de forma que cada agente possua acesso estritamente aos segredos necessários para suas atribuições, impedindo vazamento de tokens de produção para agentes de pesquisa ou homologação.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Equipes multi-agente que operem com múltiplos níveis de acesso e privilégios de infraestrutura.
- **Quando Recusar:** Aplicações de agente único sem segregação de privilégios ou tarefas multi-domínio.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsAgentCredentialIsolationBoundaryInputSchema = z.object({
  requestingAgentRole: z.string(),
  requestedCredentialKey: z.string(),
  accessPolicyMatrix: z.record(z.array(z.string()))
}).strict();

export const AgentsAgentCredentialIsolationBoundaryOutputSchema = z.object({
  isAccessGranted: z.boolean(),
  scopedTokenValue: z.string().optional(),
  denialReason: z.string().optional()
}).strict();

export type TAgentsAgentCredentialIsolationBoundaryInput = z.infer<typeof AgentsAgentCredentialIsolationBoundaryInputSchema>;
export type TAgentsAgentCredentialIsolationBoundaryOutput = z.infer<typeof AgentsAgentCredentialIsolationBoundaryOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Identifica a identidade autenticada e o papel atribuído ao agente solicitante da credencial.
2. Consulta a matriz de controle de acesso verificando se o papel possui autorização para o segredo solicitado.
3. Se autorizado, gera um token de vida curta com privilégios restritos ao escopo da operação pretendida.
4. Se negado, emite registro de segurança alertando sobre tentativa de violação de fronteira de privilégios.

## 4. Guardrails & Invariantes de Segurança
Nunca disponibilizar credenciais master ou de superusuário para agentes autônomos sem supervisão direta.
