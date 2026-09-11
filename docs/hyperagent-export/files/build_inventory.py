#!/usr/bin/env python3
"""Fase 1 — inventário medido do Q1 Agent Stack (07/09/2026, main 412de7da).
Fonte: leitura integral dos 58 SKILL.md + mestre + 27 submódulos via GitLab API nesta sessão.
Gera: inventory-current.json, coverage-matrix.csv, inventory-matrix.md, dedup-map.md
"""
import json, csv, datetime, hashlib, collections, pathlib

OUT = pathlib.Path("/agent/workspace/expand")
REG = json.load(open("/agent/workspace/evidence/fase1/registry.json"))
reg_by_id = {s["id"]: s for s in REG["skills"]}

# Portabilidade preliminar (INFERÊNCIA — nada foi exercitado no ClickUp):
# NATIVE_CAND = procedimento puramente textual utilizável no chat do Brain
# REQ_INTEG   = depende de integração/ferramenta externa (GitLab, GitHub, Meta, n8n, MCP)
# EXT_RUNTIME = exige código/terminal/infra para fazer o que promete
# UNSUPPORTED = promete controle que texto não impõe (KV-cache, sandbox, quotas)
# MIXED       = metodologia nativa + execução externa

# Campos: fam, prob, trig, proc, out, tools, deps, lim, aval, tipo, port, lang, ln, by, flags, clu
S = {
 "adversarial-redteam-probe": dict(fam=2, prob="Fuzzing de prompt injection e jailbreak em payloads externos", trig="esp", proc="parcial", out="schema Zod", tools=["SemanticRouter (inexistente)"], deps=[], lim="não", aval="val-gen:3", tipo="instrução + alegação de runtime (fuzzer, circuit breaker)", port="EXT_RUNTIME", lang="en/pt", ln=49, by=2706, flags=["valGen"], clu=["C9"]),
 "agent-supply-chain-security": dict(fam=2, prob="Firewall de supply-chain de IA, audit chain SHA-256, STRIDE", trig="boil", proc="não", out="schema Zod", tools=[], deps=["6 pacotes @q1digital/security/* (dirs existem; não compilados no CI)"], lim="não", aval="não", tipo="instrução + pacotes não verificados", port="EXT_RUNTIME", lang="pt", ln=47, by=2198, flags=["trigBoil"], clu=["C9"]),
 "agentic-coding-workflow": dict(fam=4, prob="Explore→Plan→Test-first→Code→Commit com aprovação humana", trig="boil", proc="sim", out="contrato YAML", tools=["git worktree", "test runner"], deps=["CLAUDE.md/AGENTS.md"], lim="não", aval="val-esp:4", tipo="instrução", port="MIXED", lang="pt", ln=76, by=5376, flags=["descBoil","trigBoil","staleNote"], clu=["C10"]),
 "anti-hallucination-adversarial-11": dict(fam=1, prob="Checklist de 11 atalhos para detectar 'done' falso em diffs", trig="boil", proc="sim", out="JSON passes/failures", tools=["npm info / node_modules (opcional)"], deps=[], lim="não", aval="não", tipo="instrução", port="NATIVE_CAND", lang="en", ln=104, by=3610, flags=["trigBoil"], clu=["C10"]),
 "anti-hallucination-clickup-brain": dict(fam=1, prob="Como perguntar ao ClickUp Brain sem alucinar tasks/status", trig="esp", proc="sim", out="templates de prompt", tools=["clickup-agent CLI (não verificado)", "Antigravity"], deps=[], lim="não", aval="val-gen:3", tipo="instrução", port="NATIVE_CAND", lang="en", ln=166, by=5918, flags=["safetyGen","valGen"], clu=[]),
 "anti-hallucination-doubt-driven": dict(fam=1, prob="Revisão adversarial em contexto limpo (CLAIM→EXTRACT→DOUBT)", trig="esp", proc="sim", out="classificação de achados", tools=["clickup-agent CLI (não verificado)"], deps=[], lim="não", aval="val-gen:3", tipo="instrução", port="NATIVE_CAND", lang="en", ln=102, by=3395, flags=["safetyGen","valGen"], clu=["C1","C10"]),
 "anti-hallucination-memory-anchor": dict(fam=1, prob="Ancoragem de objetivo e recall a cada 5 tool calls", trig="boil", proc="sim", out="bloco CURRENT GOAL", tools=["clickup-agent CLI", "/oma:checkpoint", "context-mode FTS5 (não verificados)"], deps=[], lim="não", aval="val-gen:3", tipo="instrução", port="NATIVE_CAND", lang="en", ln=102, by=3616, flags=["trigBoil","valGen"], clu=["C1","C7"]),
 "anti-hallucination-provider-playbook": dict(fam=1, prob="Pipeline anti-alucinação universal + módulos Claude/OpenAI/Gemini", trig="boil", proc="sim", out="confianca alta/media/baixa", tools=[], deps=["modules/claude.md","modules/openai.md","modules/gemini.md","eval-harness-golden"], lim="não", aval="val-esp:4", tipo="instrução", port="NATIVE_CAND", lang="pt", ln=51, by=3298, flags=["descBoil","trigBoil"], clu=["C1"]),
 "anti-hallucination-source-driven": dict(fam=1, prob="Buscar e citar docs oficiais antes de código de framework", trig="boil", proc="sim", out="citações + flag UNVERIFIED", tools=["git-mcp / fetch de docs"], deps=[], lim="não", aval="não", tipo="instrução", port="NATIVE_CAND (usa Load web pages do Brain)", lang="en", ln=100, by=3069, flags=["trigBoil","safetyGen"], clu=["C1"]),
 "anti-hallucination-structured-output": dict(fam=1, prob="Validar toda saída executável (tsc, paths, npm info, URLs)", trig="boil", proc="sim", out="CLAIM/VERIFICATION/RESULT", tools=["tsc","ls/glob","npm info","fetch"], deps=[], lim="não", aval="não", tipo="instrução (verificações exigem terminal)", port="MIXED", lang="en", ln=107, by=3635, flags=["trigBoil"], clu=["C1"]),
 "brain-ensemble-maximizer": dict(fam=3, prob="Roteamento por classe, gerador/verificador, cascata, best-of-N", trig="boil", proc="sim", out="contrato YAML", tools=["múltiplos modelos"], deps=["model-router","multi-agent-orchestrator","llm-as-judge-calibrated","eval-harness-golden"], lim="não", aval="val-esp:4", tipo="instrução + alegação de orquestração", port="MIXED (troca manual de modelo no Brain)", lang="pt", ln=81, by=4919, flags=["descBoil","trigBoil","staleNote"], clu=["C8"]),
 "clickup-brain-dev-suite": dict(fam=5, prob="10 prompts copiáveis para o chat do Brain (spec, review, RCA, testes, ADR…)", trig="boil", proc="sim", out="por módulo", tools=[], deps=["11 submódulos .md"], lim="não", aval="val-gen:3 (menciona regex ^[a-z0-9]+$ e merge de docs — não existem no texto)", tipo="instrução", port="NATIVE_CAND", lang="pt", ln=56, by=3120, flags=["descBoil","trigBoil","safetyGen","valGen"], clu=["C2","C3","C10","C13"]),
 "code-review-estrito": dict(fam=4, prob="Review com classificação bloqueador/alto/médio/sugestão", trig="esp", proc="parcial", out="achado arquivo/linha/impacto", tools=["tsc","testes (quando viável)"], deps=[], lim="não", aval="não", tipo="instrução", port="NATIVE_CAND", lang="pt", ln=42, by=2408, flags=[], clu=["C10"]),
 "cognitive-verifier-tree": dict(fam=3, prob="Tree-of-Thought com MCTS, poda <0.85, contraexemplos", trig="esp", proc="parcial", out="schema Zod", tools=["SemanticRouter (inexistente)"], deps=[], lim="não", aval="val-gen:3", tipo="instrução + alegação (MCTS, prova formal)", port="EXT_RUNTIME (versão texto = prompt ToT)", lang="pt", ln=55, by=2980, flags=["valGen"], clu=[]),
 "context-window-engineering": dict(fam=6, prob="Seleção, ancoragem, compressão estruturada, externalização", trig="boil", proc="sim", out="contrato YAML", tools=[], deps=["agent-memory","semantic-memory-router","anti-hallucination-memory-anchor","git-native-agent-state"], lim="não", aval="val-esp:3", tipo="instrução", port="MIXED (Brain não controla o próprio contexto)", lang="pt", ln=46, by=2591, flags=["descBoil","trigBoil"], clu=["C7"]),
 "cross-model-consensus-judge": dict(fam=4, prob="Júri multi-modelo cego com consenso ≥0.8 e veto", trig="esp", proc="parcial", out="schema Zod", tools=["3 modelos", "AuditTrace"], deps=[], lim="não", aval="val-gen:3", tipo="instrução + alegação (Elo, hash assinado)", port="MIXED (troca manual de modelo)", lang="pt", ln=49, by=2599, flags=["valGen"], clu=["C8"]),
 "dag-orchestrator-loop-gating": dict(fam=3, prob="DAG com max_depth 5, snapshots SHA-256, idempotency_key", trig="boil", proc="não", out="schema Zod (usa z.any)", tools=[], deps=[], lim="não", aval="não", tipo="instrução + alegação de runtime", port="EXT_RUNTIME", lang="pt", ln=46, by=2230, flags=["descBoil","trigBoil"], clu=["C5"]),
 "decision-algorithms-founders": dict(fam=3, prob="Algoritmo de eliminação (Musk) + composição (Altman) antes de decidir", trig="esp", proc="sim", out="contrato Zod/JSON", tools=[], deps=["modules/adversarial-suite.md","modules/universal-operating-prompt.md"], lim="não", aval="não (casos no módulo)", tipo="instrução", port="NATIVE_CAND", lang="pt", ln=71, by=3778, flags=[], clu=["C3"]),
 "deterministic-self-healing-loop": dict(fam=3, prob="Rollback AST, micro-patch, 3 tentativas, não-regressão", trig="esp", proc="parcial", out="schema Zod", tools=["git restore","test suite","SemanticRouter"], deps=[], lim="não", aval="val-gen:3", tipo="instrução + alegação de runtime", port="EXT_RUNTIME", lang="pt", ln=51, by=2526, flags=["valGen"], clu=["C6"]),
 "distributed-rate-mesh": dict(fam=6, prob="Token bucket TPM/RPM por tenant e failover multi-provedor", trig="boil", proc="não", out="schema Zod", tools=[], deps=[], lim="não", aval="val-gen:3", tipo="instrução + alegação de runtime", port="EXT_RUNTIME", lang="pt", ln=46, by=2031, flags=["descBoil","trigBoil","valGen"], clu=["C12"]),
 "distributed-saga-resilience": dict(fam=6, prob="Saga com compensação, exactly-once, cache coerente, rate limit", trig="boil", proc="não", out="schema Zod", tools=[], deps=["5 pacotes @q1digital/distributed/* (dirs existem)"], lim="não", aval="val-gen:3", tipo="instrução + pacotes não verificados", port="EXT_RUNTIME", lang="pt", ln=52, by=2493, flags=["trigBoil","valGen"], clu=["C12"]),
 "dynamic-context-pruner-v2": dict(fam=6, prob="Poda de KV-cache guiada por atenção em janelas de 1M tokens", trig="esp", proc="não", out="schema Zod", tools=["SemanticRouter"], deps=[], lim="não", aval="val-gen:3", tipo="alegação (texto não controla KV-cache)", port="UNSUPPORTED", lang="pt", ln=48, by=2605, flags=["valGen"], clu=["C7"]),
 "eval-harness-golden": dict(fam=4, prob="Golden datasets ≥20 casos, baseline, gate de regressão", trig="boil", proc="sim", out="contrato YAML", tools=["runner de eval"], deps=["llm-as-judge-calibrated"], lim="não", aval="val-esp:3 (regras)", tipo="instrução (metodologia)", port="MIXED", lang="pt", ln=56, by=2531, flags=["descBoil","trigBoil"], clu=["C8"]),
 "evals-de-prompt-e-rag": dict(fam=4, prob="Métricas faithfulness/relevance/precision/schema/tokens", trig="esp", proc="parcial", out="não", tools=["harness"], deps=[], lim="não", aval="não", tipo="instrução (metodologia)", port="MIXED", lang="pt", ln=37, by=1895, flags=[], clu=["C8"]),
 "extracao-e-auditoria": dict(fam=5, prob="Vocabulário controlado extrair/auditar/autenticar/corrigir + 17 módulos GitHub/GitLab", trig="boil", proc="sim", out="contrato Zod + YAML em lote", tools=["glab CLI","API GitLab/GitHub","authenticate-all.sh embutido"], deps=["17 submódulos (7–8 linhas cada)"], lim="não", aval="não", tipo="instrução; script bash embutido no SKILL.md com contagens 52/55/60 divergentes", port="MIXED (núcleo nativo; módulos REQ_INTEG)", lang="pt", ln=299, by=15794, flags=["trigBoil"], clu=["C15"]),
 "formal-verification-state-guard": dict(fam=2, prob="Invariantes pré/pós, rollback atômico, pré/pós-condições Zod", trig="boil", proc="não", out="schema Zod (z.function, z.any)", tools=[], deps=[], lim="não", aval="não", tipo="instrução + alegação de runtime", port="EXT_RUNTIME", lang="pt", ln=44, by=2087, flags=["descBoil","trigBoil"], clu=["C5"]),
 "frontier-agent-operating-principles": dict(fam=3, prob="10 princípios operacionais com contrato de saída evidências/nao_verificado", trig="boil", proc="sim", out="contrato JSON", tools=[], deps=["modules/universal-operating-prompt.md","modules/adversarial-suite.md"], lim="não", aval="val-esp:4", tipo="instrução", port="NATIVE_CAND", lang="pt", ln=121, by=8186, flags=["descBoil","trigBoil"], clu=["C2"]),
 "global-engineering-canon": dict(fam=5, prob="SRE, DORA, Ousterhout, Beck aplicados a decisões de engenharia", trig="esp", proc="sim", out="contrato YAML", tools=[], deps=[], lim="não", aval="val-esp:4", tipo="instrução", port="NATIVE_CAND", lang="pt", ln=84, by=5114, flags=["staleNote"], clu=[]),
 "graph-rag-knowledge-mesh": dict(fam=1, prob="Graph RAG, busca híbrida RRF, reranking, grounding", trig="boil", proc="não", out="schema Zod", tools=[], deps=["6 pacotes @q1digital/rag/* (dirs existem)"], lim="não", aval="val-gen:3", tipo="instrução + pacotes não verificados", port="EXT_RUNTIME", lang="pt", ln=58, by=2687, flags=["trigBoil","valGen"], clu=[]),
 "instaantigravity-automation-engine": dict(fam=8, prob="Publicação/métricas Instagram via Meta Graph API no Antigravity", trig="boil", proc="não", out="não", tools=["Meta Graph API","Antigravity"], deps=["packages/plugins/instaantigravity (dir existe)"], lim="não", aval="val-gen:3", tipo="instrução + pacote não verificado", port="REQ_INTEG", lang="pt", ln=37, by=1821, flags=["trigBoil","safetyGen","valGen"], clu=["C11"]),
 "instagram-analytics-advisor": dict(fam=8, prob="Relatório de insights/hashtags/benchmark via tools MCP", trig="esp", proc="sim", out="tabela Markdown", tools=["get_account_insights","get_media_insights","business_discovery (MCP)"], deps=[], lim="não", aval="val-gen:3", tipo="instrução", port="REQ_INTEG", lang="en/pt", ln=33, by=1370, flags=["valGen"], clu=["C11"]),
 "instagram-creator-assistant": dict(fam=8, prob="Publicar posts/Reels/carrosséis com checagem de quota", trig="esp", proc="sim", out="media ID", tools=["publish_* (MCP)","get_content_publishing_limit"], deps=[], lim="não", aval="val-gen:3", tipo="instrução", port="REQ_INTEG", lang="en/pt", ln=33, by=1326, flags=["valGen"], clu=["C11"]),
 "instagram-messaging-handler": dict(fam=8, prob="Responder DMs na janela de 24h com escalonamento humano", trig="esp", proc="sim", out="não", tools=["get_conversations","send_dm (MCP)"], deps=[], lim="não", aval="val-gen:3", tipo="instrução (system_instructions em XML)", port="REQ_INTEG", lang="pt/en", ln=45, by=2416, flags=["valGen"], clu=["C11"]),
 "instagram-moderation-sentinel": dict(fam=8, prob="Ocultar spam/ofensas em lote e reportar sem expor termos", trig="esp", proc="sim", out="tabela resumo", tools=["get_media_posts","bulk_hide_comments (MCP)"], deps=[], lim="não", aval="val-gen:3", tipo="instrução", port="REQ_INTEG", lang="en/pt", ln=30, by=1259, flags=["valGen"], clu=["C11"]),
 "inventario-ai-bom": dict(fam=2, prob="AI-BOM em 7 etapas com schema Zod estrito e P0–P2", trig="esp", proc="sim", out="contrato Zod .strict()", tools=[], deps=[], lim="não", aval="não", tipo="instrução", port="NATIVE_CAND", lang="pt", ln=87, by=3628, flags=[], clu=[]),
 "kernel-de-confianca": dict(fam=2, prob="8 gates de governança e veredito PASS/ABSTAIN/ESCALATE/BLOCK", trig="esp", proc="sim", out="formato VEREDITO", tools=[], deps=[], lim="quando-não-usar", aval="não", tipo="instrução (gates 4–6 são alegações: texto não impõe monitor/sandbox/quotas)", port="NATIVE_CAND (gates 1–3,7,8)", lang="pt", ln=69, by=5969, flags=[], clu=["C9"]),
 "llm-as-judge-calibrated": dict(fam=4, prob="Juiz calibrado: vieses, rúbrica, cego, dupla passagem", trig="boil", proc="sim", out="contrato YAML", tools=[], deps=["eval-harness-golden"], lim="não", aval="val-esp:3", tipo="instrução", port="NATIVE_CAND (calibração exige dados)", lang="pt", ln=55, by=2424, flags=["descBoil","trigBoil"], clu=["C8"]),
 "llm-cost-engineering": dict(fam=6, prob="6 alavancas de custo/tarefa com gate de eval", trig="esp", proc="sim", out="contrato YAML", tools=[], deps=["brain-ensemble-maximizer","context-window-engineering","llm-observability-tracing","eval-harness-golden"], lim="não", aval="val-esp:4", tipo="instrução (metodologia)", port="MIXED", lang="pt", ln=43, by=2701, flags=[], clu=[]),
 "llm-observability-tracing": dict(fam=6, prob="Trace replayável, prompt-hash, custo por decisão, 4 sinais", trig="esp", proc="sim", out="contrato YAML", tools=["coletor de traces"], deps=["agent-telemetry","agent-replay","pii-guard-lgpd"], lim="não", aval="val-esp:4", tipo="instrução (metodologia)", port="EXT_RUNTIME", lang="pt", ln=45, by=2517, flags=[], clu=[]),
 "loop-graph-architecture": dict(fam=3, prob="Contratos Zod por nó, idempotencyKey, max_attempts 3, backoff", trig="boil", proc="parcial", out="schema Zod", tools=[], deps=["task-decomposer","conversation-state-machine","pipeline-orchestrator (dirs existem)"], lim="não", aval="não", tipo="instrução + pacotes não verificados", port="EXT_RUNTIME (diretrizes de design nativas)", lang="pt", ln=55, by=2903, flags=["trigBoil"], clu=["C5"]),
 "mlops-feature-pipeline-guard": dict(fam=6, prob="Feature store point-in-time, drift, roteamento de modelos", trig="boil", proc="não", out="schema Zod", tools=[], deps=["5 pacotes @q1digital/mlops/* (dirs existem)"], lim="não", aval="val-gen:3", tipo="instrução + pacotes não verificados", port="EXT_RUNTIME", lang="pt", ln=52, by=2605, flags=["trigBoil","valGen"], clu=[]),
 "multi-agent-swarm-orchestrator": dict(fam=3, prob="Consenso, handoff tipado, sandbox, replay entre agentes", trig="boil", proc="não", out="schema Zod", tools=[], deps=["6 pacotes @q1digital/agents/* (dirs existem)"], lim="não", aval="val-gen:3", tipo="instrução + pacotes não verificados", port="EXT_RUNTIME", lang="pt", ln=55, by=2854, flags=["trigBoil","valGen"], clu=[]),
 "n8n-deterministic-workflow-guard": dict(fam=5, prob="Webhooks com schema gate, idempotência, DLQ, roteamento tipado", trig="boil", proc="não", out="schema Zod", tools=["n8n"], deps=[], lim="não", aval="val-gen:3", tipo="instrução + alegação de runtime", port="REQ_INTEG", lang="pt", ln=59, by=2818, flags=["descBoil","trigBoil","valGen"], clu=["C14"]),
 "n8n-mcp-agentic-bridge": dict(fam=5, prob="Ponte n8n↔MCP com JSON-RPC, rate mesh, sanitização", trig="boil", proc="não", out="schema Zod", tools=["n8n","servidores MCP"], deps=["distributed-rate-mesh"], lim="não", aval="val-gen:3", tipo="instrução + alegação de runtime", port="REQ_INTEG", lang="pt", ln=48, by=2169, flags=["descBoil","trigBoil","valGen"], clu=["C14"]),
 "pii-guard-lgpd": dict(fam=2, prob="Triagem, pseudonimização e direitos do titular sob LGPD", trig="esp", proc="sim", out="contrato YAML", tools=[], deps=["preflight-de-seguranca","tool-use-guardrails"], lim="não", aval="val-esp:4", tipo="instrução", port="NATIVE_CAND", lang="pt", ln=37, by=2453, flags=[], clu=["C9"]),
 "preflight-de-seguranca": dict(fam=2, prob="STRIDE + privilégio mínimo com veredito ALLOW/BLOCK", trig="esp", proc="sim", out="ALLOW/BLOCK", tools=[], deps=[], lim="não", aval="não", tipo="instrução", port="NATIVE_CAND", lang="pt", ln=40, by=2039, flags=[], clu=["C9"]),
 "prompt-injection-defense": dict(fam=2, prob="5 camadas de defesa + resposta a injeção detectada", trig="boil", proc="sim", out="contrato YAML", tools=[], deps=["preflight-de-seguranca","anti-hallucination-*"], lim="não", aval="val-esp:5", tipo="instrução", port="NATIVE_CAND", lang="pt", ln=48, by=2730, flags=["descBoil","trigBoil"], clu=["C9"]),
 "recursive-subgoal-decomposer": dict(fam=3, prob="Decomposição em DAG acíclico com orçamento por nó", trig="esp", proc="parcial", out="schema Zod", tools=["SemanticRouter"], deps=[], lim="não", aval="val-gen:3", tipo="instrução + alegação (Tarjan/Kahn)", port="NATIVE_CAND (planejamento) / EXT (validação)", lang="pt", ln=50, by=2729, flags=["valGen"], clu=["C5","C13"]),
 "review-de-arquitetura": dict(fam=4, prob="Checklist de acoplamento, topologia, resiliência, idempotência", trig="esp", proc="parcial", out="Aprovado/Reprovado", tools=[], deps=[], lim="não", aval="não", tipo="instrução", port="NATIVE_CAND", lang="pt", ln=37, by=1779, flags=[], clu=[]),
 "self-healing-ci-remediation": dict(fam=5, prob="Correções AST alvo com tsc em sandbox e diff semântico", trig="boil", proc="não", out="schema Zod", tools=["tsc","sandbox"], deps=[], lim="não", aval="val-gen:3", tipo="instrução + alegação de runtime", port="EXT_RUNTIME", lang="pt", ln=40, by=1938, flags=["descBoil","trigBoil","valGen"], clu=["C6"]),
 "semantic-memory-router": dict(fam=6, prob="Roteamento de memória com scrubbing de segredos e âncoras", trig="boil", proc="não", out="schema Zod (referencia MemoryAnchorAnchorSchema inexistente)", tools=[], deps=[], lim="não", aval="val-gen:3", tipo="instrução + alegação de runtime", port="EXT_RUNTIME", lang="pt", ln=50, by=2241, flags=["descBoil","trigBoil","valGen"], clu=["C7"]),
 "tacoclip": dict(fam=7, prob="Clipping em 9 ondas, 7 canais, dedup, reconciliação, veredito", trig="esp", proc="sim", out="contrato YAML completo", tools=["busca web","abertura de URLs"], deps=["4 módulos .md","src/tacoclip/* (código real testado no CI)"], lim="quando-não-usar", aval="não", tipo="instrução com código de apoio em src/tacoclip", port="NATIVE_CAND (Search web + Load web pages)", lang="pt", ln=99, by=8173, flags=[], clu=["C4"]),
 "tacoclip-apuracao": dict(fam=7, prob="Checagem factual e classificação de canal", trig="esp", proc="não", out="não", tools=[], deps=["tacoclip/modules/apuracao.md"], lim="não", aval="não", tipo="instrução (resumo do módulo)", port="NATIVE_CAND", lang="pt", ln=19, by=1005, flags=[], clu=["C4"]),
 "tacoclip-editor": dict(fam=7, prob="Briefings executivos com decisões editoriais", trig="esp", proc="não", out="briefingId", tools=[], deps=["tacoclip/modules/editor.md"], lim="não", aval="não", tipo="instrução (resumo do módulo)", port="NATIVE_CAND", lang="pt", ln=19, by=886, flags=[], clu=["C4"]),
 "tacoclip-eval": dict(fam=7, prob="Taxa livre de alucinação com definição operacional estrita", trig="esp", proc="parcial", out="métrica definida", tools=["fixtures em evals/tacoclip"], deps=["tacoclip/modules/avaliacao.md"], lim="não", aval="não", tipo="instrução (metodologia)", port="MIXED", lang="pt", ln=25, by=1587, flags=[], clu=["C4","C8"]),
 "tacoclip-territorio": dict(fam=7, prob="Recorte territorial sem inferência espúria", trig="esp", proc="não", out="não", tools=[], deps=["tacoclip/modules/territorio.md"], lim="não", aval="não", tipo="instrução (resumo do módulo)", port="NATIVE_CAND", lang="pt", ln=19, by=920, flags=[], clu=["C4"]),
 "tool-use-guardrails": dict(fam=2, prob="Classificação READ/WRITE/IRREVERSÍVEL/EXFIL e plano antes da ação", trig="boil", proc="sim", out="contrato YAML", tools=[], deps=["agent-sandbox","agent-rate-controller","policy-engine (dirs existem)"], lim="não", aval="val-esp:4", tipo="instrução", port="NATIVE_CAND (Super Agents com tools)", lang="pt", ln=44, by=2285, flags=["descBoil","trigBoil"], clu=["C9"]),
 "triagem-ice-rice": dict(fam=4, prob="Priorização ICE/RICE com fórmula, intervalos e corte", trig="esp", proc="sim", out="contrato Zod .strict()", tools=[], deps=[], lim="não", aval="não", tipo="instrução", port="NATIVE_CAND", lang="pt", ln=70, by=3281, flags=[], clu=["C13"]),
}
assert len(S) == 58, len(S)
assert set(S) == set(k for k in reg_by_id if k != "q1-agent-stack"), set(S) ^ set(k for k in reg_by_id if k != "q1-agent-stack")

