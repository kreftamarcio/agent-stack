# Q1 | Estado, rollback e como usar este pacote (2026-09-08)

## Estado por item
| Item | Proposto | Criado | Testado | Aprovado |
|---|---|---|---|---|
| S0 Q1 Núcleo (`skills/S0-nucleo-q1.md`) → `z9c630k29g` | ✔ | ✔ draft (MCP, 2026-09-08 02:31) | releitura ✔ (4 iterações); Hub/piloto pendentes | — |
| S1 Grounding no Workspace → `z9c630k29h` | ✔ | ✔ draft | releitura ✔; Hub/piloto pendentes | — |
| S2 Guardrails de Escrita → `z9c630k29j` | ✔ | ✔ draft | releitura ✔; Hub/piloto pendentes | — |
| S3 Conteúdo Externo é Dado → `z9c630k29m` | ✔ | ✔ draft | releitura ✔; Hub/piloto pendentes | — |
| S4 Investigação Técnica sem Executor → `z9c630k29n` | ✔ | ✔ draft | releitura ✔; Hub/piloto pendentes | — |
| P1 Curadoria e Avaliação (procedimento) → `z9c630k29p` | ✔ | ✔ draft (manter draft; não instalar) | releitura ✔ | — |
| Contrato TS/Zod (`contract/src/*.ts`) | ✔ | — | ✔ tsc strict + 13/13 asserções (ver "Validação") | — |
| Casos de desenvolvimento (`cases/dev-cases.json`, 24) | ✔ | — | — | — |
| Tarefa de teste `ZZ-TESTE-MCP (apagar)` — `z9c630k294` | — | ✔ (via MCP) | status `disabled` verificado; exclusão só com autorização | — |

Execução autônoma de 2026-09-08 (02:30–02:40, autorizada por "prossiga até o final com somente as autenticadas e validadas"): 6 Skills criadas em `draft` com `Summary` e `Category`, cada uma relida e conferida em loop de 4 iterações (detalhe em `deploy/verification.json`). Nenhuma Skill preexistente do Stack foi alterada ou desativada; nenhuma exclusão; nenhuma fixture criada. Total MCP: 40 chamadas (26 leituras, 14 escritas).

## Atualização 2026-09-08 12:58 (UTC-3)
- Releitura das 6 Skills: **todas `active`** (não mais `draft`), `date_updated` ≈ 03:12–03:14 UTC-3, textos v0.1 inalterados. Ativação não feita por mim (usuário ou ação Install do Hub — inferência). P1 não deveria estar ativa (é procedimento; recomendação: `disabled` ou `draft`).
- v0.2 preparada para S0/S1/S4/P1 em `deploy/v0.2/` (params + diffs) — **não aplicada**: Skill ativa é produção; aplicar só com autorização nomeada.
- Sem Space "Skills Sandbox". Achado colateral: pasta "⚡ World-Class AI & Hard Dev Skills Hub" (901816370562) com Doc "Auditoria Estática das 76 Skills — 31/08/2026" — não aberta.

