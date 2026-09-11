/**
 * MIGRAÇÃO 0009 — índices de performance em `articles`.
 *
 * Espelha drizzle/0009_articles_performance_indexes.sql como array de
 * statements, seguindo o mesmo padrão de MIGRATION_0006/0007/0008 deste repo
 * (o runner em app/api/admin/* executa statement por statement em transação).
 *
 * A justificativa completa de cada índice está no .sql — inclusive por que
 * um índice comum em `published_at` seria INÚTIL (as consultas usam
 * `coalesce(published_at, created_at)`, e o planner não casa índice de coluna
 * com expressão) e por que o índice de status precisa ser composto com
 * created_at (96% das linhas estão em 'pending_analysis', então só o composto
 * permite o LIMIT 50 parar cedo).
 *
 * Idempotente: todos com IF NOT EXISTS. Não toca em dado, só cria estrutura
 * de leitura. Rollback disponível em ROLLBACK_0009.
 */
export const MIGRATION_0009: readonly string[] = [
  // 1. coalesce(published_at, created_at) — 14 consultas medidas (feed,
  //    dashboard, export CSV, busca, 3 tools do chat de IA).
  `CREATE INDEX IF NOT EXISTS articles_pub_coalesce_desc_idx
     ON articles ((coalesce(published_at, created_at)) DESC)`,

  // 2. source_id — a subquery de count em lib/ingest/run.ts roda uma vez POR
  //    FONTE (289 fontes) a cada ciclo de coleta. Também serve os 2 INNER
  //    JOIN articles×sources do dashboard.
  `CREATE INDEX IF NOT EXISTS articles_source_id_idx
     ON articles (source_id)`,

  // 3. Composto: permite `WHERE analysis_status=? ORDER BY created_at DESC
  //    LIMIT 50` percorrer o índice na ordem e parar na 50ª linha.
  `CREATE INDEX IF NOT EXISTS articles_status_created_desc_idx
     ON articles (analysis_status, created_at DESC)`,

  // 4. GIN em search_vector — guardado por checagem de existência da coluna,
  //    porque o schema Drizzle documenta a coluna como gerenciada fora do ORM
  //    e não pude confirmar pelo código se ela (ou o índice) existe.
  `DO $$
   BEGIN
     IF EXISTS (
       SELECT 1 FROM information_schema.columns
       WHERE table_name = 'articles' AND column_name = 'search_vector'
     ) THEN
       CREATE INDEX IF NOT EXISTS articles_search_vector_gin_idx
         ON articles USING gin (search_vector);
     END IF;
   END $$`,

  // 5. Sem ANALYZE o planner pode continuar preferindo Seq Scan: ele decide
  //    por estatística, e as estatísticas ficam desatualizadas após criar
  //    índice novo em tabela grande.
  `ANALYZE articles`,
] as const

/**
 * Reverte a 0009. DROP INDEX não perde dado — só volta ao estado anterior de
 * performance. Existe para o caso de algum índice se mostrar contraproducente
 * (ex.: custo de escrita no ingest maior que o ganho de leitura).
 */
export const ROLLBACK_0009: readonly string[] = [
  `DROP INDEX IF EXISTS articles_pub_coalesce_desc_idx`,
  `DROP INDEX IF EXISTS articles_source_id_idx`,
  `DROP INDEX IF EXISTS articles_status_created_desc_idx`,
  `DROP INDEX IF EXISTS articles_search_vector_gin_idx`,
] as const

/** Nomes dos índices — usados pelo dry-run da rota admin para conferir estado. */
export const INDICES_0009 = [
  "articles_pub_coalesce_desc_idx",
  "articles_source_id_idx",
  "articles_status_created_desc_idx",
  "articles_search_vector_gin_idx",
] as const
