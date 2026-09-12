---
name: integration-secret-masking-http-log-sanitizer
description: "Sanitização de logs de tráfego HTTP com mascaramento rigoroso de segredos, tokens e chaves de API."
domain: integration
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-secret-masking-http-log-sanitizer/SKILL.md
license: MIT
---

# Integration Secret Masking Http Log Sanitizer

Examina corpos e cabeçalhos de requisições e respostas de integração antes de sua persistência em ferramentas de log, substituindo tokens Bearer, senhas e chaves privadas por máscaras seguras.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Middleware de auditoria, interceptores de clientes HTTP e sistemas de observabilidade de integração.
- **Quando Recusar:** Ambientes de teste locais isolados em que dados sensíveis não existam ou sejam meros mocks.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationSecretMaskingHttpLogSanitizerInputSchema = z.object({
  rawLogData: z.record(z.unknown()),
  sensitiveKeyPatterns: z.array(z.string()).default(['token', 'secret', 'password', 'key', 'auth']),
  maskReplacementString: z.string().default('***MASKED***')
}).strict();

export const IntegrationSecretMaskingHttpLogSanitizerOutputSchema = z.object({
  sanitizedLogData: z.record(z.unknown()),
  secretsMaskedCount: z.number().int().nonnegative(),
  isCompletelySanitized: z.boolean()
}).strict();

export type TIntegrationSecretMaskingHttpLogSanitizerInput = z.infer<typeof IntegrationSecretMaskingHttpLogSanitizerInputSchema>;
export type TIntegrationSecretMaskingHttpLogSanitizerOutput = z.infer<typeof IntegrationSecretMaskingHttpLogSanitizerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Percorre a estrutura de dados em profundidade inspecionando chaves de cabeçalhos e propriedades JSON.
2. Aplica casamento por padrões regex e palavras-chave de risco sobre os nomes dos campos.
3. Substitui os valores de campos vulneráveis pela máscara definida preservando o restante da estrutura.
4. Retorna o registro higienizado liberado para envio a repositórios de log centralizados.

## 4. Guardrails & Invariantes de Segurança
Nunca permitir que exceções não tratadas no sanitizador causem o vazamento dos logs em formato não mascarado.
