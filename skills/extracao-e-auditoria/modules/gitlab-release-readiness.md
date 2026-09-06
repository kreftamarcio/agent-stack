# GitLab Release Readiness

> Módulo da skill `extracao-e-auditoria`. Equivalente GitLab de `github-release-readiness.md`.

## Objetivo
Verificar formalmente se um projeto/pacote está pronto para release, com checklist auditável e veto automático em caso de pendência crítica.

## Fontes de dados (API GitLab)
| Dado | Endpoint |
|---|---|
| Releases | `GET /projects/:id/releases` |
| Tags | `GET /projects/:id/repository/tags` |
| Milestones | `GET /projects/:id/milestones` |
| Pipelines da default branch | `GET /projects/:id/pipelines?ref=<default>` |
| Issues abertas por milestone | `GET /projects/:id/issues?milestone=<title>&state=opened` |

## Checklist de prontidão
1. **Pipeline verde** na default branch (último pipeline `success`, incluindo jobs de segurança).
2. **Milestone limpo**: zero issues/MRs abertos vinculados ao milestone da release.
3. **Versionamento**: tag semver proposta é maior que a última tag; sem colisão.
4. **Changelog**: entradas cobrindo todos os MRs mesclados desde a última tag (comparar via `GET /projects/:id/repository/compare`).
5. **Segurança**: sem vulnerabilidades críticas abertas (ver módulo `gitlab-repository-security`).
6. **Documentação**: `PACKAGES_MANIFEST.md` e READMEs dos pacotes afetados atualizados.

## Saída esperada
```yaml
release_readiness:
  versao_proposta: <semver>
  checklist: {pipeline: ok, milestone: ok, versao: ok, changelog: pendente, seguranca: ok, docs: ok}
  veredicto: <GO | NO-GO>
  bloqueios: [<lista com links>]
```

## Guardrails
- Qualquer item crítico pendente ⇒ `NO-GO` automático, sem exceções discricionárias.
- O agente não cria a tag/release; apenas emite o veredicto para aprovação humana.
