---
name: security-honeypot-token-tripwire
description: "Injeção e monitoramento de credenciais de isca com disparo automático de alerta de intrusão ao serem referenciadas."
domain: security
status: unverified
source_repo: kreftamarcio/q1-agent-stack@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-honeypot-token-tripwire/SKILL.md
license: MIT
---

# Security Honeypot Token Tripwire

Gera chaves e tokens de canário (tripwires) propositalmente inativos e monitora seu uso para detectar vazamento de repositório ou invasão de ambiente.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sistemas de detecção de intrusão interna, armadilhas em variáveis de ambiente de teste e monitoramento de exfiltração.
- **Quando Recusar:** Autenticação funcional de sistemas de produção onde chaves devem ter permissões reais.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityHoneypotTokenTripwireInputSchema = z.object({
  tripwireType: z.enum(["AWS_KEY", "DATABASE_URL", "JWT_TOKEN", "API_KEY"]),
  environmentTag: z.string(),
  alertWebhookUrl: z.string().url()
}).strict();

export const SecurityHoneypotTokenTripwireOutputSchema = z.object({
  canaryToken: z.string(),
  tripwireId: z.string().uuid(),
  isArmed: z.boolean(),
  monitoringActive: z.boolean()
}).strict();

export type TSecurityHoneypotTokenTripwireInput = z.infer<typeof SecurityHoneypotTokenTripwireInputSchema>;
export type TSecurityHoneypotTokenTripwireOutput = z.infer<typeof SecurityHoneypotTokenTripwireOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Cria credencial fictícia estruturalmente idêntica a uma chave de produção legítima.
2. Registra o identificador do token na base central de monitoramento de armadilhas.
3. Posiciona o token em locais estratégicos propensos a varreduras maliciosas.
4. Ao registrar qualquer tentativa de uso do token, dispara alerta de alta prioridade com IP e headers do invasor.

## 4. Guardrails & Invariantes de Segurança
Tokens de isca nunca devem possuir permissões de acesso reais a nenhum dado ou serviço da infraestrutura.
