---
name: security-secret-rotation-orchestrator
description: "Orquestração de rotação de credenciais zero-downtime com fase dual-active e verificação automatizada de saúde dos clientes."
domain: security
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-secret-rotation-orchestrator/SKILL.md
license: MIT
---

# Security Secret Rotation Orchestrator

Executa a substituição coordenada de chaves de API, senhas de banco e certificados criando nova credencial, distribuindo aos clientes e invalidando a anterior com segurança.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Rotação periódica de credenciais de serviço, resposta a incidentes de vazamento e renovação de certificados mTLS.
- **Quando Recusar:** Credenciais de usuários finais baseadas em fluxo interativo de redefinição de senha por e-mail.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecuritySecretRotationOrchestratorInputSchema = z.object({
  secretId: z.string(),
  rotationPhase: z.enum(["CREATE_NEW", "PROPAGATE_DUAL_ACTIVE", "SWITCH_PRIMARY", "REVOKE_OLD"]),
  healthCheckEndpoint: z.string().url()
}).strict();

export const SecuritySecretRotationOrchestratorOutputSchema = z.object({
  isRotationSuccessful: z.boolean(),
  currentActiveSecretVersion: z.string(),
  oldSecretRevoked: z.boolean(),
  auditReceiptId: z.string().uuid()
}).strict();

export type TSecuritySecretRotationOrchestratorInput = z.infer<typeof SecuritySecretRotationOrchestratorInputSchema>;
export type TSecuritySecretRotationOrchestratorOutput = z.infer<typeof SecuritySecretRotationOrchestratorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Gera a nova credencial de alta entropia no cofre de segredos mantendo a chave antiga ativa.
2. Propaga a nova credencial para as instâncias de serviço em fase de suporte dual-active.
3. Executa verificação automatizada de saúde nos endpoints de serviço confirmando autenticação sem erros.
4. Revoga a chave antiga após período de carência programado e grava recibo de auditoria imutável.

## 4. Guardrails & Invariantes de Segurança
Nunca revogar a credencial antiga antes de verificar o sucesso de autenticação de todos os clientes dependentes.
