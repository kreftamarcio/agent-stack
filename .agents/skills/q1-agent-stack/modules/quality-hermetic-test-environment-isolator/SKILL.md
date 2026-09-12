---
name: quality-hermetic-test-environment-isolator
description: "Garantia de isolamento hermético do ambiente de testes bloqueando chamadas de rede e variáveis globais."
domain: quality
status: unverified
source_repo: kreftamarcio/q1-agent-stack@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-hermetic-test-environment-isolator/SKILL.md
license: MIT
---

# Quality Hermetic Test Environment Isolator

Executa suítes de teste em sandbox estrita onde acessos não autorizados à rede externa, portas abertas locais ou caminhos de arquivos fora da pasta temporária são interceptados e bloqueados.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Testes que devem ser 100% reproduzíveis independentemente do computador ou ambiente onde rodam.
- **Quando Recusar:** Testes de integração final de fumaça (smoke tests) que propositalmente testam conexões de infraestrutura.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityHermeticTestEnvironmentIsolatorInputSchema = z.object({
  allowedHostnames: z.array(z.string()).default([]),
  isolatedDirectoryPath: z.string(),
  interceptSyscalls: z.boolean().default(true)
}).strict();

export const QualityHermeticTestEnvironmentIsolatorOutputSchema = z.object({
  isHermetic: z.boolean(),
  networkAttemptsBlocked: z.array(z.string()),
  unauthorizedFileAccesses: z.array(z.string())
}).strict();

export type TQualityHermeticTestEnvironmentIsolatorInput = z.infer<typeof QualityHermeticTestEnvironmentIsolatorInputSchema>;
export type TQualityHermeticTestEnvironmentIsolatorOutput = z.infer<typeof QualityHermeticTestEnvironmentIsolatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Configura interceptores de chamadas HTTP/TCP a nível de runtime e processo.
2. Redireciona operações de gravação de arquivos para diretório temporário isolado por processo.
3. Executa a suíte de testes monitorando tentativas de acesso a recursos não declarados.
4. Emite falha catastrófica caso o teste tente contatar a internet sem autorização expressa.

## 4. Guardrails & Invariantes de Segurança
Testes unitários herméticos devem passar mesmo sem conexão ativa com a internet.