FAM = {1:"Anti-Alucinação & Grounding",2:"Segurança, Governança & DevSecOps",3:"Agentes de Fronteira, Loop & Grafos",4:"Avaliação, Evals & Qualidade",5:"Extração, Auditoria, CI/CD & Automação",6:"Distribuídos, MLOps, Contexto & Memória",7:"TACOCLIP",8:"Instagram",9:"GitHub Suite (submódulos)"}
CLU = {
 "C1":"Anti-alucinação: provider-playbook declara consolidar source-driven, structured-output, doubt-driven, memory-anchor",
 "C2":"frontier-agent-operating-principles ≡ modules/universal-operating-prompt.md ≡ clickup-brain-dev-suite/modules/frontier-operating-principles.md; adversarial-suite.md ≡ adversarial-benchmarks.md",
 "C3":"decision-algorithms-founders ≡ modules/universal-operating-prompt.md ≡ clickup-brain-dev-suite/modules/founder-decision-algorithms.md (prompt injetável idêntico)",
 "C4":"tacoclip-{apuracao,editor,eval,territorio} são resumos de 19–25 linhas de tacoclip/modules/*.md (mesmo conteúdo, duas vezes no pack)",
 "C5":"DAG/loop: loop-graph-architecture, dag-orchestrator-loop-gating, recursive-subgoal-decomposer, formal-verification-state-guard (Zod por nó + idempotência + maxAttempts 3)",
 "C6":"Self-healing: deterministic-self-healing-loop e self-healing-ci-remediation (AST + tsc + 3 tentativas)",
 "C7":"Contexto/memória: context-window-engineering, anti-hallucination-memory-anchor, dynamic-context-pruner-v2, semantic-memory-router",
 "C8":"Eval/juiz: eval-harness-golden, evals-de-prompt-e-rag, llm-as-judge-calibrated, cross-model-consensus-judge, brain-ensemble-maximizer §4, tacoclip-eval",
 "C9":"Gates de segurança: preflight-de-seguranca, agent-supply-chain-security, prompt-injection-defense, adversarial-redteam-probe, tool-use-guardrails, pii-guard-lgpd, kernel-de-confianca gates 4–7",
 "C10":"Revisão de código: code-review-estrito, clickup-brain-dev-suite/ai-code-review.md, anti-hallucination-adversarial-11, anti-hallucination-doubt-driven, agentic-coding-workflow prática 6",
 "C11":"Instagram: instaantigravity-automation-engine × instagram-creator-assistant (publicação); 4 skills dependem dos mesmos tools MCP",
 "C12":"Rate limiting: distributed-rate-mesh × distributed-saga-resilience §4",
 "C13":"Planejamento/priorização: recursive-subgoal-decomposer, clickup-brain-dev-suite/task-decomposition.md, triagem-ice-rice",
 "C14":"n8n: workflow-guard × mcp-bridge (papéis distintos, mesma plataforma)",
 "C15":"Vocabulário controlado de extracao-e-auditoria copiado para o Skill Mestre do ClickUp (update-clickup-ai-skill.mjs §5)",
}

