---
name: security-dnssec-dane-validator
description: "Validação de assinaturas DNSSEC e registros TLSA para garantia de autenticidade de chaves públicas TLS contra spoofing de DNS."
domain: security
status: unverified
source_repo: kreftamarcio/q1-agent-stack@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-dnssec-dane-validator/SKILL.md
license: MIT
---

# Security Dnssec Dane Validator

Verifica a cadeia de custódia DNSSEC desde a raiz (.) até o domínio de destino e valida se a chave pública do certificado TLS corresponde ao registro TLSA (DANE).

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sistemas de mensageria segura (MTA-STS/DANE), comunicações bancárias e validação de chaves de servidores federações.
- **Quando Recusar:** Resolução de domínios em redes locais que não suportam ou não assinam zonas DNSSEC.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityDnssecDaneValidatorInputSchema = z.object({
  domainName: z.string(),
  serverCertFingerprintSha256: z.string().regex(/^[0-9a-f]{64}$/),
  dnssecResolverIp: z.string().ip().optional()
}).strict();

export const SecurityDnssecDaneValidatorOutputSchema = z.object({
  isDnssecValid: z.boolean(),
  isTlsaMatched: z.boolean(),
  trustChainSecure: z.boolean(),
  validationLog: z.array(z.string())
}).strict();

export type TSecurityDnssecDaneValidatorInput = z.infer<typeof SecurityDnssecDaneValidatorInputSchema>;
export type TSecurityDnssecDaneValidatorOutput = z.infer<typeof SecurityDnssecDaneValidatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Consulta registros DNSKEY, DS e RRSIG para o domínio alvo.
2. Valida criptograficamente a assinatura RRSIG com a chave da zona pai subindo até a âncora de confiança da raiz.
3. Recupera o registro TLSA (porta 443 TCP) e extrai a especificação de associação de certificado.
4. Compara a impressão digital do certificado TLS recebido no handshake contra o registro TLSA autenticado pelo DNSSEC.

## 4. Guardrails & Invariantes de Segurança
Se o registro DNSSEC indicar falha de assinatura (BOGUS), a conexão TLS deve ser interrompida imediatamente.
