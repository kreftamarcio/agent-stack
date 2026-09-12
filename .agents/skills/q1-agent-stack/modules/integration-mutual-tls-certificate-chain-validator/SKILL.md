---
name: integration-mutual-tls-certificate-chain-validator
description: "Validação antecipada de cadeias de certificados mTLS, conformidade de nomes SAN e alerta de expiração."
domain: integration
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-mutual-tls-certificate-chain-validator/SKILL.md
license: MIT
---

# Integration Mutual Tls Certificate Chain Validator

Inspeciona certificados digitais X.509 de cliente e servidor garantindo integridade criptográfica da cadeia de certificação, validação estrita de Subject Alternative Names e aviso de renovação para evitar apagões.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Comunicação entre serviços corporativos em arquiteturas Zero-Trust e conexões com instituições financeiras.
- **Quando Recusar:** Serviços públicos de consumo em massa onde autenticação por mTLS é inviável no cliente.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationMutualTlsCertificateChainValidatorInputSchema = z.object({
  peerCertificatePem: z.string(),
  trustedCaBundlePem: z.string(),
  expectedHostnames: z.array(z.string()),
  expirationWarningDays: z.number().int().positive().default(30)
}).strict();

export const IntegrationMutualTlsCertificateChainValidatorOutputSchema = z.object({
  isValidChain: z.boolean(),
  matchedSan: z.string().optional(),
  daysUntilExpiration: z.number().int(),
  needsRenewalNotice: z.boolean()
}).strict();

export type TIntegrationMutualTlsCertificateChainValidatorInput = z.infer<typeof IntegrationMutualTlsCertificateChainValidatorInputSchema>;
export type TIntegrationMutualTlsCertificateChainValidatorOutput = z.infer<typeof IntegrationMutualTlsCertificateChainValidatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Realiza o parsing dos certificados no formato PEM extraindo atributos de validade e extensões SAN.
2. Valida a assinatura do certificado contra o pacote de autoridades certificadoras de confiança fornecido.
3. Compara o hostname da conexão com a lista de Subject Alternative Names permitidos no certificado.
4. Computa a data de expiração e aciona alerta preventivo se o vencimento estiver abaixo da margem de segurança.

## 4. Guardrails & Invariantes de Segurança
Rejeitar sumariamente conexões com certificados autoassinados não explicitamente registrados no truststore configurado.
