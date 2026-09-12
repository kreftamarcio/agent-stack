---
name: security-idor-abac-policy-enforcer
description: "Verificação de controle de acesso baseado em atributos (ABAC) e posse de recursos contra vulnerabilidades de referência direta insegura a objetos."
domain: security
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-idor-abac-policy-enforcer/SKILL.md
license: MIT
---

# Security Idor Abac Policy Enforcer

Garante que o sujeito autenticado possua explicitamente autorização para visualizar ou modificar a entidade solicitada antes de consultar o banco de dados.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Rotas de leitura e escrita onde entidades são referenciadas por IDs sequenciais ou UUIDs de registro.
- **Quando Recusar:** Acesso a recursos públicos estáticos sem restrição de propriedade ou privacidade.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityIdorAbacPolicyEnforcerInputSchema = z.object({
  subjectId: z.string(),
  subjectTenantId: z.string(),
  action: z.enum(["READ", "UPDATE", "DELETE", "EXPORT"]),
  resourceId: z.string(),
  resourceOwnerId: z.string(),
  resourceTenantId: z.string()
}).strict();

export const SecurityIdorAbacPolicyEnforcerOutputSchema = z.object({
  isAuthorized: z.boolean(),
  denialReason: z.string().optional(),
  auditEventId: z.string().uuid()
}).strict();

export type TSecurityIdorAbacPolicyEnforcerInput = z.infer<typeof SecurityIdorAbacPolicyEnforcerInputSchema>;
export type TSecurityIdorAbacPolicyEnforcerOutput = z.infer<typeof SecurityIdorAbacPolicyEnforcerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Inspeciona se o tenant do sujeito corresponde ao tenant do recurso alvo (isolamento multi-tenant).
2. Compara se subjectId == resourceOwnerId ou se o sujeito possui papel administrativo no tenant.
3. Valida se a ação solicitada é permitida pela matriz de autorização ABAC.
4. Emite evento de auditoria assinado e bloqueia requisições não autorizadas com código 403 Forbidden.

## 4. Guardrails & Invariantes de Segurança
Proibido depender de UUIDs desconhecidos como única medida de segurança sem validação de posse.