rows=[]
for sid, d in S.items():
    r = reg_by_id[sid]
    rows.append({
        "id": sid, "family": FAM[d["fam"]], "registryDomain": r["domain"], "registryStatus": r["status"],
        "registryBehaviorProven": r["validation"]["behaviorProven"],
        "problem": d["prob"], "trigger": {"esp":"específico","boil":"tautológico (gerado)","none":"ausente"}[d["trig"]],
        "procedure": d["proc"], "outputContract": d["out"], "toolsRequired": d["tools"], "dependencies": d["deps"],
        "limitationsSection": d["lim"], "behaviorEvidence": "nenhuma (status vem de script estrutural)",
        "existingEvaluation": d["aval"], "artifactType": d["tipo"], "brainPortabilityPreliminary": d["port"],
        "language": d["lang"], "lines": d["ln"], "bytes": d["by"], "boilerplateFlags": d["flags"], "dupClusters": d["clu"],
        "path": f".agents/skills/q1-agent-stack/modules/{sid}/SKILL.md",
    })

def count(pred): return sum(1 for x in rows if pred(x))
summary = {
  "measuredAt": datetime.datetime.utcnow().isoformat()+"Z", "ref": "main 412de7da2df33a185df0f3ff49be7a297ba5db7b",
  "moduleSkills": len(rows), "masterSkill": 1, "submodules": 27, "personas": 8,
  "declaredCounts": {"README":"42 e 55","docs/SKILLS_MANIFEST.md":55,"MEMORY.md/AGENTS.md/CLAUDE.md":46,"master SKILL.md rows":67,"registry.json":59,"clickup-brain-pack header":55,"update-clickup-ai-skill header":47,"update-clickup-ai-skill families sum":52,"pinned comment":52,"disk":58},
  "registry": {"validated": sum(1 for s in REG["skills"] if s["status"]=="validated"), "behaviorProvenTrue": sum(1 for s in REG["skills"] if s["validation"]["behaviorProven"])},
  "trigger": collections.Counter(x["trigger"] for x in rows),
  "procedure": collections.Counter(x["procedure"] for x in rows),
  "limitationsSection": collections.Counter(x["limitationsSection"] for x in rows),
  "portabilityPreliminary": collections.Counter(x["brainPortabilityPreliminary"].split(" ")[0] for x in rows),
  "boilerplate": {f: count(lambda x: f in x["boilerplateFlags"]) for f in ["descBoil","trigBoil","safetyGen","valGen","staleNote"]},
  "evaluationSections": collections.Counter(x["existingEvaluation"].split(":")[0].split(" ")[0] for x in rows),
  "totalBytesModules": sum(x["bytes"] for x in rows), "packBytes": 249094, "packLines": 5190,
  "ciGates": {"real": ["typecheck (tsc --noEmit, só src/)","unit_tests (89 testes, 11 suítes, só src/)"], "cosmetic_allow_failure": ["audit_security","semgrep-sast","secret_detection"], "inert": ["dependency_scanning (template incluído, job não gerado)"], "skillContentValidation": "nenhuma"},
  "packagesReferenced": {"dirsExist": True, "compiledOrTestedInCI": False, "note": "tsconfig include src/**/*; test glob src/**/*.test.ts"},
}
inv = {"summary": summary, "dupClusters": CLU, "skills": rows}
(OUT/"inventory-current.json").write_text(json.dumps(inv, ensure_ascii=False, indent=2))

