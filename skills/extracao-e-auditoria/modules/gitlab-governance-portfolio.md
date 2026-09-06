# GitLab Governance Portfolio

> Módulo da skill `extracao-e-auditoria`. Equivalente GitLab de `github-governance-portfolio.md`.

## Objetivo
Auditar governança no nível de grupo/portfólio: membros, permissões, padrões de configuração e conformidade entre projetos.

## Fontes de dados (API GitLab)
| Dado | Endpoint |
|---|---|
| Projetos do grupo | `GET /groups/:id/projects` |
| Membros (diretos e herdados) | `GET /groups/:id/members/all` |
| Frameworks de compliance | `GET /groups/:id/compliance_frameworks` |
| Eventos de auditoria | `GET /groups/:id/audit_events` (Premium+) |

## Procedimento
1. **Membros**: inventariar access levels; sinalizar Owners/Maintainers em excesso e contas inativas >90 dias.
2. **Padrões por projeto**: verificar em cada projeto do portfólio — default branch protegida, MR approvals ≥1, pipeline obrigatório para merge, visibilidade correta.
3. **Drift de configuração**: comparar projetos contra o baseline de governança (`AI_GOVERNANCE.md`); listar desvios.
4. **Auditoria**: amostrar audit events recentes para ações sensíveis (mudança de visibilidade, remoção de proteção, novos tokens).
5. Consolidar score de governança por projeto e do portfólio.

## Saída esperada
```yaml
governanca_portfolio:
  projetos_auditados: <n>
  score_medio: <0-100>
  desvios_criticos: [<projeto: desvio>]
  membros_flagados: [<user: motivo>]
  plano_remediacao: [<acao priorizada>]
```

## Guardrails
- Read-only; mudanças de permissão exigem aprovação humana explícita.
- Nomear usuários apenas com evidência objetiva (access level, última atividade), sem juízo especulativo.
