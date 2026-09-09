# deploy/ — criação das Skills via MCP (DRY RUN — NÃO EXECUTADO)
Pré-condições: (1) usuário confirmou no Skills Hub que a tarefa de teste z9c630k294 aparece como Skill; (2) autorização nomeada: "crie S0–S4 (e P1) em draft".
Para cada arquivo params-*.json: ExecuteIntegration(action="clickup__clickup_create_task", paramsFile="deploy/params-<key>.json") → guardar task_id → clickup_get_task(include=["description","custom_fields"]) e comparar name, status=draft, task_type=ai_skill, Summary, Category, sha256 da descrição.
Campos: list_id 901819647177 (Skills) · status draft · task_type ai_skill · custom_fields Category (e91c4cb7-…; opção por skill) e Summary (b9c2cbb9-…; = linha "Quando usar" do arquivo).
P1 não deve ser instalada para uso automático (é procedimento de curadoria) — criar em draft e manter draft, ou não criar.
Rollback: clickup_update_task(status="disabled") (reversível) ou clickup_delete_task (irreversível; autorização por item).
Orçamento: 6 criações + 6 releituras = 12 chamadas MCP.
