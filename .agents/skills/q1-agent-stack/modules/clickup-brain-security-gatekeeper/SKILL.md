---
name: clickup-brain-security-gatekeeper
description: Guardas de menor privilégio, filtragem de dados sensíveis (PII/Tokens) e auditoria criptográfica de acessos ao ClickUp Brain.
category: "Security & Compliance"
---

# 🔒 Q1 Skill: ClickUp Brain Security Gatekeeper

> **Origem:** ClickUp University — AI Agents Enablement Series (Agent Security, Permissions, and Privacy)  
> **Objetivo:** Garantir que o ClickUp Brain e os Super Agents operem sob princípio do menor privilégio e não vazem dados sensíveis entre workspaces.

## Quando Usar (Triggers de Ativação)
- Ative em todas as consultas ao ClickUp Brain ou chamadas de ferramentas por agentes autônomos.
- Ative ao processar dados de pastas restritas (RH, Contabilidade, Finanças, Contratos).
- Ative em pipelines de extração e publicação de documentos públicos ou compartilhados.

## Quando NÃO Usar
- Não desative em hipótese alguma: esta skill opera como interceptor de segurança global obrigatório.

## Procedimento de Execução (Idempotente)
1. **Inspeção de Contexto do Usuário:** Validar a role e permissões do usuário que disparou a requisição antes de consultar fontes de dados.
2. **Filtragem de Espaços Restritos:** Excluir explicitamente Espaços e Listas privadas de RH, Financeiro ou Contratos a menos que o solicitante tenha acesso nominal.
3. **Sanitização de Saída:** Auditar o texto gerado para garantir que tokens de API, senhas ou dados sensíveis (PII) não sejam exibidos.
4. **Log de Auditoria:** Registrar em log imutável: timestamp, agentId, userId, toolsCalled, resourcesAccessed.

## Contratos Zod & Circuit Breakers
```typescript
import { z } from "zod";

export const SecurityGatekeeperSchema = z.object({
  requesterUserId: z.string(),
  workspaceId: z.string(),
  accessibleFolderIds: z.array(z.string()),
  containsPIIOrSecrets: z.boolean(),
  isAuthorized: z.boolean(),
  violationReason: z.string().optional(),
});
```
- **Circuit Breaker:** Bloqueio imediato (Fail-Closed) e emissão de alerta se qualquer chave privada, bearer token ou dado sensível for detectado no payload de resposta.
