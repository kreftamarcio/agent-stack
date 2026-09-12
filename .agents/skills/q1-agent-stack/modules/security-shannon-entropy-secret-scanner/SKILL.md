---
name: security-shannon-entropy-secret-scanner
description: "Detecção probabilística de chaves criptográficas e tokens de alta entropia via cálculo de entropia de Shannon em strings."
domain: security
status: unverified
source_repo: kreftamarcio/q1-agent-stack@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-shannon-entropy-secret-scanner/SKILL.md
license: MIT
---

# Security Shannon Entropy Secret Scanner

Calcula a densidade de informação por caractere em strings literais contidas no código-fonte, detectando credenciais vazadas e tokens privados.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Varredura contínua de repositórios, PRs e commits para prevenção de vazamento de segredos.
- **Quando Recusar:** Validação de formato de hashes de integridade conhecidos ou UUIDs de identificação pública.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityShannonEntropySecretScannerInputSchema = z.object({
  contentSnippet: z.string(),
  minStringLength: z.number().int().min(16).default(20),
  shannonThreshold: z.number().min(3.0).max(6.0).default(4.5)
}).strict();

export const SecurityShannonEntropySecretScannerOutputSchema = z.object({
  secretsDetected: z.array(z.object({
    candidate: z.string(),
    entropy: z.number(),
    characterSet: z.enum(["BASE64", "HEX", "ALPHANUMERIC"]),
    riskLevel: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"])
  })),
  totalScanned: z.number().int().nonnegative()
}).strict();

export type TSecurityShannonEntropySecretScannerInput = z.infer<typeof SecurityShannonEntropySecretScannerInputSchema>;
export type TSecurityShannonEntropySecretScannerOutput = z.infer<typeof SecurityShannonEntropySecretScannerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Tokeniza o código-fonte extraindo literais de strings candidatas.
2. Computa a frequência de cada caractere na string e calcula H = -sum(p * log2(p)).
3. Compara a entropia calculada contra o threshold calibrado para o conjunto de caracteres.
4. Identifica e sinaliza segredos de alta entropia para rotação imediata.

## 4. Guardrails & Invariantes de Segurança
Nunca imprimir ou persistir o valor do segredo detectado em logs legíveis ou relatórios não mascarados.
