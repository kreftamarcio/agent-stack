---
name: security-mtls-certificate-binding-validator
description: "Validação mTLS mútua em gateway com vinculação de certificado de cliente (certificate thumbprint binding) para zero-trust mesh."
domain: security
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-mtls-certificate-binding-validator/SKILL.md
license: MIT
---

# Security Mtls Certificate Binding Validator

Verifica certificados de cliente X.509 na camada TLS associando a impressão digital criptográfica à identidade do chamador na aplicação.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Comunicação inter-serviços em arquiteturas de microsserviços e gateways de pagamento de alta criticidade.
- **Quando Recusar:** Tráfego de usuários finais na internet pública onde certificados de cliente não são distribuídos.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityMtlsCertificateBindingValidatorInputSchema = z.object({
  clientCertThumbprintSha256: z.string().regex(/^[0-9a-f]{64}$/),
  clientCertSubjectDn: z.string(),
  expectedServiceSpn: z.string(),
  notAfterTimestamp: z.string().datetime()
}).strict();

export const SecurityMtlsCertificateBindingValidatorOutputSchema = z.object({
  isAuthorized: z.boolean(),
  isCertExpired: z.boolean(),
  meshIdentity: z.string(),
  denialReason: z.string().optional()
}).strict();

export type TSecurityMtlsCertificateBindingValidatorInput = z.infer<typeof SecurityMtlsCertificateBindingValidatorInputSchema>;
export type TSecurityMtlsCertificateBindingValidatorOutput = z.infer<typeof SecurityMtlsCertificateBindingValidatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Inspeciona o handshake TLS verificando se o certificado do cliente foi emitido pela CA interna confiável.
2. Valida a vigência temporal garantindo que a data atual é anterior a notAfterTimestamp.
3. Extrai a impressão digital SHA-256 do certificado e valida contra a base de serviços autorizados.
4. Propaga a identidade criptográfica comprovada nos cabeçalhos downstream assinados.

## 4. Guardrails & Invariantes de Segurança
Certificados revogados na CRL ou com chave pública fraca (< 2048 bits RSA ou curva inadequada) devem ser recusados imediatamente.
