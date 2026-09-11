# deploy/v0.2 — melhorias autenticadas (NÃO APLICADAS)
Estado das Skills no Brain em 2026-09-08 12:58 (UTC-3): TODAS `active` (ativadas ~03:12–03:14 UTC-3, não por mim). Editar Skill ativa = mudança em produção → exige autorização nomeada ("aplique v0.2 em S0, S1, S4 e P1").
Aplicação: ExecuteIntegration(clickup__clickup_update_task, paramsFile="deploy/v0.2/update-<key>.json") → get_task → conferir início/fim e Summary inalterado.
Rollback: Description history no Skills Hub, ou update_task com deploy/params-<key>.json (v0.1).
Diffs em diff-<key>.patch. S2 e S3 não mudam nesta versão.
