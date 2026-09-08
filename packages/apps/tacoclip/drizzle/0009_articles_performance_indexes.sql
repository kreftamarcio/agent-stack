-- ════════════════════════════════════════════════════════════════════════════
-- 0009 — ÍNDICES DE PERFORMANCE EM `articles`
-- ════════════════════════════════════════════════════════════════════════════
--
-- ── EVIDÊNCIA QUE MOTIVOU ESTA MIGRAÇÃO (auditoria de 30/07/2026) ───────────
--
-- `articles` tem 50.349 linhas em produção (medido no /dashboard em 30/07,
-- contra 39.828 em 29/07 — cresce ~10 mil/dia) e UM ÚNICO índice: dedup_hash
-- UNIQUE. Mapeei 23 consultas que filtram, ordenam ou agrupam esta tabela.
-- Nenhuma delas tem índice. Distribuição por coluna:
--
--   coalesce(published_at, created_at) .. 14 consultas · render de página
--   analysis_status ...................... 6 consultas · render + ingest
--   source_id ............................ 5 consultas · ~289x por ciclo
--   search_vector ........................ 3 consultas · toda busca/chat
--
-- Sem índice, cada uma faz Seq Scan das 50.349 linhas. Toda visita ao feed
-- e ao dashboard paga esse custo várias vezes.
--
-- ── POR QUE ÍNDICE DE EXPRESSÃO, E NÃO SÓ published_at ──────────────────────
--
-- Este é o ponto que faria a migração ser inútil se feita ingenuamente: as 14
-- consultas NÃO filtram `published_at` direto. Elas usam
-- `coalesce(published_at, created_at)` — porque published_at é nullable e o
-- sistema cai para created_at quando a fonte não informa data.
--
-- Um índice comum em (published_at) É IGNORADO por essas consultas: o
-- planner do Postgres não casa índice de coluna com expressão. Só um índice
-- de EXPRESSÃO sobre o mesmo coalesce é utilizável. Foi por isso que conferi
-- a cláusula literal de cada consulta em vez de assumir pelo nome da coluna.
--
-- ── POR QUE COMPOSTO EM (analysis_status, created_at) ───────────────────────
--
-- 48.326 das 50.349 linhas estão em 'pending_analysis' — 96%. Um índice só em
-- analysis_status seria IGNORADO para esse valor, e corretamente: ler 96% da
-- tabela via índice é mais lento que Seq Scan.
--
-- Mas a consulta quente do ingest (lib/ingest/analyze.ts) é
-- `WHERE analysis_status='pending_analysis' ORDER BY created_at DESC LIMIT 50`.
-- Com o índice COMPOSTO, o Postgres percorre o índice já na ordem pedida e
-- PARA na 50ª linha — não toca nas outras 48.276. É esse o ganho, e ele só
-- existe porque created_at está no índice junto.
--
-- Para 'analyzed' (2.023 linhas = 4%) o mesmo índice serve como índice comum
-- de boa seletividade.
--
-- ── TRADEOFF ASSUMIDO: SEM CONCURRENTLY ─────────────────────────────────────
--
-- CREATE INDEX comum trava escrita na tabela enquanto roda. CONCURRENTLY não
-- travaria, MAS não pode rodar dentro de transação — e o runner deste repo
-- (app/api/admin/*) envolve tudo em BEGIN/COMMIT, o que dá erro explícito no
-- Postgres. Mantive sem CONCURRENTLY porque:
--   · 50 mil linhas é pequeno — cada índice sai em menos de ~1s
--   · o app tem 2 contas (AUTH_MAX_USERS=2), não há tráfego concorrente
--   · trocar o runner para fora de transação perderia o rollback atômico
-- Se a tabela passar de alguns milhões de linhas, revisar esta decisão.
--
-- ── SEGURANÇA ───────────────────────────────────────────────────────────────
-- Todos com IF NOT EXISTS: idempotente, seguindo o padrão das migrações
-- 0001..0008 deste repo. Não altera dado nenhum — só cria estrutura de leitura.
-- ════════════════════════════════════════════════════════════════════════════

-- ── 1. coalesce(published_at, created_at) — 14 consultas ────────────────────
-- Serve o feed (ORDER BY relevância+recência), o gráfico de menções por dia
-- do dashboard, o export CSV, a busca e as 3 tools do chat de IA.
CREATE INDEX IF NOT EXISTS articles_pub_coalesce_desc_idx
  ON articles ((coalesce(published_at, created_at)) DESC);

-- ── 2. source_id — o caso mais grave por frequência ─────────────────────────
-- lib/ingest/run.ts roda `select count(*) from articles where source_id = X`
-- UMA VEZ POR FONTE, dentro do loop de coleta. Com 289 fontes, são até 289
-- Seq Scans de 50 mil linhas por ciclo. Também serve os dois INNER JOIN
-- articles×sources do dashboard (top veículos e ranking por região).
--
-- NOTA DE HONESTIDADE: essa subquery de count foi ADICIONADA POR MIM hoje
-- (correção A2, commit de reconciliação de contadores). Ela consertou um bug
-- real — o contador divergia para sempre — mas eu não avaliei o custo de
-- varredura que introduzi. Este índice paga essa dívida.
CREATE INDEX IF NOT EXISTS articles_source_id_idx
  ON articles (source_id);

-- ── 3. analysis_status + created_at — fila de IA ────────────────────────────
-- Ver justificativa do composto no cabeçalho: permite LIMIT 50 parar cedo.
CREATE INDEX IF NOT EXISTS articles_status_created_desc_idx
  ON articles (analysis_status, created_at DESC);

-- ── 4. search_vector (GIN) — só se a coluna existir ─────────────────────────
-- O schema Drizzle documenta search_vector como "generated tsvector column
-- managed in SQL (not mapped here)" — ou seja, existe no banco mas fora do
-- ORM. NÃO consegui confirmar por código se há índice GIN nela.
--
-- Sem GIN, `search_vector @@ websearch_to_tsquery(...)` faz Seq Scan e
-- recalcula o match linha por linha — é o pior caso de todos, e afeta as 3
-- consultas de busca mais o chat de IA.
--
-- O guard DO/IF EXISTS existe porque não posso verificar o banco daqui: se a
-- coluna não existir, esta migração seguiria sem erro em vez de abortar as
-- outras três. É a alternativa honesta a assumir que existe.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'articles' AND column_name = 'search_vector'
  ) THEN
    CREATE INDEX IF NOT EXISTS articles_search_vector_gin_idx
      ON articles USING gin (search_vector);
  END IF;
END $$;

-- ── 5. ANALYZE — sem isto os índices podem ser ignorados ────────────────────
-- O planner decide por estatística, não pela existência do índice. Depois de
-- criar índice novo em tabela grande, as estatísticas estão desatualizadas e
-- o Postgres pode continuar preferindo Seq Scan. ANALYZE atualiza na hora.
ANALYZE articles;