# coverage matrix skill × frentes da missão (marcação manual a partir do conteúdo lido)
FRONTS = ["busca_leitura","reconciliacao_fontes","extracao_proveniencia","desambiguacao","planejamento","acoes_preview","code_review","diagnostico","sintese_docs","comunicacao","contexto_compacto","avaliacao","privacidade_licenca","rotinas_clickup"]
COV = {
 "anti-hallucination-source-driven":["busca_leitura","extracao_proveniencia"], "anti-hallucination-provider-playbook":["reconciliacao_fontes","avaliacao"], "anti-hallucination-structured-output":["avaliacao"],
 "anti-hallucination-adversarial-11":["code_review"], "anti-hallucination-doubt-driven":["code_review","avaliacao"], "anti-hallucination-memory-anchor":["contexto_compacto"], "anti-hallucination-clickup-brain":["rotinas_clickup","busca_leitura"],
 "extracao-e-auditoria":["extracao_proveniencia","diagnostico","desambiguacao"], "tacoclip":["busca_leitura","reconciliacao_fontes","extracao_proveniencia","desambiguacao"], "tacoclip-apuracao":["reconciliacao_fontes"], "tacoclip-editor":["sintese_docs","comunicacao"], "tacoclip-eval":["avaliacao"], "tacoclip-territorio":["desambiguacao"],
 "clickup-brain-dev-suite":["planejamento","code_review","diagnostico","sintese_docs","rotinas_clickup"], "triagem-ice-rice":["planejamento"], "recursive-subgoal-decomposer":["planejamento"], "decision-algorithms-founders":["planejamento"],
 "tool-use-guardrails":["acoes_preview"], "kernel-de-confianca":["acoes_preview","avaliacao","reconciliacao_fontes"], "preflight-de-seguranca":["acoes_preview"], "code-review-estrito":["code_review"], "review-de-arquitetura":["code_review"],
 "deterministic-self-healing-loop":["diagnostico"], "self-healing-ci-remediation":["diagnostico"], "context-window-engineering":["contexto_compacto"], "dynamic-context-pruner-v2":["contexto_compacto"], "semantic-memory-router":["contexto_compacto"],
 "eval-harness-golden":["avaliacao"], "evals-de-prompt-e-rag":["avaliacao"], "llm-as-judge-calibrated":["avaliacao"], "cross-model-consensus-judge":["avaliacao"], "brain-ensemble-maximizer":["avaliacao"],
 "pii-guard-lgpd":["privacidade_licenca"], "inventario-ai-bom":["privacidade_licenca"], "prompt-injection-defense":["privacidade_licenca","acoes_preview"], "agent-supply-chain-security":["privacidade_licenca"], "adversarial-redteam-probe":["privacidade_licenca"],
 "frontier-agent-operating-principles":["avaliacao","comunicacao"], "global-engineering-canon":["planejamento","code_review"], "agentic-coding-workflow":["planejamento","code_review"], "llm-cost-engineering":["contexto_compacto"], "llm-observability-tracing":["diagnostico"],
}
with open(OUT/"coverage-matrix.csv","w",newline="") as f:
    w=csv.writer(f); w.writerow(["skill"]+FRONTS+["portabilidade_preliminar"])
    for x in rows:
        c=set(COV.get(x["id"],[])); w.writerow([x["id"]]+[1 if fr in c else 0 for fr in FRONTS]+[x["brainPortabilityPreliminary"]])