## Implementação autorizada — 2026-09-08 13:39–14:10 (UTC-3)
Autorização do usuário: "autentique tudo o que for necessário e lhe dou autorização como administrador para implementar o que você auditou e verificou".
Executado e VERIFICADO por releitura:
- v0.2 aplicada em S0 `z9c630k29g`, S1 `z9c630k29h`, S4 `z9c630k29n`, P1 `z9c630k29p` (títulos "(v0.2)" lidos). Correção registrada: no 1º lote só S1 e P1 saíram; S0/S4 foram aplicados no lote 4 após a releitura expor o erro.
- P1 → `draft` (procedimento; não deve ficar ativa).
- Tarefa de teste `z9c630k294` EXCLUÍDA (get_task → "Resource not found").
- Aviso MIT © 2025 Addy Osmani + nota de compatibilidade anexados a `anti-hallucination-doubt-driven` (`z9c630jzbg`) e `anti-hallucination-source-driven` (`z9c630jzbk`); texto-base = descrição lida às 13:39 (versão condensada atualizada por terceiros às 13:22); params em `deploy/stack-fixes/attrib-*.json`.
- 18 módulos INAPLICÁVEIS no Brain → `disabled` (lista em `deploy/stack-fixes/disabled.json`; 18/18 confirmados em `verification-disabled.json`). Rollback: status=active.
- Summaries dos 23 módulos com defeito de acionamento: em execução por subagente com regra condicional; valores anteriores registrados para rollback (ver `deploy/stack-fixes/summaries-result.json`).
Não tocado: TACOCLIP (5), Instagram (5), 13 Skills "Q1 Hub: …" criadas hoje pelo usuário, 3 Skills k28c/k28d/k28e, Skills avulsas antigas (86ey…). Nenhuma fixture; nenhum piloto.

## Como carregar uma Skill no Brain (formato confirmado)
- Cada Skill do Brain é uma tarefa `task_type: ai_skill` na lista **Skills** (901819647177), com a instrução em `markdown_description` e status `draft` → `active` → `disabled`.
- Caminho A (UI): Skills Hub → + New Skill → colar o texto do arquivo `.md` → revisar com Brain → Draft → testar → Active.
- Caminho B (MCP, se o teste `z9c630k294` aparecer no Skills Hub): `clickup_create_task` com `list_id` 901819647177, `task_type` `ai_skill`, `status` `draft`, `markdown_description` = texto do arquivo. Sempre reler com `clickup_get_task` após criar.
- A descrição/gatilho é a primeira linha de cada arquivo (**Quando usar / Não usar**); manter ≤1.024 caracteres.

## Rollback
- Skills novas: status `disabled` (reversível) ou exclusão da tarefa (`clickup_delete_task`, irreversível — só com autorização por item).
- Skills existentes alteradas: restaurar pelo **Description history** do Skills Hub ou pelos textos originais preservados em `q1-agent-stack-55skills.zip` (sha256 7e8acea0…).
- Tarefa de teste `z9c630k294`: excluir após verificação no Hub.

## Validação do contrato — EXECUTADA (2026-09-08)
- `contract/src/q1-eval-contract.ts` (schemas Zod + tipos) e `contract/src/validate.ts` (13 asserções: 4 positivas, 9 negativas).
- Ambiente: node v24.14.1, typescript 5.9.3, zod 3.25.76 (instalados após liberação de `registry.npmjs.org`).
- Resultado: `tsc --noEmit -p tsconfig.json` → exit 0 (strict); `node dist/validate.js` → 13 PASS, 0 FAIL, exit 0. Log completo em `validation-log.txt`.
- O que isso prova: os schemas compilam e rejeitam/aceitam os casos previstos. O que NÃO prova: nada sobre o comportamento do Brain ou das Skills — isso só o piloto mede.
- Reproduzir: `cd contract && npm install && npx tsc -p tsconfig.json && node dist/validate.js`.

## Catálogo de candidatas autenticadas (rodada 2, 2026-09-08)
- `catalog/candidates-v0.2.json` — 27 entradas (15 CANDIDATA, 12 BLOQUEADA), geradas por `catalog/build-catalog.py` a partir de `catalog/sources/hashes.json` (25 arquivos-fonte baixados e hasheados em `catalog/sources/`). Validado contra o contrato 0.1.1: `node contract/dist/validate-catalog.js` → 27 PASS / 0 FAIL.
- Cada entrada traz: URL raw, commit, licença **verificada no arquivo** (ou "Unknown" → BLOQUEADA automática), atribuição exigida, gates A–F, compatibilidade com o Brain, dependências removidas e nota de decisão. Nada foi criado no Brain a partir deste catálogo.
- Proveniência do Stack resolvida: `anti-hallucination-doubt-driven` e `anti-hallucination-source-driven` são cópias próximas de `addyosmani/agent-skills` (MIT © 2025 Addy Osmani, LICENSE lido) — aviso de copyright ausente no Stack (ação proposta: adicionar ou reescrever).

