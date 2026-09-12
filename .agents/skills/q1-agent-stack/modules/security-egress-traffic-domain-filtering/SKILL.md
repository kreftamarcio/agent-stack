---
name: security-egress-traffic-domain-filtering
description: "Firewall de saída em nível de proxy permitindo tráfego externo apenas para FQDNs explícitos na allowlist."
domain: security
status: unverified
source_repo: kreftamarcio/q1-agent-stack@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-egress-traffic-domain-filtering/SKILL.md
license: MIT
---

# Security Egress Traffic Domain Filtering

Intercepta todo o tráfego de rede gerado pelos contêineres e pods com destino à internet pública, bloqueando conexões que não pertençam aos domínios autorizados.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Prevenção de exfiltração de dados e bloqueio de canais de comando e controle (C2) em ambientes corporativos e workloads de IA.
- **Quando Recusar:** Aplicações de navegador aberto ao usuário onde qualquer domínio da web aberta precisa ser consultado diretamente.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityEgressTrafficDomainFilteringInputSchema = z.object({
  destinationFqdn: z.string(),
  destinationPort: z.number().int().min(1).max(65535),
  allowedDomainList: z.array(z.string()).min(1)
}).strict();

export const SecurityEgressTrafficDomainFilteringOutputSchema = z.object({
  isEgressAllowed: z.boolean(),
  blockedReason: z.string().optional(),
  enforcedProxyAction: z.enum(["FORWARD", "DROP", "ALERT"])

}).strict();

export type TSecurityEgressTrafficDomainFilteringInput = z.infer<typeof SecurityEgressTrafficDomainFilteringInputSchema>;
export type TSecurityEgressTrafficDomainFilteringOutput = z.infer<typeof SecurityEgressTrafficDomainFilteringOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Intercepta o pacote SYN ou a requisição HTTP CONNECT no proxy de saída de rede.
2. Inspeciona o Server Name Indication (SNI) e o FQDN de destino solicitado.
3. Compara o FQDN contra a lista de permissões explícitas de domínios corporativos autorizados.
4. Se o destino não estiver explicitamente aprovado, derruba a conexão imediatamente e registra alerta de segurança.

## 4. Guardrails & Invariantes de Segurança
Bloquear conexões diretas por endereço IP numérico sem resolução reversa e validação de FQDN aprovado.
