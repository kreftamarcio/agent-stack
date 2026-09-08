# TACOCLIP — Módulo Mestre v2 (Loop Engineering + Cobertura Total)

> Consolidação dos módulos "Loop Engineering Multiagente" e "Cobertura Total da Carteira".
> Fonte única de verdade. Deduplicado (~40% menor), sequenciado em fases com gates
> mensuráveis e mapeado 1:1 para os artefatos reais do repositório `tacoclip1`.
>
> Autoria: auditoria de código real (não da documentação). Data: 2026-07-24.
> Regra-raiz: **não inventar, não esconder falha, não simular sucesso, não concluir com critério crítico reprovado.**

---

## 0. Estado real do repositório (linha de base auditada)

Verificado lendo o código-fonte no commit de trabalho, não a documentação (que se declara "IMPECÁVEL" e ao mesmo tempo registra Groq 401 — contradição).

**Stack:** Next.js 16.2.6, React 19, Drizzle ORM + `pg` (Neon Postgres, runtime Node), Better Auth, Vercel AI SDK (`ai` v7 + `@ai-sdk/*`), pnpm 9.15.9, Node 24. Deploy Vercel (team `q1digitalfreela-3109`, projeto `tacoclip1`, git-conectado → push na `main` = deploy). Produção viva: https://tacoclip1.vercel.app (HTTP 200). Últimos deploys READY.

**Build:** compila e deploya em produção. Portanto NÃO há "build quebrado" — a prioridade não é consertar build, é construir a inteligência de carteira e reduzir falsos negativos sem regressão.

**Tabelas que JÁ existem** (`lib/db/schema.ts`):
- Clipping: `sources`, `articles`, `article_analysis`, `saved_searches`, `api_calls`, `ingest_logs`.
- Agência/CRM: `organizations`, `memberships`, `agency_clients` (com soft-delete `deleted_at`), `stages`, `agency_projects`, `activity_log`, `google_accounts`.
- Leads: `agency_leads`. Drive: `drive_files`.
- Comunicação 360: `press_contacts`, `press_lists`, `press_list_contacts`, `campaigns`, `dispatch_logs`, `clipping_monitors` (tem `boolean_query`), `clipping_items` (tem `editorial_quality`, `sentiment`, `ave_value_brl`), `communication_reports`.
- Agentes: `agent_runs`.

**O que NÃO existe e o spec exige (lacunas → tabelas aditivas):** grafo de entidades + aliases, `evidence_references`, `release_search_profiles`, quarentena de classificação, `source_heartbeats`, `golden_dataset`, `missed_news_reports`, `agent_execution_logs` detalhado.

**Multiagente existente (`lib/agents/`)** é pipeline de LEADS (`health → icp_seed → drive_sync → scout_local → verifier → enricher → scorer → persister → analyst`), NÃO o sistema de clipping anti-falso-negativo do spec. Os agentes do spec (Guardião da Carteira, Inteligência de Releases, Caçador de Notícias Perdidas, Red Team) precisam ser criados — reaproveitando o padrão de runners/orchestrator já existente.

**APIs/auth:** 147 env vars no projeto Vercel. Núcleo configurado (Neon, Better Auth, CRON, Upstash Vector, família RapidAPI). Lacuna real: Groq (401 histórico) — mitigado por fallback via Vercel AI Gateway em `lib/ai/groq.ts` (`withGroqKeyRotation` → gateway). Vars sensíveis (DATABASE_URL, CRON_SECRET, GROQ_API_KEY) são write-only na Vercel: podem ser gravadas, não lidas.

---

## 1. Objetivo operacional (inalterado, unificado)

**META DE ENGENHARIA: ZERO NOTÍCIA RELEVANTE PERDIDA POR FALHA INTERNA DO TACOCLIP.**

Perseguida por alto recall antes de filtro, redundância de consultas/APIs/janelas, monitoramento direto de fontes, recuperação de lacunas e auditoria de falsos negativos. Precisão aplicada DEPOIS da coleta. Sem afirmar captura absoluta da internet.

