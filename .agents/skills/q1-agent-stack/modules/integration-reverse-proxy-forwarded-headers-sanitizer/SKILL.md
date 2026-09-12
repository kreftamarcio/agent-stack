---
name: integration-reverse-proxy-forwarded-headers-sanitizer
description: "Sanitização e conferência de cabeçalhos de encaminhamento (X-Forwarded-For, Forwarded) contra spoofing de IP."
domain: integration
status: unverified
source_repo: kreftamarcio/q1-agent-stack@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-reverse-proxy-forwarded-headers-sanitizer/SKILL.md
license: MIT
---

# Integration Reverse Proxy Forwarded Headers Sanitizer

Examina e higieniza a cadeia de endereços IP fornecida em cabeçalhos de proxy reverso, descartando entradas inseridas por clientes não autorizados e isolando o endereço IP verificado do cliente originário.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Serviços de borda, APIs públicas e firewalls de aplicação que dependem de IP para rate limiting ou geolocalização.
- **Quando Recusar:** Aplicações que operam diretamente na borda sem intermediários de rede ou proxies reversos.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationReverseProxyForwardedHeadersSanitizerInputSchema = z.object({
  rawForwardedForHeader: z.string(),
  trustedProxyCidrRanges: z.array(z.string()),
  remoteSocketAddress: z.string().ip()
}).strict();

export const IntegrationReverseProxyForwardedHeadersSanitizerOutputSchema = z.object({
  verifiedClientIp: z.string().ip(),
  isUntrustedHopDetected: z.boolean(),
  hopsEvaluatedCount: z.number().int().positive()
}).strict();

export type TIntegrationReverseProxyForwardedHeadersSanitizerInput = z.infer<typeof IntegrationReverseProxyForwardedHeadersSanitizerInputSchema>;
export type TIntegrationReverseProxyForwardedHeadersSanitizerOutput = z.infer<typeof IntegrationReverseProxyForwardedHeadersSanitizerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Divide a lista de endereços IP do cabeçalho X-Forwarded-For em ordem cronológica de encaminhamento.
2. Inspeciona a cadeia de trás para frente verificando se cada salto pertence aos blocos CIDR de proxies confiáveis.
3. Interrompe a retroação no primeiro endereço IP que não pertença a um proxy confiável configurado.
4. Retorna esse endereço como o IP legítimo do cliente final descartando qualquer prefixo injetado pelo chamador.

## 4. Guardrails & Invariantes de Segurança
Nunca utilizar o primeiro endereço IP de X-Forwarded-For sem verificar a confiabilidade dos proxies intermediários.
