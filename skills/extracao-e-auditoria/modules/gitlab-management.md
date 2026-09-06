# GitLab Management

> Módulo da skill `extracao-e-auditoria`. Equivalente GitLab de `github-management.md`.

## Objetivo
Gerir configurações operacionais de projetos GitLab de forma padronizada e auditável: proteções, CI, templates e higiene de tokens.

## Fontes de dados (API GitLab)
| Dado | Endpoint |
|---|---|
| Configurações do projeto | `GET/PUT /projects/:id` |
| Branches protegidas | `POST/DELETE /projects/:id/protected_branches` |
| Variáveis CI | `GET/POST/PUT /projects/:id/variables` |
| Access tokens do projeto | `GET /projects/:id/access_tokens` |
| Webhooks | `GET /projects/:id/hooks` |

## Baseline padrão Q1 (aplicar/verificar)
1. Default branch protegida: merge via MR, push direto `no one`, force-push desabilitado.
2. `only_allow_merge_if_pipeline_succeeds: true` e discussões resolvidas antes do merge.
3. `remove_source_branch_after_merge: true`; squash opcional.
4. Variáveis sensíveis: `protected + masked`; nenhuma credencial em texto plano.
5. Tokens de projeto com expiração ≤90 dias e escopo mínimo; webhooks apenas HTTPS com secret token.
6. Templates ativos: `.gitlab/merge_request_templates/` e `.gitlab/issue_templates/` presentes.

## Procedimento
1. Extrair configuração atual do projeto.
2. Comparar contra o baseline; gerar diff de conformidade.
3. Propor plano de mudanças (uma mudança por item, reversível, com endpoint e payload).
4. Após aprovação humana, aplicar e re-verificar (leitura pós-escrita obrigatória).

## Saída esperada
```yaml
management_report:
  conformidade: <0-100>
  divergencias: [<config: atual -> esperado>]
  plano: [<acao + endpoint + rollback>]
  aplicado: <bool>
```

## Guardrails
- Toda escrita precede de aprovação humana e possui rollback documentado.
- `max_attempts: 3` por operação; falha persistente ⇒ abortar e reportar, nunca degradar proteções para "fazer passar".