O "100%" é medível e definido na §9. "Compilou" nunca é sinônimo de "concluído".

---

## 2. Políticas invioláveis (deduplicadas — valem para todas as fases)

1. **Aditivo por padrão.** Nenhuma tabela apagada. Nenhum cliente/release excluído automaticamente. Usar `deleted_at` (soft delete) — já existe em `agency_clients`/`agency_projects`.
2. **Evidência obrigatória.** Toda informação usada em consulta/decisão tem origem rastreável (`evidence_references`). Hipótese nunca vira fato sem evidência.
3. **Anti-alucinação.** Classificar todo dado como `CONFIRMADO | PROVÁVEL | INCERTO | NÃO_ENCONTRADO | CONTRADITÓRIO`. Provável não salva como fato. Incerto não gera exclusão. Contraditório → revisão humana. APIs nunca com parâmetros presumidos. Métrica nunca com estimativa tratada como medição. `MISS RATE` nunca reportado como 0 sem conjunto de validação.
4. **Nomes genéricos** (`Duo, Rivero, Ratieri, Laura Prêmio, Helton Luiz, Marcos Pupin, Jo Rauen, Preto Laufer, Empório Digital, +Cultura SC, Funarte`) nunca são pesquisados isolados — exigem ≥1 contexto (cidade/projeto/porta-voz/evento/domínio/data).
5. **Revisão independente.** O agente que implementa não aprova o próprio trabalho. Revisão técnica + revisão de negócio + Red Team antes de aprovar.
6. **Alternância após 2 falhas** da mesma causa-raiz; máx. 8 ciclos por problema; após isso: preservar última versão estável, rollback da tentativa, registrar bloqueio, NÃO concluir.
7. **Segredos** nunca no chat, no frontend ou em logs. Só `process.env`/Vercel encrypted.
8. **Sem correção destrutiva:** não dropar tabelas, não remover API por baixa performance sem análise de exclusividade, não trocar framework, não reescrever o projeto para um bug localizado, não mexer em produção sem validação.

---

## 3. Arquitetura de execução — mapeamento HONESTO de agentes

O ambiente de execução (Fable 5 + subagentes) suporta agentes reais. Mapeamento sem fingir:

| Papel do spec | Como é executado aqui | Artefato no repo |
|---|---|---|
| Orquestrador | Fable 5 no thread: divide tarefas, controla ciclos/handoffs, checa gates | este documento + PRs |
| Auditor de repositório | Passe de leitura Fable 5 (feito na §0) | commits de auditoria |
| Executor de código / especialistas (busca, classificação, performance, segurança, clientes) | Passes sequenciais isolados de Fable 5, com o Contrato de Entrega (§5) | código em `lib/clipping-intel/*` (novo) |
| Revisor técnico independente | Subagente real separado, recebe só o diff | review no PR |
| Red Team anti-alucinação | Subagente real separado, hipótese = "há erro" | relatório anexo ao PR |
| Caçador de falsos negativos | Subagente real com busca independente | `lib/clipping-intel/missed-hunter.ts` (novo) |
| Guardião da carteira | Passe de validação com consulta direta ao banco | gate pré-conclusão |

**Runtime no app:** reusar o padrão `lib/agents/orchestrator.ts` + `runners/` para um novo ciclo de clipping (`lib/clipping-intel/`), não misturar com o pipeline de leads.

---

## 4. Modelo de dados aditivo (Fase 2) — mapeamento interface → tabela

Toda a §2/§5/§6 do spec (ClientIdentityProfile, EvidenceReference, TacoEntityGraph, ReleaseSearchProfile, AgentExecutionLog) vira SQL aditivo. Migração `drizzle/0006_carteira_intelligence.sql` (CREATE TABLE IF NOT EXISTS; aplicada manualmente, como as demais — o build não roda migração). Nomes de exibição preservados; normalização só para busca.