front_cov = {fr: sum(1 for x in rows if fr in COV.get(x["id"],[])) for fr in FRONTS}

# markdown matrix
md=["| skill | fam | gatilho | proc | saída | ferramentas exigidas | limites | eval existente | tipo | portabilidade (inferida) | flags | dup |","|---|---|---|---|---|---|---|---|---|---|---|---|"]
for x in rows:
    md.append(f"| `{x['id']}` | {x['family'].split(',')[0].split(' &')[0]} | {x['trigger'].split(' ')[0]} | {x['procedure']} | {x['outputContract']} | {', '.join(x['toolsRequired']) or '—'} | {x['limitationsSection']} | {x['existingEvaluation'].split(' ')[0]} | {x['artifactType']} | {x['brainPortabilityPreliminary']} | {', '.join(x['boilerplateFlags']) or '—'} | {', '.join(x['dupClusters']) or '—'} |")
(OUT/"inventory-matrix.md").write_text("\n".join(md))
(OUT/"dedup-map.md").write_text("\n".join(f"- **{k}** — {v}" for k,v in CLU.items()))
sha = hashlib.sha256((OUT/"inventory-current.json").read_bytes()).hexdigest()
print(json.dumps({k:(dict(v) if isinstance(v,collections.Counter) else v) for k,v in summary.items()}, ensure_ascii=False, indent=1))
print("front coverage:", front_cov)
print("sha256 inventory-current.json:", sha)
