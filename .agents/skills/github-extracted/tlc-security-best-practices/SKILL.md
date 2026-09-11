---
name: tlc-security-best-practices
description: Habilidade técnica canônica e auditada para Tlc Security Best Practices, com suporte a contratos estritos Zod e blindagem anti-alucinação.
domain: security
category: SECURITY_DEVSECOPS
---

# 🧠 Tlc Security Best Practices

## 1. Visão Geral e Propósito
Esta habilidade estabelece os procedimentos operacionais para **Tlc Security Best Practices** no ecossistema Q1 Agent Stack.
- **Domínio Canônico:** `security`
- **Categoria Técnica:** `SECURITY_DEVSECOPS`
- **Repositório de Origem:** tech-leads-club/agent-skills
- **Fonte Primária Verificada:** [https://raw.githubusercontent.com/tech-leads-club/agent-skills/main/packages/skills-catalog/skills/(security)/security-best-practices/SKILL.md](https://raw.githubusercontent.com/tech-leads-club/agent-skills/main/packages/skills-catalog/skills/(security)/security-best-practices/SKILL.md)

## 2. Quando Usar (Positive Triggers)
- Ative para automação, arquitetura ou auditoria relacionada a Tlc Security Best Practices.
- Utilize quando a operação exigir garantias determinísticas, idempotência e observabilidade ponta a ponta.
- Execute em pipelines de verificação contínua e orquestração de subagentes.

## 3. Quando NÃO Usar (Anti-Hallucination Boundaries)
- **NÃO use** para tarefas fora do escopo estrito de SECURITY_DEVSECOPS.
- **NÃO use** quando não houver evidências primárias rastreáveis.
- Proibida a execução sem validação de tipos em tempo de execução.

## 4. Procedimentos e Comandos Executáveis
```bash
# 1. Verificação do ambiente
node -v && npm run typecheck

# 2. Execução determinística com coleta de evidência
npx tsx scripts/execute-tlc-security-best-practices.ts --evidence=true

# 3. Auditoria de segurança e gates
npm run gate:no-fake-auth
```

## 5. Contratos Estritos e Invariantes Zod
```typescript
import { z } from "zod";

export const tlc_security_best_practices_InputSchema = z.object({
  id: z.string().min(1),
  evidenceRequired: z.literal(true),
  payload: z.record(z.any()),
  timestamp: z.string().datetime(),
}).strict();

export const tlc_security_best_practices_OutputSchema = z.object({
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
- **Repositório:** [tech-leads-club/agent-skills](https://raw.githubusercontent.com/tech-leads-club/agent-skills/main/packages/skills-catalog/skills/(security)/security-best-practices/SKILL.md)
- **Licença:** MIT / Open Source