| Interface do spec | Tabela nova | Observação |
|---|---|---|
| `TacoEntityGraph` (client/brand/project/event/person/…) | `taco_entities` | tipo, official/normalized name, status, monitoring_priority, confidence, org-scoped |
| aliases/acronyms/misspellings/previousNames | `taco_entity_aliases` | 1-N, cada alias com `evidence_id` ou `pending` |
| parent/child/related | `taco_entity_relations` | grafo hierárquico (evita confundir projeto com cliente) |
| `EvidenceReference` | `evidence_references` | type, sourceUrl, extractedValue, confidence, verifiedAt/By |
| `ReleaseSearchProfile` + `SearchQueryFamily` | `release_search_profiles` + `release_query_families` | fingerprint textual + `semantic_fingerprint` (Upstash Vector) |
| quarentena de classificação | `classification_quarantine` | candidatos low-confidence; NUNCA exclui por score isolado |
| heartbeat de fontes | `source_heartbeats` | last query/response/news, latência, método, alerta de silêncio |
| golden dataset | `golden_dataset` | amostras reais; fixtures sintéticas com flag `is_synthetic` |
| protocolo notícia perdida | `missed_news_reports` | URL, causa-raiz, correção, teste criado, resultado |
| `AgentExecutionLog` | `agent_execution_logs` | sem segredos; inputs/evidence/files/tests/handoff/confidence |

**Vínculo com o existente:** `taco_entities` referencia `agency_clients.id` quando a entidade é o cliente contratante; `release_search_profiles` gera `clipping_monitors`/`clipping_items` (reuso do que existe, sem duplicar pipeline).

---

## 5. Contrato de entrega entre agentes (formato único obrigatório)

```
AGENTE: · TAREFA: · OBJETIVO:
ARQUIVOS ANALISADOS: · ARQUIVOS ALTERADOS:
FATOS CONFIRMADOS: · HIPÓTESES: · DADOS DESCONHECIDOS:
ALTERAÇÕES: · TESTES EXECUTADOS: · RESULTADOS:
RISCOS: · FALHAS RESTANTES: · NÍVEL DE CONFIANÇA:
PRÓXIMO AGENTE: · MOTIVO DO ENCAMINHAMENTO:
```
Hipóteses NUNCA misturadas com fatos. Loop por tarefa: OBSERVAR → EVIDÊNCIAS → HIPÓTESE → ALTERAÇÃO MÍNIMA → IMPLEMENTAR → TESTAR → REVISAR → ATACAR (Red Team) → CORRIGIR → MEDIR → DOCUMENTAR → APROVAR/REENCAMINHAR.

---

## 6. Conciliação da carteira (Fase 3) — procedimento + análise de ambiguidade

**Fonte da verdade (ordem):** banco `agency_clients` → carteira ativa informada → releases → cadastro admin → site TACO → sites dos clientes → arquivos internos → notícias aprovadas → APIs → inferência IA (só sugestão pendente).

**Procedimento por registro (antes de criar):** buscar nome exato → sem acento → normalizado → variação de caixa → slug → domínio → alias → releases vinculados → arquivados (`deleted_at`) → projetos relacionados. Só criar se ausente. Relacionados viram `taco_entity_relations`, não duplicatas. Ambíguos → `status = needs_validation`.

**Carteira ativa (29):** Funarte · Bugio Casa de Cultura · Rede Conecta Saberes · Fanfarra/Fanfarraia · Encontros Brincantes · Mandinga Preta · Flávia Aballem · Feira do Livro CSC · Empório Digital · Jo Rauen · Louise Enriconi · Duo · Docelândia · Patrick Produções · Legião Cover Recife · Laura Prêmio · Expoart Top Car 2023 · Digitalismo LPG · +Cultura SC · Site Chris Ribeiro · Felipe Ribeiro Fisioterapeuta · Helton Luiz · Filhas de Eva · Marcos Pupin · Macromaq · Preto Laufer · Ratieri · Rivero · Noca na Rua.

