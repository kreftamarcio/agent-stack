---
name: security-ssrf-dns-rebinding-mitigation
description: "Bloqueio estrito de SSRF na camada de transporte com resolução de IP pré-vôo e isolamento de ranges privados e metadados cloud."
domain: security
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-ssrf-dns-rebinding-mitigation/SKILL.md
license: MIT
---

# Security Ssrf Dns Rebinding Mitigation

Resolve o endereço IP do destino antes de abrir o socket e intercepta ataques de DNS Rebinding, impedindo requisições a 127.0.0.1, 169.254.169.254 e subredes RFC1918.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Webhooks de saída, crawlers, downloads de avatares e proxies reversos orientados pelo usuário.
- **Quando Recusar:** Comunicação interna de serviço para serviço em rede mesh privada com credenciais mTLS dedicadas.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecuritySsrfDnsRebindingMitigationInputSchema = z.object({
  targetUrl: z.string().url(),
  allowedProtocols: z.array(z.enum(["http", "https"])).default(["https"]),
  allowPrivateNetworks: z.literal(false).default(false)
}).strict();

export const SecuritySsrfDnsRebindingMitigationOutputSchema = z.object({
  resolvedIp: z.string().ip(),
  isSafe: z.boolean(),
  blockedReason: z.string().optional(),
  enforcedSocketTimeoutMs: z.number().int().positive()
}).strict();

export type TSecuritySsrfDnsRebindingMitigationInput = z.infer<typeof SecuritySsrfDnsRebindingMitigationInputSchema>;
export type TSecuritySsrfDnsRebindingMitigationOutput = z.infer<typeof SecuritySsrfDnsRebindingMitigationOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Efetua a resolução DNS do FQDN capturando todos os registros A e AAAA.
2. Inspeciona cada IP resolvido verificando se pertence a faixas privadas, link-local, loopback ou CGNAT.
3. Bloqueia imediatamente se o IP pertencer a 169.254.169.254 (metadados de cloud provider) ou 127.0.0.0/8.
4. Força a conexão HTTP direta no IP validado através de Custom Transport para neutralizar DNS rebinding.

## 4. Guardrails & Invariantes de Segurança
Nunca permitir redirecionamentos HTTP automáticos para URLs que não passem novamente pela checagem de IP pré-vôo.
