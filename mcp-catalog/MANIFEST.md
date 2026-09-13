# 🌐 Q1 Agent Stack — Master MCP & API Catalog

Este diretório centraliza o catálogo completo de ferramentas **Model Context Protocol (MCP)** e APIs integradas ao Q1 Agent Stack.

### 📊 Métricas Consolidadas
- **Total de Servidores MCP Ativos:** 13
- **Total de Ferramentas Catalogadas:** 482
- **Última Atualização:** 2026-09-13T00:04:59.384Z

### 🛠️ Servidores & Ferramentas

| Servidor MCP | Ferramentas | Descrição Principal | Instruções |
| :--- | :--- | :--- | :--- |
| **`clickup`** | **58** | Gestão completa de tarefas, documentos, canais de chat, sprints e automações corporativas | — |
| **`clickup-local-readonly`** | **20** | Cache local de alta velocidade, health checks e cruzamento de tarefas com ClickUp Brain | — |
| **`cloudflare`** | **89** | Infraestrutura edge global: Workers, D1 SQLite, KV, R2 Storage, Queues, Workflows e IA | ✅ Sim |
| **`context7`** | **2** | Resolução de bibliotecas e busca em documentações oficiais atualizadas em tempo real | ✅ Sim |
| **`crawlforge`** | **30** | Extração avançada, web scraping stealth, geração de LLMs.txt e pesquisa profunda | ✅ Sim |
| **`firecrawl`** | **25** | Extração profunda via Firecrawl v1/v2 | ✅ Sim |
| **`firecrawl-mcp`** | **27** | Suíte Firecrawl v2: scrape, crawl assíncrono, map de sitemaps e busca em papers científicos | ✅ Sim |
| **`gemini-api-docs`** | **2** | Documentação e SDKs oficiais dos modelos Google Gemini e Gemma | ✅ Sim |
| **`github`** | **26** | Gestão completa de repositórios, commits, branches, issues, pull requests e buscas de código | — |
| **`gitlab`** | **117** | Governança enterprise: pipelines CI/CD, MRs, branches protegidas e catálogo de componentes CI | — |
| **`hyperagent`** | **8** | Orquestração de threads de agentes, aprovações de execução e fluxos multi-agente | — |
| **`linear`** | **73** | Gestão de issues de engenharia de produto, ciclos, projetos e times | ✅ Sim |
| **`tavily`** | **5** | Motor de busca inteligente otimizado para factualidade e agentes autônomos | ✅ Sim |


## 📋 Detalhamento das Ferramentas por Servidor

### 🔹 CLICKUP (58 ferramentas)

<details>
<summary>Clique para ver as 58 ferramentas disponíveis</summary>

- `clickup_add_tag_to_task`
- `clickup_add_task_dependency`
- `clickup_add_task_link`
- `clickup_add_task_to_list`
- `clickup_add_time_entry`
- `clickup_attach_task_file`
- `clickup_create_comment`
- `clickup_create_document`
- `clickup_create_document_page`
- `clickup_create_folder`
- `clickup_create_list`
- `clickup_create_list_in_folder`
- `clickup_create_reminder`
- `clickup_create_task`
- `clickup_create_task_comment`
- `clickup_delete_comment`
- `clickup_delete_task`
- `clickup_download_task_attachment`
- `clickup_filter_tasks`
- `clickup_find_member_by_name`
- `clickup_get_bulk_tasks_time_in_status`
- `clickup_get_chat_channel_messages`
- `clickup_get_chat_channels`
- `clickup_get_chat_message_replies`
- `clickup_get_current_time_entry`
- `clickup_get_custom_fields`
- `clickup_get_document_pages`
- `clickup_get_folder`
- `clickup_get_list`
- `clickup_get_task`
- `clickup_get_task_comments`
- `clickup_get_task_time_in_status`
- `clickup_get_threaded_comments`
- `clickup_get_time_entries`
- `clickup_get_workspace_hierarchy`
- `clickup_get_workspace_members`
- `clickup_list_document_pages`
- `clickup_merge_document`
- `clickup_merge_document_page`
- `clickup_merge_tasks`
- `clickup_move_task`
- `clickup_remove_tag_from_task`
- `clickup_remove_task_dependency`
- `clickup_remove_task_from_list`
- `clickup_remove_task_link`
- `clickup_request_attachment_upload`
- `clickup_resolve_assignees`
- `clickup_search`
- `clickup_search_reminders`
- `clickup_send_chat_message`
- `clickup_start_time_tracking`
- `clickup_stop_time_tracking`
- `clickup_update_comment`
- `clickup_update_document_page`
- `clickup_update_folder`
- `clickup_update_list`
- `clickup_update_reminder`
- `clickup_update_task`