**Carteira histórica/relacionada** (classificar cada: ACTIVE/PAUSED/HISTORICAL/CLOSED/PROJECT/EVENT/RELATED_ENTITY/NEEDS_VALIDATION — nunca marcar todos ativos): UNICESUSC, UNISOCIESC, Karsten (+ Karsten Home Store), Shopping Itaguaçu, Floripa Shopping, Colégio Santa Catarina, Hospital Veterinário Santa Vida, Empório Capella, LIDE SC, ActivTrades, BeeLegal, Solare Imóveis, Patagonia, Blue Projects, Grupo Abrange, Braskem, LBV, Havan, BRDE, Milium, Casa Nostra, Sicredi, Condor Veículos, Docile, FCDL/SC, Futura Têxtil, Puro Verde Kombucha, MMQ Máquinas, Studio/Estúdio CWB, Broker Online, Instituto Cidades Invisíveis, AMOCAN, Studio F/Wood, F/Wood, Casa de Noca Produções; projetos/eventos: Noites Funarte, Fanfarrada da Ponte, Fanfarra da Ponte, FELABRATION (+ Florianópolis), Roda de Timbau Floripa, Festival de Cinema de Jaraguá do Sul, Festival de Cinema Italiano, Noca na Rua, Aquilombar-se em Desterro, Casa Cacupé, Filhas e Filhes de Eva (+ Bloco), Espetáculo Green, El Sonidero Insurgente, R.U.A./Projeto R.U.A., Galeria Mariquinha, Galeria do Mocotó, Bonsai (Floripa/Vidigal/Vila Prudente), Integra Perifa, Costura Perifa; pessoa: Dr. Benjamim Alencar.

**Pares que EXIGEM validação humana antes de unificar (não assumir relação sem evidência de banco/release):**
- Fanfarra × Fanfarraia × Fanfarra da Ponte × Fanfarrada da Ponte → entidades distintas, aliases ou erro de cadastro?
- Filhas de Eva × Filhas e Filhes de Eva × Bloco Filhas e Filhes de Eva.
- Empório Digital × Empório Capella (provável distintos).
- +Cultura SC × Cultura SC. Laura Prêmio × Laura × nome completo.
- Funarte × Noites Funarte (org × projeto — relação, não fusão). Noca na Rua × Casa de Noca Produções.
- F/Wood × Studio F/Wood × Casa Cacupé. Mandinga Preta × Aquilombar-se em Desterro. Instituto Cidades Invisíveis × Bonsai/Integra Perifa/Costura Perifa/Projeto R.U.A.

> **BLOQUEIO ATUAL desta fase:** exige leitura do banco. `DATABASE_URL` é write-only na Vercel e o sandbox bloqueia Postgres TCP. Desbloqueio: (a) fornecer `DATABASE_URL` (uso do driver HTTP `@neondatabase/serverless` via HTTPS), ou (b) endpoint admin protegido (`/api/admin/carteira/reconcile`, Bearer `CRON_SECRET`) que roda a conciliação no runtime Vercel e retorna o relatório. **Nenhum resultado de conciliação será fabricado.**

---

## 7. Inteligência de busca (Fases 4–5) — alto recall → precisão depois

**Gerador de consultas em 5 camadas** (por cliente ativo): (1) Identidade exata · (2) Contexto cliente+cidade/tema/projeto/porta-voz · (3) Release: fragmento de título/lead, frase e dado exclusivos, declaração · (4) Veículo: cliente/projeto/evento + domínio prioritário · (5) Recuperação: variação sem acento, abreviação, erro confirmado, combinações sem o nome. Guarda de contexto obrigatória para nomes genéricos (§2.4). Cada adaptador traduz a intenção para os parâmetros REAIS do provedor (não usar operador que a API não suporta) — base: `lib/rapidapi/client.ts` (rotação `RAPIDAPI_KEY`→`_BACKUP`) e `lib/ingest/adapters.ts`.

**Janelas redundantes sobrepostas** com cursor por cliente/release/consulta/API/fonte/cidade: crítica 15min · horária 75min · curta 6h · diária 30h · backfill 3d · auditoria 15d · release até 45d. Dedup evita repetição. Não depender só do timestamp da última execução.

**Heartbeat de fontes prioritárias** (`source_heartbeats`): melhor método disponível (API/RSS/Atom/sitemap/página). Fonte normalmente ativa e silenciosa → `SOURCE COVERAGE ALERT` + investigação (sem publicação? API parou? RSS/sitemap/domínio mudou? extração quebrou? bloqueio?).

