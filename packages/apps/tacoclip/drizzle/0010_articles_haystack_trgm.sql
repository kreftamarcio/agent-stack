-- ═══════════════════════════════════════════════════════════════════════════
-- 0010 — Índice GIN trigram para a materialização full-scan (o que faz o
--        PR #25 ser RÁPIDO, não só correto)
--
-- O PROBLEMA:
-- materializeClippingsFullScan (lib/communication/materialize.ts) filtra com
--
--     (title || ' ' || coalesce(snippet, '')) ILIKE '%termo%'
--
-- B-tree NÃO serve para curinga à esquerda ('%termo%'). O índice da 0009
-- sobre coalesce(published_at, created_at) só ajuda quando a janela temporal
-- é seletiva — com o default sinceDays=365 a janela cobre a tabela INTEIRA
-- (~50 mil linhas, ~10,5 mil/dia), então o planner faz Seq Scan completo POR
-- MONITOR ativo. Com 7+ monitores dentro do teto de 60s do Vercel Hobby e
-- pool de 4 conexões, é o próximo timeout anunciado.
--
-- A CORREÇÃO:
-- GIN + pg_trgm sobre a MESMA expressão que a consulta usa. O planner passa
-- a fazer bitmap scan por termo (inclusive combinando OR de vários termos),
-- e a verificação JS final de materialize.ts continua valendo como garantia
-- de semântica. Termos com menos de 3 caracteres não aproveitam trigram —
-- o funil e as queries de monitor já exigem termos maiores.
--
-- COMO APLICAR (fluxo da 0001 — colar no Neon SQL Editor):
-- CREATE INDEX plano (sem CONCURRENTLY) para funcionar também dentro do
-- runner transacional das rotas admin. Em ~50 mil linhas o build leva
-- segundos; o lock breve é aceitável fora do horário do cron (9h-10h UTC).
-- Se a tabela crescer para milhões, usar CONCURRENTLY direto no console.
--
-- VALIDAÇÃO (antes/depois, no Neon):
--   EXPLAIN ANALYZE
--   SELECT id FROM articles
--   WHERE (title || ' ' || coalesce(snippet, '')) ILIKE '%itaguaçu%'
--   LIMIT 50;
-- Antes: Seq Scan. Depois: Bitmap Index Scan em articles_haystack_trgm_idx.
-- ═══════════════════════════════════════════════════════════════════════════

CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS articles_haystack_trgm_idx
  ON articles
  USING gin ((title || ' ' || coalesce(snippet, '')) gin_trgm_ops);

-- ROLLBACK_0010:
-- DROP INDEX IF EXISTS articles_haystack_trgm_idx;
-- (a extensão pg_trgm pode permanecer — inofensiva e reutilizável)
