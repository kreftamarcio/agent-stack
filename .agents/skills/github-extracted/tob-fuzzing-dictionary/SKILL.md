---
name: tob-fuzzing-dictionary
description: Habilidade técnica canônica e auditada para Tob Fuzzing Dictionary, com suporte a contratos estritos Zod e blindagem anti-alucinação.
domain: quality
category: AI_AGENTS_ORCHESTRATION
---

# 🧠 Tob Fuzzing Dictionary

## 1. Visão Geral e Propósito
Esta habilidade estabelece os procedimentos operacionais para **Tob Fuzzing Dictionary** no ecossistema Q1 Agent Stack.
- **Domínio Canônico:** `quality`
- **Categoria Técnica:** `AI_AGENTS_ORCHESTRATION`
- **Repositório de Origem:** trailofbits/skills
- **Fonte Primária Verificada:** [https://raw.githubusercontent.com/trailofbits/skills/main/plugins/testing-handbook-skills/skills/fuzzing-dictionary/SKILL.md](https://raw.githubusercontent.com/trailofbits/skills/main/plugins/testing-handbook-skills/skills/fuzzing-dictionary/SKILL.md)

## 2. Quando Usar (Positive Triggers)
- Ative para automação, arquitetura ou auditoria relacionada a Tob Fuzzing Dictionary.
- Utilize quando a operação exigir garantias determinísticas, idempotência e observabilidade ponta a ponta.
- Execute em pipelines de verificação contínua e orquestração de subagentes.

## 3. Quando NÃO Usar (Anti-Hallucination Boundaries)
- **NÃO use** para tarefas fora do escopo estrito de AI_AGENTS_ORCHESTRATION.
- **NÃO use** quando não houver evidências primárias rastreáveis.
- Proibida a execução sem validação de tipos em tempo de execução.

## 4. Procedimentos e Comandos Executáveis
```bash
# 1. Verificação do ambiente
node -v && npm run typecheck

# 2. Execução determinística com coleta de evidência
npx tsx scripts/execute-tob-fuzzing-dictionary.ts --evidence=true

# 3. Auditoria de segurança e gates
npm run gate:no-fake-auth
```

## 5. Contratos Estritos e Invariantes Zod
```typescript
import { z } from "zod";

export const tob_fuzzing_dictionary_InputSchema = z.object({
  id: z.string().min(1),
  evidenceRequired: z.literal(true),
  payload: z.record(z.any()),
  timestamp: z.string().datetime(),
}).strict();

export const tob_fuzzing_dictionary_OutputSchema = z.object({
  success: z.boolean(),
  hash: z.string().length(64),
  metrics: z.record(z.number()),
  logs: z.array(z.string()),
}).strict();
```

## 6. Circuit Breaker & Resiliência
- **Retentativas:** Máximo de 3 tentativas com backoff exponencial.
- **Timeout Máximo:** 120.000ms com cancelamento gracioso.
- **Fail-Closed:** Falhas de validação interrompem o fluxo sem efeitos colaterais.

## 7. Referências e Padrão
- **Standard:** Q1 Canonical Enterprise Standard
- **Repositório:** [trailofbits/skills](https://raw.githubusercontent.com/trailofbits/skills/main/plugins/testing-handbook-skills/skills/fuzzing-dictionary/SKILL.md)
- **Licença:** MIT / Open Source
