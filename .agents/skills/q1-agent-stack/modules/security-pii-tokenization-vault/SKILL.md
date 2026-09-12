---
name: security-pii-tokenization-vault
description: "Criptografia de envelope determinística e tokenização com preservação de formato (FPE) para dados sensíveis."
domain: security
status: unverified
source_repo: kreftamarcio/q1-agent-stack@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-pii-tokenization-vault/SKILL.md
license: MIT
---

# Security Pii Tokenization Vault

Substitui dados de identificação pessoal (CPF, cartão, telefone) por tokens não reversíveis ou criptografados via envelope seguro.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Armazenamento e trânsito de dados regulados por LGPD/GDPR e conformidade com PCI-DSS.
- **Quando Recusar:** Dados analíticos não sensíveis ou agregados estatisticamente sem valor individual.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityPiiTokenizationVaultInputSchema = z.object({
  piiType: z.enum(["CPF", "CREDIT_CARD", "EMAIL", "PHONE", "SSN"]),
  plainValue: z.string(),
  formatPreservingRequired: z.boolean().default(true)
}).strict();

export const SecurityPiiTokenizationVaultOutputSchema = z.object({
  tokenizedValue: z.string(),
  envelopeKeyId: z.string().uuid(),
  maskedPreview: z.string(),
  isComplianceProtected: z.boolean()
}).strict();

export type TSecurityPiiTokenizationVaultInput = z.infer<typeof SecurityPiiTokenizationVaultInputSchema>;
export type TSecurityPiiTokenizationVaultOutput = z.infer<typeof SecurityPiiTokenizationVaultOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Valida o formato inicial do dado de identificação pessoal.
2. Gera chave de dados efêmera e aplica cifra autenticada AES-256-GCM ou algoritmo FF3-1.
3. Armazena o mapeamento criptografado em cofre de segurança isolado com acesso restrito.
4. Retorna o token com preservação de formato e a pré-visualização mascarada para uso operacional.

## 4. Guardrails & Invariantes de Segurança
O dado em texto claro nunca deve ser persistido em tabelas de aplicação geral ou logs de execução.
