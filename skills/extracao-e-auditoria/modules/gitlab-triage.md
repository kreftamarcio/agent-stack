# GitLab Triage

> Módulo da skill `extracao-e-auditoria`. Equivalente GitLab de `github-triage.md`.

## Objetivo
Triar issues e MRs de forma determinística: classificar, priorizar, deduplicar e rotear para o domínio correto do monorepo.

## Fontes de dados (API GitLab)
| Dado | Endpoint |
|---|---|
| Issues | `GET /projects/:id/issues?state=opened` |
| MRs | `GET /projects/:id/merge_requests?state=opened` |
| Labels | `GET /projects/:id/labels` |

## Matriz de classificação
| Critério | Regra |
|---|---|
| Severidade | S1 (produção parada) → S4 (cosmético), baseada em impacto declarado + módulo afetado |
| Domínio | Mapear para `agents`, `rag`, `mlops`, `distributed`, `security`, `plugins` pelo path/descrição |
| Duplicata | Similaridade de título + módulo + sintoma; marcar com link para a issue canônica |
| Incompleta | Sem passos de reprodução ou módulo ⇒ solicitar via template `Bug.md` |

## Procedimento
1. Listar itens abertos sem label de triagem.
2. Aplicar a matriz; anexar labels (`bug`/`feature`, severidade, domínio).
3. Duplicatas: comentar com referência à canônica e sugerir fechamento (não fechar automaticamente).
4. S1/S2: sinalizar para escalação imediata com justificativa.
5. Emitir resumo de triagem com contagens por domínio e severidade.

## Saída esperada
```yaml
triagem:
  processados: <n>
  por_severidade: {S1: n, S2: n, S3: n, S4: n}
  duplicatas: [<iid -> canonica>]
  incompletas: [<iids>]
  escalacoes: [<iids S1/S2>]
```

## Guardrails
- Nunca fechar issues automaticamente; apenas sugerir com evidência.
- Classificação deve citar o trecho da issue que a sustenta (anti-alucinação source-driven).
