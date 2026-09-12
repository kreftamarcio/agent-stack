---
name: quality-zero-flakiness-retry-quota-limiter
description: "Imposição de cotas estritas de retentativas para testes impedindo mascaramento de instabilidades crônicas."
domain: quality
status: unverified
source_repo: kreftamarcio/q1-agent-stack@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-zero-flakiness-retry-quota-limiter/SKILL.md
license: MIT
---

# Quality Zero Flakiness Retry Quota Limiter

Audita configurações de CI desativando retentativas infinitas de testes e exigindo que a suíte passe na primeira tentativa, falhando o build se qualquer teste necessitar de reexecução espúria.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Portões de aceitação de PR em repositórios de alta qualidade de engenharia.
- **Quando Recusar:** Redes instáveis conhecidas durante testes preliminares de integração externa.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityZeroFlakinessRetryQuotaLimiterInputSchema = z.object({
  ciConfigurationFileContent: z.string(),
  maxAllowedRetries: z.number().int().min(0).max(2).default(0)
}).strict();

export const QualityZeroFlakinessRetryQuotaLimiterOutputSchema = z.object({
  isCompliant: z.boolean(),
  declaredRetriesCount: z.number().int(),
  warningMessage: z.string().optional()
}).strict();

export type TQualityZeroFlakinessRetryQuotaLimiterInput = z.infer<typeof QualityZeroFlakinessRetryQuotaLimiterInputSchema>;
export type TQualityZeroFlakinessRetryQuotaLimiterOutput = z.infer<typeof QualityZeroFlakinessRetryQuotaLimiterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Inspeciona o arquivo de configuração do orquestrador de testes (Jest, Vitest, Playwright).
2. Localiza as diretivas de retries automáticos em caso de falha de teste.
3. Valida se a quantidade de repetições está limitada à cota permitida pela política de engenharia.
4. Se exceder a cota, falha a validação exigindo que o teste instável seja corrigido na raiz.

## 4. Guardrails & Invariantes de Segurança
Nunca permitir mais de 1 retry em CI, com meta estabelecida de zero retries para aprovação de release.