</details>

### 🔹 CLICKUP-LOCAL-READONLY (20 ferramentas)

<details>
<summary>Clique para ver as 20 ferramentas disponíveis</summary>

- `clickup_ai_analyze_task`
- `clickup_ai_cross_reference_brain`
- `clickup_ai_force_skills_to_brain`
- `clickup_ai_get_skills_catalog`
- `clickup_ai_sprint_summary`
- `clickup_ai_validate_skills`
- `clickup_clear_cache`
- `clickup_get_cache_metrics`
- `clickup_get_current_user`
- `clickup_get_folder_lists`
- `clickup_get_folders`
- `clickup_get_health`
- `clickup_get_hierarchy_tree`
- `clickup_get_space_lists`
- `clickup_get_spaces`
- `clickup_get_task`
- `clickup_get_task_comments`
- `clickup_get_tasks`
- `clickup_get_teams`
- `clickup_get_time_entries`

</details>

### 🔹 CLOUDFLARE (89 ferramentas)

<details>
<summary>Clique para ver as 89 ferramentas disponíveis</summary>

- `ai_embeddings`
- `ai_get_model`
- `ai_image_generation`
- `ai_inference`
- `ai_list_models`
- `ai_text_generation`
- `analytics_get`
- `cron_create`
- `cron_delete`
- `cron_list`
- `cron_update`
- `d1_create_database`
- `d1_delete_database`
- `d1_list_databases`
- `d1_query`
- `do_alarm_delete`
- `do_alarm_list`
- `do_alarm_set`
- `do_create_namespace`
- `do_delete_namespace`
- `do_delete_object`
- `do_get_object`
- `do_list_namespaces`
- `do_list_objects`
- `domain_list`
- `env_var_bulk_set`
- `env_var_delete`
- `env_var_list`
- `env_var_set`
- `get_kvs`
- `kv_delete`
- `kv_get`
- `kv_list`
- `kv_put`
- `queue_create`
- `queue_delete`
- `queue_delete_message`
- `queue_get`
- `queue_get_message`
- `queue_list`
- `queue_send_batch`
- `queue_send_message`
- `queue_update_visibility`
- `r2_create_bucket`
- `r2_delete_bucket`
- `r2_delete_object`
- `r2_get_object`
- `r2_list_buckets`
- `r2_list_objects`
- `r2_put_object`
- `route_create`
- `route_delete`
- `route_list`
- `route_update`
- `secret_delete`
- `secret_list`
- `secret_put`
- `service_binding_create`
- `service_binding_delete`
- `service_binding_list`
- `service_binding_update`
- `template_create_worker`
- `template_get`
- `template_list`
- `version_get`
- `version_list`
- `version_rollback`
- `wfp_add_custom_domain`
- `wfp_create_dispatch_namespace`
- `wfp_delete_dispatch_namespace`
- `wfp_list_custom_domains`
- `wfp_list_dispatch_namespaces`
- `wfp_remove_custom_domain`
- `worker_delete`
- `worker_deploy`
- `worker_get`
- `worker_list`
- `worker_put`
- `workers_analytics_search`
- `workflow_create`
- `workflow_delete`
- `workflow_execute`
- `workflow_get`
- `workflow_list`
- `workflow_update`
- `wrangler_config_get`
- `wrangler_config_update`
- `zones_get`
- `zones_list`

</details>

### 🔹 CONTEXT7 (2 ferramentas)

<details>
<summary>Clique para ver as 2 ferramentas disponíveis</summary>

- `query-docs`
- `resolve-library-id`

</details>

### 🔹 CRAWLFORGE (30 ferramentas)

<details>
<summary>Clique para ver as 30 ferramentas disponíveis</summary>

- `agent`
- `analyze_content`
- `batch_scrape`
- `crawl_deep`
- `deep_research`
- `extract_content`
- `extract_embedded_state`
- `extract_links`
- `extract_metadata`
- `extract_structured`
- `extract_text`
- `extract_with_llm`
- `fetch_url`
- `generate_llms_txt`
- `get_batch_results`
- `list_ollama_models`
- `localization`
- `map_site`
- `process_document`
- `read_result`
- `reddit_search`
- `scrape`
- `scrape_structured`
- `scrape_template`
- `scrape_with_actions`
- `search_web`
- `serp_rank`
- `stealth_mode`
- `summarize_content`
- `track_changes`

</details>

### 🔹 FIRECRAWL (25 ferramentas)

