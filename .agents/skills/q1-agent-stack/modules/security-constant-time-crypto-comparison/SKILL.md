---
name: security-constant-time-crypto-comparison
description: "Comparação de digests e tokens criptográficos em tempo constante para neutralização de ataques de temporização."
domain: security
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-constant-time-crypto-comparison/SKILL.md
license: MIT
---

# Security Constant Time Crypto Comparison

Compara duas sequências de bytes executando operações lógicas bit a bit que consomem o mesmo número de ciclos de CPU independentemente do ponto de divergência.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Verificação de assinaturas HMAC, senhas hash, tokens de webhook e chaves de sessão de segurança.
- **Quando Recusar:** Comparações de strings não confidenciais onde variações de temporização não expõem dados sensíveis.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityConstantTimeCryptoComparisonInputSchema = z.object({
  expectedDigestHex: z.string(),
  actualDigestHex: z.string()
}).strict();

export const SecurityConstantTimeCryptoComparisonOutputSchema = z.object({
  isMatch: z.boolean(),
  executionConstantTimeConfirmed: z.boolean(),
  byteLength: z.number().int().nonnegative()
}).strict();

export type TSecurityConstantTimeCryptoComparisonInput = z.infer<typeof SecurityConstantTimeCryptoComparisonInputSchema>;
export type TSecurityConstantTimeCryptoComparisonOutput = z.infer<typeof SecurityConstantTimeCryptoComparisonOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Converte ambas as entradas hexadecimais em buffers de bytes de tamanho fixo.
2. Aplica operação bitwise XOR acumulada em todos os bytes das sequências de tamanho idêntico.
3. Se os comprimentos diferirem, executa a computação dummy para manter o perfil temporal constante.
4. Retorna true se o acumulador XOR for exatamente zero.

## 4. Guardrails & Invariantes de Segurança
Proibido utilizar operadores comuns como '==' ou '===' para comparação de hashes criptográficos.