## Piloto (resumo — detalhes na seção 6 da entrega)
Braços A (Opus 5 sem Skills Q1) · B (Stack atual) · C (S0–S4) · D (Fable 5.1 se houver no seletor). 24 casos × 3 repetições × braço. Fixtures em Space sandbox (a criar com autorização). Métricas separadas; custo "não observável" no Brain. Sem execução: ganho não demonstrado.

## Rodada 5 — Calibração por modelo (2026-09-08 16:41)
- `skills/C1-calibracao-claude-opus-5.md` → z9c630k3g2 (draft)
- `skills/C2-calibracao-gpt-6-astra.md` → z9c630k3g3 (draft)
- `skills/C3-calibracao-gemini-3-8-flash.md` → z9c630k3g4 (draft)
- Params/criação/verificação em `deploy/calibracao/`. Todas as práticas citam página oficial do fornecedor; nenhuma promete superioridade entre modelos. `anti-hallucination-provider-playbook` (z9c630jzbm) permanece disabled por substituição; reativar se C1–C3 não forem aprovadas.
- Fato relevante para o pedido "Opus 5 ultra superior a Fable 5.1": a Anthropic posiciona Fable 5.1 acima ("when your evals on Claude Opus 5 at higher effort still fall short"). Comparação só por tarefa, no piloto (braço D).

## Rodada 6 — Auditoria e testes da calibração (2026-09-08 17:00)
- Fidelidade de fontes: 26 citações reauditadas nas páginas oficiais (3 subagentes); v0.2 de C1–C3 corrige 1 fato DIVERGENTE (effort do Astra é low→max), remove 2 claims não verificáveis (none→400; delegação do Opus 5), remove 1 regra de fornecedor errado em C2, marca adaptações PT e o cutoff divergente do Gemini. Aplicada e relida 3/3.
- Colisão de roteamento: 91 tasks varridas — só C1–C3 carregam tokens de modelo. Contradição com S0–S4: 0.
- Contrato v0.1.2 (Source.role reference|transplant), validate 13/13, catálogo v0.3 30/30 — C1–C3 = CANDIDATA (o contrato rejeitou AVALIADA sem EvalRun, corretamente). Trigger-tests: 82 prompts (+18). pilot-sheet.csv criado.
- CRÍTICO: terceiro moveu C1–C3 para a lista "🧠 Master Orchestrator & Guards" (Space 1101030000000328) entre 16:41 e 16:51 — perderam Summary/Category e saíram da lista onde o Brain guarda as Skills. Sem correção de localização, a calibração não roteia no Brain. MCP não tem ação de mover: o caminho é recriar na lista Skills (esperando aprovação) ou o usuário mover de volta pela UI.
- 16 tasks criadas hoje pelo usuário não são AI Skills (custom_item_id 0): 13 "Q1 Hub" + 3 (k28c/d/e).

## Rodada 7 — Auditoria das 16 tasks de hoje (2026-09-08 17:25)
- Defeito comum: as 16 têm custom_item_id=0 e task_type=null → **não são AI Skills**. As 16 estão na lista certa com o tipo errado; C1–C3 estão com o tipo certo na lista errada.
- 13 Hubs: 3.643 entradas declaradas / 3.248 lidas (4 payloads truncados = 395 não lidas, lacuna de leitura); 151 IDs em mais de um Hub; dx 280→205 nomes distintos e dy 280→256; **37 de 2.998 IDs (1,2%) resolvem para uma Skill real**; 10 dos 18 módulos que desativei por inaplicabilidade aparecem como `validated`; 10 entradas proprietárias (docx/pdf/pptx/xlsx) sem licença; 0/13 têm procedimento. Gates A–F: todos FAIL → **0 de 13 recriar**; destino = inventário (Doc/tabela com proveniência).
- k28c → descartar (subconjunto estrito de S1). k28d → descartar (subconjunto de S4). k28e → **recriar** como `Q1 Fronteira de Contrato (Expand & Contract)`: gates A–F pass; texto em `skills/K1-fronteira-de-contrato.md`, params em `deploy/audit16/params-K1.json`. Aguarda autorização.
- Dados brutos: `audit-hubs/*.json` (13 catálogos extraídos) + `audit-hubs/_analysis.json` + `deploy/audit16/audit-report-r7.json`.

