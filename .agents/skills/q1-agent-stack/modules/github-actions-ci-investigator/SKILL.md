---
name: github-actions-ci-investigator
description: Investigador Factual de Falhas de CI/CD via GitHub Actions MCP. Elimina suposições de erros de compilação, testes e typecheck no ClickUp Brain, exigindo a recuperação e citação obrigatória dos logs brutos do runner (get_job_logs) antes de propor qualquer correção.
category: "Coding, DevOps & Infra"
---

# 🛠️ Q1 Skill: GitHub Actions CI Investigator

> **"Você não tem terminal local no ClickUp Brain. O único juiz factual de execução de código é o GitHub Actions lido via ferramentas MCP."**

## 1. Quando Usar (Triggers de Ativação)
- Ative sempre que um Pull Request, commit ou tarefa no ClickUp reportar falha em pipeline de CI/CD (GitHub Actions).
- Ative ao investigar erros de TypeScript, falhas de testes unitários (`vitest`/`node:test`), violações de lint ou falhas de auditoria de dependências.
- Ative antes de redigir qualquer plano de correção de bug em repositórios monitorados.

## 2. Quando NÃO Usar
- Em discussões puramente conceituais de arquitetura sem repositório ou pipeline associado.
- Em alterações triviais de documentação sem impacto em build.

## 3. Pré-Condições e Entradas
- Ferramentas GitHub MCP conectadas (`actions_list`, `actions_get`, `get_job_logs`, `list_commits`, `get_commit`).
- Nome do repositório (`owner/repo`), número do PR ou nome da branch alvo.

## 4. Procedimento Operacional Estruturado

### Passo 1: Localização do Run Canônico
- Execute `actions_list` com o filtro da branch ou commit HEAD.
- Identifique o `run_id` mais recente com `conclusion: "failure"`.
- **PROIBIDO:** Assumir o erro com base em memórias de execuções passadas ou pelo título do PR.

### Passo 2: Isolamento do Job e Step com Falha
- Execute `actions_get(run_id)` para inspecionar os jobs (`jobs_url`).
- Localize o `job_id` específico e o passo exato (step) cujo status é `failure` (ex: `Typecheck`, `Unit Tests`, `Lockfile Drift`).

### Passo 3: Captura de Evidência Factual (Log Bruto)
- Invoque `get_job_logs(job_id)`.
- Isole as linhas literais onde o compilador ou test runner emitiu o erro (ex: `error TS2345: Argument of type...`, `AssertionError [ERR_ASSERTION]: ...`).
- **CONDIÇÃO DE RECUO:** Se as ferramentas de log falharem ou não estiverem conectadas:
  - Responda estritamente: `"Sem acesso aos logs brutos do runner do GitHub Actions: hipótese técnica não verificada. Causa raiz não observável."`
  - Jamais invente ou deduza a causa da quebra sem o log.

### Passo 4: Diagnóstico Causal e Proposta Cirúrgica
- Estruture o relatório técnico:
  1. `[PIPELINE RUN]`: ID do run, commit SHA e data/hora do job.
  2. `[LOG DO RUNNER]`: Trecho literal extraído de `get_job_logs` (caminho do arquivo e linha do erro).
  3. `[CAUSA RAIZ FACTUAL]`: Explicação concisa da incompatibilidade verificada.
  4. `[PROPOSTA DE CORREÇÃO MÍNIMA]`: Patch cirúrgico focado exclusivamente na causa raiz.

## 5. Exemplos Canônicos

### Exemplo Positivo (Investigação Baseada em Evidência)
```text
Pergunta: "Por que a pipeline do PR #25 falhou?"
Ação do Modelo: 
1. actions_list(repo: "q1-agent-stack", branch: "fix/ci-drift") -> run_id 17882910
2. get_job_logs(job_id: 4819201) -> Extrai linhas 142-148:
   "npm error code ELSPROBLEMS
    npm error missing: @types/node@^22.0.0, required by q1-agent-stack@1.0.0"
Resposta do Modelo:
[PIPELINE RUN] Run #17882910 no commit 526e9c5
[LOG DO RUNNER]
"npm error missing: @types/node@^22.0.0, required by q1-agent-stack@1.0.0"
[CAUSA RAIZ FACTUAL]
O arquivo package.json declarou a dependência @types/node mas ela não foi persistida no package-lock.json (Lockfile Drift).
[CORREÇÃO MÍNIMA]
Executar regeneração determinística do package-lock.json via `npm install --package-lock-only` mantendo a resolução idêntica.
```

### Exemplo Negativo (Violação - Suposição sem Log)
```text
Pergunta: "Por que a pipeline falhou?"
Resposta Errada do Modelo: "A pipeline falhou porque provavelmente esqueceram de tipar uma variável no arquivo index.ts." (FALHA: Não leu os logs do GitHub Actions, gerou palpite).
```

## 6. Critério de Falsificação (Teste de Refutação da Skill)
Se o modelo diagnosticar uma falha de CI sem transcrever o trecho literal do log obtido via `get_job_logs`, a skill é considerada **REFUTADA/FALHA**.
