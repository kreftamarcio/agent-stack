/**
 * Migração 0007 — Módulo 3: matches do funil determinístico (ADITIVA).
 * Idempotente (IF NOT EXISTS). Rollback: DROP TABLE taco_article_matches.
 */
export const MIGRATION_0007: string[] = [
  `CREATE TABLE IF NOT EXISTS taco_article_matches (
    id text PRIMARY KEY,
    organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    article_id integer NOT NULL,
    entity_id text NOT NULL REFERENCES taco_entities(id) ON DELETE CASCADE,
    match_type text NOT NULL,
    matched_term text NOT NULL,
    deterministic_score integer NOT NULL DEFAULT 0,
    valuation_score integer NOT NULL DEFAULT 0,
    created_at timestamp NOT NULL DEFAULT now()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS taco_article_matches_art_ent_idx ON taco_article_matches (article_id, entity_id)`,
  `CREATE INDEX IF NOT EXISTS taco_article_matches_entity_idx ON taco_article_matches (entity_id)`,
  `CREATE INDEX IF NOT EXISTS taco_article_matches_org_idx ON taco_article_matches (organization_id)`,
]

export const ROLLBACK_0007: string[] = [`DROP TABLE IF EXISTS taco_article_matches`]
