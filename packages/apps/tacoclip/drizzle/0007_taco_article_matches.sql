-- ═══════════════════════════════════════════════════════════════════════════
-- 0007 — Módulo 3: matches do funil determinístico (ADITIVA, idempotente)
--
-- POR QUE ESTE ARQUIVO EXISTE (criado em 31/07/2026):
-- A 0007 nasceu apenas como módulo TS (lib/clipping-intel/migration-0007.ts,
-- aplicado por rota admin) e a cadeia drizzle/*.sql pulava de 0006 para 0008.
-- Um banco novo aplicando os .sql em ordem nascia SEM taco_article_matches —
-- e o funil (lib/clipping-intel/funnel.ts) quebrava em runtime no primeiro
-- insert. Este arquivo é o ESPELHO FIEL do array MIGRATION_0007; se um dos
-- dois mudar, o outro deve mudar junto.
--
-- Em banco onde a rota admin já aplicou a 0007, rodar isto é no-op
-- (IF NOT EXISTS em tudo).
-- ═══════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS taco_article_matches (
  id text PRIMARY KEY,
  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  article_id integer NOT NULL,
  entity_id text NOT NULL REFERENCES taco_entities(id) ON DELETE CASCADE,
  match_type text NOT NULL,
  matched_term text NOT NULL,
  deterministic_score integer NOT NULL DEFAULT 0,
  valuation_score integer NOT NULL DEFAULT 0,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS taco_article_matches_art_ent_idx ON taco_article_matches (article_id, entity_id);
CREATE INDEX IF NOT EXISTS taco_article_matches_entity_idx ON taco_article_matches (entity_id);
CREATE INDEX IF NOT EXISTS taco_article_matches_org_idx ON taco_article_matches (organization_id);

-- ROLLBACK_0007:
-- DROP TABLE IF EXISTS taco_article_matches;
