---
name: integration-dns-failover-multi-origin-resolver
description: "Resolução de DNS dinâmica com failover automático e balanceamento entre múltiplos endereços de origem."
domain: integration
status: unverified
source_repo: kreftamarcio/q1-agent-stack@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-dns-failover-multi-origin-resolver/SKILL.md
license: MIT
---

# Integration Dns Failover Multi Origin Resolver

Implementa resolução de nomes resiliente que monitora a saúde de cada endereço IP retornado pelas consultas DNS, roteando chamadas para nós alternativos quando o nó principal apresentar falhas de conexão consecutivas.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Clientes de integração acessando serviços com redundância geográfica em múltiplos datacenters.
- **Quando Recusar:** Ambientes locais em que todo o tráfego seja roteado por balanceadores de carga internos gerenciados.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationDnsFailoverMultiOriginResolverInputSchema = z.object({
  serviceDomainName: z.string(),
  knownOriginIps: z.array(z.string().ip()),
  unhealthyHostTtlSeconds: z.number().int().positive().default(60)
}).strict();

export const IntegrationDnsFailoverMultiOriginResolverOutputSchema = z.object({
  selectedTargetIp: z.string().ip(),
  healthyCandidatesCount: z.number().int().positive(),
  isFailoverActive: z.boolean()
}).strict();

export type TIntegrationDnsFailoverMultiOriginResolverInput = z.infer<typeof IntegrationDnsFailoverMultiOriginResolverInputSchema>;
export type TIntegrationDnsFailoverMultiOriginResolverOutput = z.infer<typeof IntegrationDnsFailoverMultiOriginResolverOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Consulta a tabela de saúde dos endereços IP associados ao domínio do serviço de destino.
2. Remove temporariamente nós marcados como inoperantes pelo monitor de conectividade.
3. Seleciona o endereço ativo prioritário ou aplica alternância round-robin entre os candidatos saudáveis.
4. Redireciona a conexão para o IP selecionado e agenda sondagem para reintegração dos nós com falha.

## 4. Guardrails & Invariantes de Segurança
Evitar cache estático perpétuo de endereços IP ignorando o valor TTL fornecido pelo registro DNS.