<details>
<summary>Clique para ver as 25 ferramentas disponíveis</summary>

- `firecrawl_agent`
- `firecrawl_agent_status`
- `firecrawl_check_crawl_status`
- `firecrawl_crawl`
- `firecrawl_developer_search`
- `firecrawl_feedback`
- `firecrawl_interact`
- `firecrawl_interact_stop`
- `firecrawl_map`
- `firecrawl_monitor_check`
- `firecrawl_monitor_checks`
- `firecrawl_monitor_create`
- `firecrawl_monitor_delete`
- `firecrawl_monitor_get`
- `firecrawl_monitor_list`
- `firecrawl_monitor_run`
- `firecrawl_monitor_update`
- `firecrawl_parse`
- `firecrawl_research_inspect_paper`
- `firecrawl_research_read_paper`
- `firecrawl_research_related_papers`
- `firecrawl_research_search_papers`
- `firecrawl_scrape`
- `firecrawl_search`
- `firecrawl_search_feedback`

</details>

### 🔹 FIRECRAWL-MCP (27 ferramentas)

<details>
<summary>Clique para ver as 27 ferramentas disponíveis</summary>

- `firecrawl_agent`
- `firecrawl_agent_status`
- `firecrawl_check_crawl_status`
- `firecrawl_crawl`
- `firecrawl_developer_search`
- `firecrawl_extract`
- `firecrawl_feedback`
- `firecrawl_interact`
- `firecrawl_interact_stop`
- `firecrawl_map`
- `firecrawl_monitor_check`
- `firecrawl_monitor_checks`
- `firecrawl_monitor_create`
- `firecrawl_monitor_delete`
- `firecrawl_monitor_get`
- `firecrawl_monitor_list`
- `firecrawl_monitor_run`
- `firecrawl_monitor_update`
- `firecrawl_parse`
- `firecrawl_research_inspect_paper`
- `firecrawl_research_read_paper`
- `firecrawl_research_related_papers`
- `firecrawl_research_search_github`
- `firecrawl_research_search_papers`
- `firecrawl_scrape`
- `firecrawl_search`
- `firecrawl_search_feedback`

</details>

### 🔹 GEMINI-API-DOCS (2 ferramentas)

<details>
<summary>Clique para ver as 2 ferramentas disponíveis</summary>

- `gemini_get_doc`
- `gemini_search_docs`

</details>

### 🔹 GITHUB (26 ferramentas)

<details>
<summary>Clique para ver as 26 ferramentas disponíveis</summary>

- `add_issue_comment`
- `create_branch`
- `create_issue`
- `create_or_update_file`
- `create_pull_request`
- `create_pull_request_review`
- `create_repository`
- `fork_repository`
- `get_file_contents`
- `get_issue`
- `get_pull_request`
- `get_pull_request_comments`
- `get_pull_request_files`
- `get_pull_request_reviews`
- `get_pull_request_status`
- `list_commits`
- `list_issues`
- `list_pull_requests`
- `merge_pull_request`
- `push_files`
- `search_code`
- `search_issues`
- `search_repositories`
- `search_users`
- `update_issue`
- `update_pull_request_branch`

</details>

### 🔹 GITLAB (117 ferramentas)

<details>
<summary>Clique para ver as 117 ferramentas disponíveis</summary>

