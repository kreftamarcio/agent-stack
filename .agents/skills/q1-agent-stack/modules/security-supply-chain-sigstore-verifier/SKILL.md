---
name: security-supply-chain-sigstore-verifier
description: "Verificação criptográfica de atestações de procedência e assinaturas SLSA de artefatos de build via Sigstore Cosign e Rekor."
domain: security
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-supply-chain-sigstore-verifier/SKILL.md
license: MIT
---

# Security Supply Chain Sigstore Verifier

Verifica a integridade de imagens de contêineres e binários inspecionando atestações criptográficas e registro de transparência imutável.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Pipelines de deploy em Kubernetes, promoção de contêineres e verificação de integridade de dependências.
- **Quando Recusar:** Ambientes de desenvolvimento local offline sem acesso à chave de validação ou log de transparência.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecuritySupplyChainSigstoreVerifierInputSchema = z.object({
  imageDigest: z.string().regex(/^sha256:[0-9a-f]{64}$/),
  expectedIssuer: z.string().url(),
  expectedSubject: z.string(),
  rekorLogEntryId: z.string().optional()
}).strict();

export const SecuritySupplyChainSigstoreVerifierOutputSchema = z.object({
  isVerified: z.boolean(),
  slsaLevel: z.enum(["SLSA_BUILD_L1", "SLSA_BUILD_L2", "SLSA_BUILD_L3"]),
  verificationTimestamp: z.string().datetime(),
  signerIdentity: z.string()
}).strict();

export type TSecuritySupplyChainSigstoreVerifierInput = z.infer<typeof SecuritySupplyChainSigstoreVerifierInputSchema>;
export type TSecuritySupplyChainSigstoreVerifierOutput = z.infer<typeof SecuritySupplyChainSigstoreVerifierOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Extrai a assinatura do contêiner e o certificado OIDC efêmero associado ao digest da imagem.
2. Valida se a raiz de confiança Sigstore autentica a autoridade certificadora intermediária Fulcio.
3. Consulta a entrada no registro de transparência Rekor confirmando o registro temporal imutável.
4. Compara a identidade do emissor do workflow GitHub Actions com o sujeito esperado.

## 4. Guardrails & Invariantes de Segurança
Imagens sem assinatura criptográfica comprovada no Rekor devem ser rejeitadas pelo admission controller.
