---
name: quality-playwright-resilient-locator-enforcer
description: "Auditoria e garantia de seletores resilientes e auto-espera (auto-wait) em testes de interface com Playwright."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-playwright-resilient-locator-enforcer/SKILL.md
license: MIT
---

# Quality Playwright Resilient Locator Enforcer

Inspeciona especificações de testes E2E eliminando seletores frágeis baseados em hierarquia CSS ou XPath absoluto, exigindo atributos semânticos, papéis ARIA e auto-espera determinística.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Testes end-to-end de aplicações web modernas com renderização dinâmica e elementos reativos.
- **Quando Recusar:** Testes de APIs REST/GraphQL headless sem interface gráfica de usuário.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityPlaywrightResilientLocatorEnforcerInputSchema = z.object({
  playwrightTestFileContent: z.string(),
  forbiddenPatterns: z.array(z.string()).default(["waitForTimeout", "xpath=//div", "class*='css-'"])
}).strict();

export const QualityPlaywrightResilientLocatorEnforcerOutputSchema = z.object({
  isCompliant: z.boolean(),
  fragileSelectorsFound: z.array(z.object({ line: z.number(), snippet: z.string(), suggestedFix: z.string() })),
  hardcodedSleepsCount: z.number().int().nonnegative()
}).strict();

export type TQualityPlaywrightResilientLocatorEnforcerInput = z.infer<typeof QualityPlaywrightResilientLocatorEnforcerInputSchema>;
export type TQualityPlaywrightResilientLocatorEnforcerOutput = z.infer<typeof QualityPlaywrightResilientLocatorEnforcerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Analisa a sintaxe do arquivo de teste em busca de seletores baseados em classes CSS geradas automaticamente ou caminhos absolutos.
2. Detecta o uso de esperas cegas temporais (hardcoded sleeps/waitForTimeout).
3. Recomenda a substituição por seletores de acessibilidade (getByRole, getByText, getByTestId).
4. Bloqueia a integração do teste caso contenha esperas temporais arbitrárias.

## 4. Guardrails & Invariantes de Segurança
Proibir categoricamente sleeps temporais arbitrários em testes E2E, exigindo asserções de espera por estado de componente.