**Correspondência e dedup:** quarentena para baixa confiança (nome de projeto sem cliente, porta-voz sem org, frase de release sem título similar, etc.) — reprocessar com conteúdo completo + fingerprint + grafo; nunca descartar por score isolado. Taxonomia de matéria derivada (integral/parcial/release adaptado/nota de coluna/agenda/entrevista/menção/republicação/conteúdo próprio TACO/não relacionado). Nome da TACO não precisa aparecer para vincular ao release.

---

## 8. Verificação (Fase 6) — testes, falsos negativos, revisão

**Golden dataset** (`golden_dataset`) por cliente ativo, quando houver amostra real: 1 exata · 1 título alterado · 1 por projeto/release · 1 por porta-voz · 1 falso positivo · 1 ambíguo · 1 duplicidade. Sem amostra → registrar "teste pendente por ausência de amostra". Fixtures sintéticas SEMPRE marcadas `is_synthetic`.

**Testes adversariais:** homônimos (outro estado/país), nomes genéricos em contexto alheio, release parcial, título modificado, porta-voz isolado, cliente isolado, republicação, conteúdo próprio da TACO, data incorreta, API incompleta (sem título/data/URL).

**Protocolo de notícia perdida** (`missed_news_reports`): equipe insere URL → extrair → identificar cliente/release/data/fonte → recuperar histórico de buscas/APIs/consultas/paginação/filtros/dedup/classificação → causa-raiz → corrigir → reexecutar → teste permanente de regressão. Nenhuma perda tratada como caso isolado — cada uma melhora o sistema. Caçador de falsos negativos roda busca INDEPENDENTE (não recebe só a lista do agente principal).

**Métricas de não-perda** (só com evidência): recall estimado, notícias conhecidas encontradas/perdidas, tempo até descoberta, APIs que acharam/falharam, consultas produtivas, fontes silenciosas, FP/FN, duplicidades. `MISS RATE = confirmadas não encontradas ÷ total confirmadas`. Sem conjunto de validação → reportar "sem base para MISS RATE", nunca 0.

---

## 9. Critérios de aceite de 100% (medíveis) e bloqueios de conclusão

**100% significa (cada item com evidência ou pendência declarada):** testes críticos aprovados · APIs existentes inventariadas · APIs ativas com tratamento de falha · clientes ativos cadastrados ou sinalizados p/ validação · releases ativos com estratégia de monitoramento · alterações relevantes revisadas por outro agente · métricas com evidência · segredos fora do frontend · migrações com rollback · erros conhecidos registrados · períodos perdidos submetidos a backfill · notícias manuais perdidas com análise de causa. NÃO garante ausência de erros futuros; garante que nenhum erro conhecido/critério reprovado será ocultado.

**Não concluir (bloqueios) se houver:** teste crítico/build/typecheck/lint crítico falhando · segredo exposto · migração destrutiva sem rollback · API sem tratamento de erro · cliente ativo sem estratégia mínima · release ativo sem monitoramento · métrica inventada · dado contraditório como confirmado · alteração sem revisão independente · falha conhecida escondida · regressão · duplicidade grave · risco de consumo descontrolado de API · endpoint admin desprotegido · SSRF conhecido · falso positivo/negativo crítico não tratado.

**Comandos de validação** (usar só os que existem — `package.json`): `pnpm lint` (=`tsc --noEmit`), `pnpm build`, `pnpm health` (`scripts/health-apis.cjs`), `pnpm health:rapid` (`scripts/probe-rapid-upstash.cjs`), `GET /api/health` (Bearer `CRON_SECRET`). Não inventar scripts.

---

## 10. Roadmap sequenciado com gates