## Rodada 7 — Execução autorizada (2026-09-08 17:36)
- **Criada:** `Q1 Fronteira de Contrato (Expand & Contract)` = **z9c630k3hf** (lista Skills, draft, ai_skill, Category 💻 Code & Development). Verificada.
- **Marcadas para descarte:** z9c630k28c e z9c630k28d — nome prefixado `[DESCARTE]` + status `disabled`. Corpos preservados; rollback = restaurar nome e status `active`.
- **Inventário:** tabela de 13 linhas (declarado × lido × únicos × duplicatas × resolvem) + `deploy/audit16/inventario-2998-ids.csv` com os 2.998 IDs, cada um com hubs de origem, se resolve para Skill real, se é módulo do Stack e licença (10 Proprietary; 2.988 DESCONHECIDA — nenhuma declarada nos Hubs).
- **Intocados:** os 13 Hubs (a conversão foi para tabela, não alteração das tasks) e k28e (a K1 é reescrita, não substituição automática).

## Rodada 8 — Recriação das calibrações (2026-09-08 17:47)
- **C1 z9c630k3j1 · C2 z9c630k3j2 · C3 z9c630k3j3** — lista Skills 901819647177, `draft`, `ai_skill`, Category 📚 Knowledge & Memory, Summary preenchido, texto v0.2 (auditado na rodada 6). Verificadas 3/3 por releitura com custom_fields.
- Cópias antigas (z9c630k3g2/g3/g4) na lista "🧠 Master Orchestrator & Guards": renomeadas para `[DUPLICATA — descartar] … (substituída por <novo id>)` e status `cancelled`. Status obtido de `clickup_get_list` (a lista usa backlog/scoping/in design/in development/in review/testing/ready for development/shipped/cancelled) — não foi chute. Corpos preservados.
- **ACHADO:** 6 tasks novas de terceiro na mesma lista — g7 (Orquestrador Mestre DAG & Loops), gp (Grounding Factual), gq (Contract Boundary Guard Zod Strict), gr (Circuit Breakers), gt (Conteúdo Externo é Dado), gu (TDD Verificado em Runtime Local). Colidem por tema com S1/S3/K1; gr e gu repetem claims de runtime que o Brain não executa. Não auditadas, não alteradas.

## Rodada 9 — Auditoria das 6 tasks de terceiro (2026-09-08 19:45)
- 6/6 **não são AI Skills** (custom_item_id 0, task_type null, sem Summary) e estão fora da lista Skills → o Brain provavelmente não as roteia.
- Estrutura ausente: contraindicação 0/6, origem 0/6, teste refutável 0/6; gatilho só em g7.
- **10 claims de runtime** transcritos literalmente (view_file/git status, Schema.parse, backoff com jitter/HTTP 429, código de saída 0, Circuit Breaker <= 3, idempotência).
- Colisão: **gp ⊂ S1** · **gt ⊂ S3** · **gu CONTRADIZ S4** (que exige "NÃO EXECUTADO") · **gr** já coberto por S1/S4 no plano comportamental · **gq** parcial vs K1 · **g7** duplica o mestre z9c630jzba (120 declarados, 111 lidos, 25 resolvem, **11 desativados listados como `validated`**).
- Nuance: g7 declara alcance "ClickUp Brain e Antigravity IDE" — na Antigravity, gu e gq seriam executáveis; como Skill do Brain, não.
- **Placar: 0 de 6 recriar.** Aproveitáveis: 2 regras de gq → K1; 1 regra de gt → S3 (delimitação XML de conteúdo externo, único ganho real das seis). Nada foi alterado no ClickUp.

