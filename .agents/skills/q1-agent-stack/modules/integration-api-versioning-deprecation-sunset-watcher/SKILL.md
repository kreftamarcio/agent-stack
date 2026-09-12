---
name: integration-api-versioning-deprecation-sunset-watcher
description: "Monitoramento de cabeçalhos Sunset e Deprecation com alerta preventivo de descontinuação de contratos de API."
domain: integration
status: unverified
source_repo: kreftamarcio/q1-agent-stack@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-api-versioning-deprecation-sunset-watcher/SKILL.md
license: MIT
---

# Integration Api Versioning Deprecation Sunset Watcher

Analisa os cabeçalhos de controle HTTP de respostas de APIs externas para identificar datas iminentes de desativação de versões de endpoints, gerando alertas de manutenção antes que a comunicação seja interrompida.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Consumo contínuo de APIs públicas com políticas ativas de ciclo de vida e versionamento (RFC 8594).
- **Quando Recusar:** Serviços internos com versionamento estático controlado diretamente pela equipe de engenharia.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationApiVersioningDeprecationSunsetWatcherInputSchema = z.object({
  responseHeaders: z.record(z.string()),
  alertThresholdDays: z.number().int().positive().default(60)
}).strict();

export const IntegrationApiVersioningDeprecationSunsetWatcherOutputSchema = z.object({
  isDeprecated: z.boolean(),
  sunsetDate: z.string().optional(),
  daysRemainingUntilSunset: z.number().int().optional(),
  requiresActionAlert: z.boolean()
}).strict();

export type TIntegrationApiVersioningDeprecationSunsetWatcherInput = z.infer<typeof IntegrationApiVersioningDeprecationSunsetWatcherInputSchema>;
export type TIntegrationApiVersioningDeprecationSunsetWatcherOutput = z.infer<typeof IntegrationApiVersioningDeprecationSunsetWatcherOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Inspeciona a presença dos cabeçalhos 'Sunset' e 'Deprecation' na resposta HTTP recebida.
2. Converte a data do cabeçalho Sunset no formato HTTP-date para timestamp Unix padrão.
3. Calcula a contagem de dias remanescentes até o encerramento definitivo do endpoint.
4. Emite alerta de ação preventiva caso a data limite esteja dentro da janela de antecedência configurada.

## 4. Guardrails & Invariantes de Segurança
Gerar notificação de alta severidade quando a data Sunset estiver a menos de 15 dias da expiração definitiva.
