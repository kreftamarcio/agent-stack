# GitLab Repository Security

> Módulo da skill `extracao-e-auditoria`. Equivalente GitLab de `github-repository-security.md`.

## Objetivo
Auditar a postura de segurança de um projeto GitLab: proteções, scanners habilitados, segredos e vulnerabilidades.

## Fontes de dados (API GitLab)
| Dado | Endpoint |
|---|---|
| Branches protegidas | `GET /projects/:id/protected_branches` |
| Regras de aprovação | `GET /projects/:id/approval_rules` |
| Vulnerabilidades | `GET /projects/:id/vulnerabilities` (Ultimate) |
| Deploy tokens/keys | `GET /projects/:id/deploy_tokens`, `/deploy_keys` |
| Variáveis CI | `GET /projects/:id/variables` (auditar `protected`/`masked`) |

## Procedimento
1. **Proteções**: default branch protegida? Push direto bloqueado? Force-push desabilitado?
2. **Scanners**: SAST, Secret Detection e Dependency Scanning presentes no `.gitlab-ci.yml` e executando (verificar jobs nos últimos pipelines).
3. **Segredos**: variáveis CI sensíveis com `masked: true`; nenhum segredo em arquivos versionados (`.env` real, chaves privadas).
4. **Acessos**: tokens de deploy expirados ou sem uso; membros com access level acima do necessário (least privilege).
5. **Vulnerabilidades**: listar críticas/altas abertas com idade (SLA: crítica > 7 dias = violação).

## Saída esperada
```yaml
security_posture:
  score: <0-100>
  protecoes: {default_branch: ok, force_push: bloqueado}
  scanners: {sast: ativo, secret_detection: ativo, dependency_scanning: ativo}
  violacoes: [<achado + severidade + link>]
  acoes_prioritarias: [<top 3>]
```

## Guardrails
- Read-only: este módulo nunca altera configurações; gera plano para aprovação.
- Achados de segredo exposto: reportar caminho e commit, **nunca** reproduzir o valor do segredo.
