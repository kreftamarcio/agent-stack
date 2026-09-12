---
name: automation-webhook-payload-sanitizer-firewall
description: "Firewall e sanitizador de payloads de webhooks para expurgação de injeções de script, comandos e payload poisoning."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-webhook-payload-sanitizer-firewall/SKILL.md
license: MIT
---

# Automation Webhook Payload Sanitizer Firewall

Analisa o corpo bruto recebido em webhooks desinfetando strings de injeção SQL, sequências perigosas de script XSS e manipulações de protótipo de objetos antes que os dados alcancem as regras de negócio.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Ponto de entrada público de recepção de webhooks oriundos de fontes heterogêneas ou não-confiáveis.
- **Quando Recusar:** Fluxos internos autenticados de máquina para máquina com esquemas binários fechados (gRPC).

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationWebhookPayloadSanitizerFirewallInputSchema = z.object({
  untrustedBodyJson: z.string(),
  stripHtmlTags: z.boolean().default(true),
  preventPrototypePollution: z.boolean().default(true)
}).strict();

export const AutomationWebhookPayloadSanitizerFirewallOutputSchema = z.object({
  sanitizedJson: z.string(),
  wasTampered: z.boolean(),
  sanitizedFieldsCount: z.number().int().nonnegative(),
  firewallAlerts: z.array(z.string())
}).strict();

export type TAutomationWebhookPayloadSanitizerFirewallInput = z.infer<typeof AutomationWebhookPayloadSanitizerFirewallInputSchema>;
export type TAutomationWebhookPayloadSanitizerFirewallOutput = z.infer<typeof AutomationWebhookPayloadSanitizerFirewallOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Faz o parsing seguro do JSON rejeitando chaves perigosas como __proto__, constructor e prototype.
2. Percorre recursivamente todas as propriedades de string normalizando codificação UTF-8 e expurgando tags HTML.
3. Detecta tentativas de injeção de comandos de shell ou caracteres de escape em parâmetros críticos.
4. Retorna a carga sanitizada pronta para consumo seguro pelos nós subsequentes da esteira.

## 4. Guardrails & Invariantes de Segurança
Descartar sumariamente payloads com mais de 2 MB ou com profundidade de aninhamento superior a 10 níveis.