- `approve_merge_request`
- `bulk_publish_draft_notes`
- `create_branch`
- `create_commit_status`
- `create_draft_note`
- `create_group`
- `create_issue`
- `create_issue_emoji_reaction`
- `create_issue_link`
- `create_issue_note`
- `create_issue_note_emoji_reaction`
- `create_label`
- `create_merge_request`
- `create_merge_request_discussion_note`
- `create_merge_request_emoji_reaction`
- `create_merge_request_note`
- `create_merge_request_note_emoji_reaction`
- `create_merge_request_thread`
- `create_note`
- `create_or_update_file`
- `create_repository`
- `delete_branch`
- `delete_draft_note`
- `delete_issue`
- `delete_issue_emoji_reaction`
- `delete_issue_link`
- `delete_issue_note_emoji_reaction`
- `delete_label`
- `delete_merge_request_discussion_note`
- `delete_merge_request_emoji_reaction`
- `delete_merge_request_note`
- `delete_merge_request_note_emoji_reaction`
- `discover_tools`
- `download_attachment`
- `fork_repository`
- `get_branch`
- `get_branch_diffs`
- `get_ci_catalog_resource`
- `get_commit`
- `get_commit_diff`
- `get_draft_note`
- `get_file_blame`
- `get_file_contents`
- `get_issue`
- `get_issue_link`
- `get_label`
- `get_merge_request`
- `get_merge_request_approval_state`
- `get_merge_request_conflicts`
- `get_merge_request_diffs`
- `get_merge_request_file_diff`
- `get_merge_request_note`
- `get_merge_request_notes`
- `get_merge_request_version`
- `get_namespace`
- `get_project`
- `get_project_events`
- `get_protected_branch`
- `get_repository_tree`
- `get_user`
- `get_users`
- `health_check`
- `list_branches`
- `list_ci_catalog_resources`
- `list_commit_statuses`
- `list_commits`
- `list_draft_notes`
- `list_events`
- `list_group_iterations`
- `list_group_members`
- `list_group_merge_requests`
- `list_group_projects`
- `list_issue_discussions`
- `list_issue_emoji_reactions`
- `list_issue_links`
- `list_issue_note_emoji_reactions`
- `list_issues`
- `list_labels`
- `list_merge_request_changed_files`
- `list_merge_request_diffs`
- `list_merge_request_emoji_reactions`
- `list_merge_request_note_emoji_reactions`
- `list_merge_request_pipelines`
- `list_merge_request_versions`
- `list_merge_requests`
- `list_namespaces`
- `list_project_members`
- `list_projects`
- `list_protected_branches`
- `list_todos`
- `mark_all_todos_done`
- `mark_todo_done`
- `merge_merge_request`
- `mr_discussions`
- `my_issues`
- `protect_branch`
- `publish_draft_note`
- `push_files`
- `resolve_merge_request_thread`
- `search_repositories`
- `unapprove_merge_request`
- `unprotect_branch`
- `update_default_branch`
- `update_draft_note`
- `update_issue`
- `update_issue_description_patch`
- `update_issue_note`
- `update_label`
- `update_merge_request`
- `update_merge_request_discussion_note`
- `update_merge_request_note`
- `update_project`
- `upload_markdown`
- `validate_ci_lint`
- `validate_project_ci_lint`
- `verify_namespace`
- `whoami`

</details>

### 🔹 HYPERAGENT (8 ferramentas)

<details>
<summary>Clique para ver as 8 ferramentas disponíveis</summary>

- `create_attachment_upload`
- `create_thread`
- `get_thread`
- `list_agents`
- `list_pending_approvals`
- `list_threads`
- `resolve_approval`
- `send_message`

</details>

### 🔹 LINEAR (73 ferramentas)

<details>
<summary>Clique para ver as 73 ferramentas disponíveis</summary>

- `create_attachment`
- `create_attachment_from_upload`
- `create_initiative_label`
- `create_issue_label`
- `delete_attachment`
- `delete_comment`
- `delete_diff_comment`
- `delete_status_update`
- `extract_images`
- `get_agent_skill`
- `get_attachment`
- `get_diff`
- `get_diff_threads`
- `get_document`
- `get_initiative`
- `get_issue`
- `get_issue_status`
- `get_milestone`
- `get_notifications`
- `get_project`
- `get_release`
- `get_release_note`
- `get_status_updates`
- `get_team`
- `get_template`
- `get_user`
- `get_workspace`
- `list_agent_skills`
- `list_comments`
- `list_cycles`
- `list_diffs`
- `list_documents`
- `list_initiative_labels`
- `list_initiatives`
- `list_issue_labels`
- `list_issue_statuses`
- `list_issues`
- `list_milestones`
- `list_project_labels`
- `list_projects`
- `list_release_notes`
- `list_release_pipelines`
- `list_releases`
- `list_teams`
- `list_templates`
- `list_users`
- `mark_notification`
- `merge_diff`
- `prepare_attachment_upload`
- `resolve_diff_thread`
- `restore_initiative_label`
- `restore_issue_label`
- `restore_project_label`
- `retire_initiative_label`
- `retire_issue_label`
- `retire_project_label`
- `save_comment`
- `save_diff_comment`
- `save_document`
- `save_initiative`
- `save_initiative_label`
- `save_issue`
- `save_issue_label`
- `save_milestone`
- `save_project`
- `save_project_label`
- `save_release`
- `save_release_note`
- `save_status_update`
- `search_documentation`
- `share_issue`
- `submit_diff_review`
- `unshare_issue`

</details>

### 🔹 TAVILY (5 ferramentas)

<details>
<summary>Clique para ver as 5 ferramentas disponíveis</summary>

- `tavily_crawl`
- `tavily_extract`
- `tavily_map`
- `tavily_research`
- `tavily_search`

</details>

