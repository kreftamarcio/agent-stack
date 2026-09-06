# GitLab MR Investigation

> Módulo da skill `extracao-e-auditoria`. Equivalente GitLab de `github-pr-investigation.md`.

## Objetivo
Investigar merge requests: estado, diffs, discussões, aprovações e saúde do pipeline, gerando um dossiê auditável.

## Fontes de dados (API GitLab)
| Dado | Endpoint |
|---|---|
| Detalhes do MR | `GET /projects/:id/merge_requests/:iid` |
| Diffs | `GET /projects/:id/merge_requests/:iid/diffs` |
| Discussões/notas | `GET /projects/:id/merge_requests/:iid/notes` |
| Aprovações | `GET /projects/:id/merge_requests/:iid/approvals` |
| Pipelines do MR | `GET /projects/:id/merge_requests/:iid/pipelines` |
| Commits do MR | `GET /projects/:id/merge_requests/:iid/commits` |

## Procedimento
1. Coletar metadados: estado, `detailed_merge_status`, conflitos, draft, labels, milestones.
2. Analisar o diff: escopo (arquivos/módulos `@q1digital/*` afetados), tamanho, riscos (mudanças em contratos Zod, CI, segurança).
3. Auditar discussões: threads não resolvidas, feedback ignorado, aprovações pendentes.
4. Correlacionar commits com a descrição do MR: detectar mudanças não documentadas (drift descrição vs. diff).
5. Verificar pipeline mais recente: nunca reportar MR como "pronto" com pipeline falho ou ausente.

## Saída esperada
```yaml
dossie_mr:
  iid: <int>
  risco: <baixo | medio | alto>
  modulos_afetados: [<paths>]
  threads_abertas: <int>
  pipeline: <status>
  drift_descricao_diff: <bool + evidencia>
  pronto_para_merge: <bool + justificativa>
```

## Guardrails
- Separação implementação/auditoria: quem escreveu o MR não executa esta investigação sobre o próprio MR.
- Toda afirmação sobre o conteúdo deve referenciar arquivo e hunk do diff.
