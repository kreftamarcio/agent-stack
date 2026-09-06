# GitLab Pipelines Diagnostics

> Módulo da skill `extracao-e-auditoria`. Equivalente GitLab de `github-actions-diagnostics.md`.

## Objetivo
Diagnosticar pipelines CI/CD com falha em projetos GitLab, produzindo causa-raiz baseada em evidências (logs), nunca em suposições.

## Pré-condições
- Token/sessão com escopo `read_api` no projeto alvo.
- `max_attempts: 3` para qualquer retry; backoff exponencial.

## Fontes de dados (API GitLab)
| Dado | Endpoint |
|---|---|
| Pipelines do projeto | `GET /projects/:id/pipelines` |
| Jobs de um pipeline | `GET /projects/:id/pipelines/:pipeline_id/jobs` |
| Log (trace) de um job | `GET /projects/:id/jobs/:job_id/trace` |
| Pipelines downstream | `GET /projects/:id/pipelines/:pipeline_id/bridges` |
| Lint da configuração | `POST /projects/:id/ci/lint` |

## Procedimento
1. Identificar o pipeline com falha (por MR, branch ou URL).
2. Listar jobs com `status=failed`; se vazio, inspecionar bridges/downstream antes de concluir "sem falhas".
3. Pipeline `failed` sem `started_at` ⇒ erro de configuração CI (YAML rejeitado), não ausência de falha.
4. Extrair o trace de cada job falho; classificar a falha: código (teste/lint/typecheck), infraestrutura (runner, timeout, OOM), dependência (registry, rede) ou configuração (YAML, variáveis ausentes).
5. Citar no relatório a linha exata do log que sustenta cada conclusão.

## Saída esperada
```yaml
diagnostico:
  pipeline_id: <int>
  jobs_falhos: [<nome>: <classe_de_falha>]
  causa_raiz: <string com evidência citada>
  acao_recomendada: <fix | retry | escalate>
  confianca: <alta | media | baixa>
```

## Guardrails
- Não re-executar pipelines automaticamente sem aprovação humana.
- Falha de infraestrutura intermitente: no máximo 1 retry sugerido; reincidência ⇒ escalar.
- Nunca inferir causa-raiz sem trecho de log correspondente (princípio source-driven).