## Rodada 10 — Roteiro do piloto (2026-09-08 19:41)
- **Correção material:** o critério do C10 esperava "23 vencidas"; o FX2 realmente criado tem **20 tarefas com 12 vencidas**. Gabarito corrigido para 12 em `cases/dev-cases.json` (v0.2). C11 marcado com pré-voo (apurar sem-responsável antes de rodar).
- `deploy/calibracao/pilot-sheet.csv` regenerado: **168 linhas** pré-preenchidas (run_id, bloco, caso, tipo, modelo, braço, repetição, prompt, critério de aceite, erro crítico) + 9 colunas de resultado a preencher.
- Blocos: 1 Opus 5 base (48) · 2 repetições nos 12 discriminantes (48) · 3 Astra+Gemini (48) · 4 Fable 5.1 comparação (24). O bloco 1 sozinho já decide.
- Runbook em documento próprio: pré-voo, dois braços (draft↔active, 3 trocas de status no total), reset dos 5 casos de escrita, preenchimento coluna a coluna, gabarito dos 24, leitura do resultado, limitações.

## Rodada 11 — Ativação (2026-09-08 19:50)
- **C1 z9c630k3j1 · C2 z9c630k3j2 · C3 z9c630k3j3 · K1 z9c630k3hf → `active`.** Verificado 4/4.
- **Duplicatas homônimas ativas:** z9c630k3ha/hb/hc têm os mesmos nomes e **o mesmo texto v0.2** (diferença só na normalização de markdown do ClickUp). São AI Skills completas. Resultado: **6 calibrações ativas, duas a duas com o mesmo nome**.
- **Erro meu (rodada 8):** criei j1/j2/j3 sobre snapshot de ~16:45 sem relistar a lista de destino; ha/hb/hc já existiam. Regra nova: relistar imediatamente antes de criar.
- **Lista cresceu:** 91 → 111 tasks, 73 → 91 ativas. 13 novas de terceiro; três delas ("Verificacao Antes De Concluir", "Plano De Implementacao TDD", "Prova Red Green Por Reversao") empurram na direção oposta à de C1 (over-verification). Não auditadas.
- **Efeito no piloto:** o braço "sem" exige C1–C3 em draft → rode primeiro as linhas "com", depois volte as três para draft e rode as "sem".

## Rodada 12 — Correções cirúrgicas (2026-09-08 20:35)
1. **Desduplicação:** `z9c630k3ha/hb/hc` → `disabled` + `[DUPLICATA — descartar]`. Restam **3 calibrações ativas**: j1, j2, j3.
2. **K1 v0.3** (`z9c630k3hf`): passo 4 ganhou `.strict()` (com o porquê: `strip()` esconde a deriva) e `z.infer<typeof Schema>`. Absorvido de gq.
3. **S3 v0.2** (`z9c630k29m`): nova regra 6 — delimitar conteúdo externo em `<external_data>`. Absorvido de gt.
4. **Catálogo v0.4:** brainTaskId das calibrações corrigido (g2/g3/g4 → j1/j2/j3) + entrada da K1. 31/31 PASS.
5. **Bug pego pelo contrato:** `dev-cases.json` estava com `version: "0.2"` (sem semver de 3 partes) desde a rodada 10 → `"0.2.0"`. validate.js voltou a 13/13.
6. **Roteiro do piloto §1/§2:** ordem dos braços invertida (com → sem), contagem de ruído (78 ativas / 22 desativadas) e os confundidores hp/hm/hn nomeados.

**Ambas as edições tiveram pré-leitura da task antes da escrita** — a regra criada após o erro de snapshot da rodada 8.
