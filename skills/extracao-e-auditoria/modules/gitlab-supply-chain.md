# GitLab Supply Chain

> Módulo da skill `extracao-e-auditoria`. Equivalente GitLab de `github-supply-chain.md`. Integra com `@q1digital/agent-supply-chain-firewall`.

## Objetivo
Auditar a cadeia de suprimentos de software: dependências, SBOM, proveniência de artefatos e integridade do lockfile.

## Fontes de dados
| Dado | Fonte |
|---|---|
| Dependências detectadas | Relatório Dependency Scanning (artefato `gl-dependency-scanning-report.json`) |
| Lista de dependências | `GET /projects/:id/dependencies` (Ultimate) |
| Pacotes publicados | `GET /projects/:id/packages` |
| Lockfile | `package-lock.json` (integridade `sha512`, resolved URLs) |

## Procedimento
1. **Lockfile**: toda entrada com hash de integridade; `resolved` apontando apenas para registries aprovados (sem URLs http, git+ ou domínios desconhecidos).
2. **Dependências de risco**: nomes suspeitos de typosquatting no escopo `@q1digital/*` e vizinhos; pacotes sem release há >2 anos em caminhos críticos.
3. **Vulnerabilidades transitivas**: cruzar relatório de Dependency Scanning com profundidade da dependência (direta vs. transitiva).
4. **Proveniência**: artefatos publicados no Package Registry devem originar de pipeline da default branch (não de branch arbitrária).
5. **Licenças**: incompatibilidades com AGPL-3.0 do monorepo.

## Saída esperada
```yaml
supply_chain_audit:
  lockfile_integro: <bool>
  registries_nao_aprovados: [<urls>]
  typosquatting_suspeitos: [<pacotes>]
  vulns: {criticas: n, altas: n}
  licencas_incompativeis: [<pacote: licenca>]
  veredicto: <aprovado | bloqueado>
```

## Guardrails
- Dependência nova de fonte não aprovada ⇒ bloqueio automático até revisão humana.
- Nunca sugerir instalação de pacote não verificado no registry oficial.
