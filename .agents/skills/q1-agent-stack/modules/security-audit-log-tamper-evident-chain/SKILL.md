---
name: security-audit-log-tamper-evident-chain
description: "Encadeamento criptográfico hash-chain de logs de auditoria garantindo detecção de adulteração ou deleção retroativa."
domain: security
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-audit-log-tamper-evident-chain/SKILL.md
license: MIT
---

# Security Audit Log Tamper Evident Chain

Vincula cada registro de log de auditoria ao hash SHA-256 do registro anterior formando uma cadeia criptográfica imutável resistente a manipulação interna.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Trilhas de auditoria de segurança, eventos de conformidade SOX, registros de acesso a dados confidenciais e logs forenses.
- **Quando Recusar:** Logs de debug efêmeros de alto volume e descarte rápido.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityAuditLogTamperEvidentChainInputSchema = z.object({
  logPayload: z.record(z.any()),
  sequenceNumber: z.number().int().positive(),
  previousEntryHash: z.string().regex(/^[0-9a-f]{64}$/)
}).strict();

export const SecurityAuditLogTamperEvidentChainOutputSchema = z.object({
  currentEntryHash: z.string().regex(/^[0-9a-f]{64}$/),
  isChainValid: z.boolean(),
  timestampIso: z.string().datetime(),
  tamperProofReceipt: z.string()
}).strict();

export type TSecurityAuditLogTamperEvidentChainInput = z.infer<typeof SecurityAuditLogTamperEvidentChainInputSchema>;
export type TSecurityAuditLogTamperEvidentChainOutput = z.infer<typeof SecurityAuditLogTamperEvidentChainOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Canonicaliza os campos do registro de auditoria em formato JSON determinístico.
2. Concatena o sequenceNumber, o payload canônico e o previousEntryHash.
3. Calcula o hash SHA-256 da sequência concatenada gerando a assinatura do nó atual.
4. Persiste o registro com seu hash imutável e atualiza o ponteiro de cabeça da cadeia.

## 4. Guardrails & Invariantes de Segurança
Se o hash anterior registrado divergir do hash real do registro precedente, dispara alarme de violação de integridade.