| Fase | Entrega | Gate de saída | Depende de |
|---|---|---|---|
| 0 | Auditoria do código real | Linha de base documentada (§0) | — (feito) |
| 1 | Este documento mestre v2 | Aprovado + commitado na `main` | — |
| 2 | Migração aditiva `0006_carteira_intelligence.sql` + schema Drizzle | Migração aplica e reverte limpa (`IF NOT EXISTS` + rollback) | Fase 1 |
| 3 | Conciliação da carteira (29 + histórica) | Relatório com evidência por decisão; ambíguos = needs_validation | **DATABASE_URL** ou endpoint admin |
| 4 | Gerador 5 camadas + adaptadores + janelas + heartbeat | 100% dos clientes ativos com ≥2 famílias de consulta | Fases 2–3 |
| 5 | Quarentena + taxonomia derivada + fingerprint | Pipeline classifica dataset sem descarte prematuro | Fase 4 |
| 6 | Golden dataset + adversariais + notícia perdida + revisão + deploy | Tabela de aceite §9 100% com evidência/pendência | Fases 2–5 |

**Bloqueio único que trava as Fases 3+:** acesso de leitura ao banco de produção. Tudo antes disso (documento, migração aditiva, schema) é executável sem segredos adicionais.

---

## 11. Relatório final (modelo obrigatório de entrega)

Resumo executivo (clientes importados/atualizados/duplicados evitados/pendentes; releases monitorados/sem dados; APIs analisadas/corrigidas/bloqueadas; erros encontrados/corrigidos/pendentes; alucinações detectadas; correções rejeitadas pelo Red Team; handoffs; loops; testes aprovados/reprovados; MISS RATE; recall por cliente/release; métricas antes/depois; riscos; rollback; próximas ações) + tabelas:

`CLIENTE | STATUS | PERFIL | RELEASES ATIVOS | CONSULTAS | FONTES | ÚLTIMA BUSCA | LACUNAS`
`NOTÍCIA PERDIDA | CLIENTE | CAUSA | CORREÇÃO | TESTE | STATUS`
`AGENTE | TAREFA | RESULTADO | REVISOR | STATUS`
`CRITÉRIO DE ACEITE | RESULTADO | EVIDÊNCIA | STATUS`

---

## 12. Módulo 3 — Afunilamento, economia de tokens, valoração (integrado 2026-07-24)

Complementa (não substitui) as seções anteriores. Hierarquia: cobertura (§1/§7) e controles (§2/§5/§8) prevalecem; economia só quando não aumenta risco de perda.

**Funil determinístico (Estágio 0, zero tokens)** — `lib/clipping-intel/funnel.ts`, executado dentro de `analyzePendingArticles` ANTES do LLM:
- Match não-genérico (nome/alias, fronteira de palavra, sem acento) → `needs_deep_analysis` → LLM pleno.
- Genérico + contexto do PERFIL no texto → `context_gated` → LLM pleno.
- Genérico SEM contexto → **quarentena** (`classification_quarantine`) — nunca descartado.
- Sem match → análise heurística local (0 tokens). Cobertura idêntica: TODO artigo é analisado.
- Falha do funil → tudo vai ao LLM (cobertura primeiro; economia é bônus). Desligável: `FUNNEL_DISABLED=true`.

**Persistência:** `taco_article_matches` (migração 0007, aditiva) — artigo↔entidade com match_type, termo, score determinístico e score de valoração. Métricas por rodada em `agent_execution_logs` (agent `funnel`).

**Roteamento de modelos:** LLM (`GROQ_ANALYZE_MODEL`) apenas para candidatos de carteira; heurística local para o resto; cache do índice da carteira (TTL 5min) evita reconstruir contexto por chamada (entradas herdadas por id/hash, nunca reconstruídas).

**Valoração:** score editorial determinístico 0-100 (força do match + prioridade da entidade + recência + riqueza de conteúdo), transparente no campo `basis`. Conversão BRL SÓ com `VALUATION_BRL_PER_POINT` configurado — **nunca inventar R$** (política §2.3).

**Métricas de sucesso (medidas, não estimadas):** `tokensEstimatedFull` vs `tokensRouted` → `tokensSavedPct`, por rodada, no retorno do endpoint e no log. Critério: economia só é sucesso com recall/cobertura mantidos (quarentena + heurística garantem que nada é perdido).
