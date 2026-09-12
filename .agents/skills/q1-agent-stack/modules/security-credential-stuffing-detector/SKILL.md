---
name: security-credential-stuffing-detector
description: "Monitoramento e correlação de falhas de autenticação distribuídas por geolocalização e velocidade para identificação de credential stuffing."
domain: security
status: unverified
source_repo: kreftamarcio/q1-agent-stack@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-credential-stuffing-detector/SKILL.md
license: MIT
---

# Security Credential Stuffing Detector

Analisa picos de tentativas de login falhadas em múltiplas contas provenientes de pools de IPs distribuídos (botnets) e aplica defesas coordenadas.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Proteção de telas de login e APIs de autenticação em aplicações web de grande escala.
- **Quando Recusar:** Erros pontuais de digitação de senha em contas individuais isoladas.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityCredentialStuffingDetectorInputSchema = z.object({
  failedLoginEvents: z.array(z.object({
    ipAddress: z.string(),
    usernameOrEmail: z.string(),
    timestampIso: z.string().datetime(),
    userAgent: z.string()
  })).min(5),
  correlationWindowMinutes: z.number().int().min(1).max(60).default(10)
}).strict();

export const SecurityCredentialStuffingDetectorOutputSchema = z.object({
  isAttackDetected: z.boolean(),
  botnetSignatureConfidence: z.number().min(0).max(1),
  recommendedAction: z.enum(["CAPTCHA_CHALLENGE", "IP_RANGE_BLOCK", "NOTIFY_USERS", "NONE"]),
  affectedAccountsCount: z.number().int().nonnegative()
}).strict();

export type TSecurityCredentialStuffingDetectorInput = z.infer<typeof SecurityCredentialStuffingDetectorInputSchema>;
export type TSecurityCredentialStuffingDetectorOutput = z.infer<typeof SecurityCredentialStuffingDetectorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Agrupa os eventos de falha de autenticação dentro da janela de correlação configurada.
2. Calcula a razão de contas distintas atacadas versus IPs distintos utilizados.
3. Detecta padrões de rotação de user-agents e velocidade de tentativa típica de automações maliciosas.
4. Dispara desafios CAPTCHA adaptativos ou bloqueia os blocos de rede maliciosos identificados.

## 4. Guardrails & Invariantes de Segurança
Garantir que a resposta ao ataque não bloqueie contas legítimas de forma permanente sem processo de recuperação seguro.
