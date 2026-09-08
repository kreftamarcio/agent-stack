/**
 * Migração 0006 — Inteligência de Carteira (Fase 2, ADITIVA).
 * Executável via POST /api/admin/carteira?migrate=true (runtime Vercel, onde
 * DATABASE_URL existe). Idempotente: IF NOT EXISTS em tudo.
 * Cópia canônica p/ execução manual: drizzle/0006_carteira_intelligence.sql
 * Rollback: ROLLBACK_0006 (drop apenas das tabelas novas — zero impacto legado).
 */

export const MIGRATION_0006: string[] = [
  `CREATE TABLE IF NOT EXISTS taco_entities (
    id text PRIMARY KEY,
    organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    entity_type text NOT NULL DEFAULT 'client',
    official_name text NOT NULL,
    display_name text NOT NULL,
    normalized_name text NOT NULL,
    search_name text NOT NULL,
    status text NOT NULL DEFAULT 'needs_validation',
    monitoring_priority integer NOT NULL DEFAULT 5,
    confidence real NOT NULL DEFAULT 0.5,
    geographic_scope text NOT NULL DEFAULT 'regional',
    agency_client_id text REFERENCES agency_clients(id) ON DELETE SET NULL,
    is_generic_name boolean NOT NULL DEFAULT false,
    requires_context boolean NOT NULL DEFAULT false,
    websites jsonb NOT NULL DEFAULT '[]'::jsonb,
    social_handles jsonb NOT NULL DEFAULT '[]'::jsonb,
    people jsonb NOT NULL DEFAULT '[]'::jsonb,
    related_organizations jsonb NOT NULL DEFAULT '[]'::jsonb,
    primary_themes jsonb NOT NULL DEFAULT '[]'::jsonb,
    secondary_themes jsonb NOT NULL DEFAULT '[]'::jsonb,
    target_cities jsonb NOT NULL DEFAULT '[]'::jsonb,
    target_regions jsonb NOT NULL DEFAULT '[]'::jsonb,
    positive_terms jsonb NOT NULL DEFAULT '[]'::jsonb,
    negative_terms jsonb NOT NULL DEFAULT '[]'::jsonb,
    ambiguous_terms jsonb NOT NULL DEFAULT '[]'::jsonb,
    notes text,
    created_at timestamp NOT NULL DEFAULT now(),
    updated_at timestamp NOT NULL DEFAULT now(),
    deleted_at timestamp
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS taco_entities_org_type_norm_idx ON taco_entities (organization_id, entity_type, normalized_name)`,
  `CREATE INDEX IF NOT EXISTS taco_entities_org_status_idx ON taco_entities (organization_id, status)`,
  `CREATE INDEX IF NOT EXISTS taco_entities_search_idx ON taco_entities (search_name)`,

  `CREATE TABLE IF NOT EXISTS taco_entity_aliases (
    id text PRIMARY KEY,
    entity_id text NOT NULL REFERENCES taco_entities(id) ON DELETE CASCADE,
    alias text NOT NULL,
    normalized_alias text NOT NULL,
    alias_type text NOT NULL DEFAULT 'alias',
    status text NOT NULL DEFAULT 'pending',
    evidence_id text,
    created_at timestamp NOT NULL DEFAULT now()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS taco_aliases_entity_norm_idx ON taco_entity_aliases (entity_id, normalized_alias)`,
  `CREATE INDEX IF NOT EXISTS taco_aliases_norm_idx ON taco_entity_aliases (normalized_alias)`,

  `CREATE TABLE IF NOT EXISTS taco_entity_relations (
    id text PRIMARY KEY,
    parent_entity_id text NOT NULL REFERENCES taco_entities(id) ON DELETE CASCADE,
    child_entity_id text NOT NULL REFERENCES taco_entities(id) ON DELETE CASCADE,
    relation_type text NOT NULL DEFAULT 'related',
    status text NOT NULL DEFAULT 'pending',
    evidence_id text,
    notes text,
    created_at timestamp NOT NULL DEFAULT now()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS taco_relations_unique_idx ON taco_entity_relations (parent_entity_id, child_entity_id, relation_type)`,
  `CREATE INDEX IF NOT EXISTS taco_relations_child_idx ON taco_entity_relations (child_entity_id)`,

  `CREATE TABLE IF NOT EXISTS evidence_references (
    id text PRIMARY KEY,
    organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    type text NOT NULL,
    source_id text,
    source_url text,
    extracted_value text NOT NULL,
    confidence real NOT NULL DEFAULT 0.5,
    verified_at timestamp NOT NULL DEFAULT now(),
    verified_by text NOT NULL DEFAULT 'system'
  )`,
  `CREATE INDEX IF NOT EXISTS evidence_org_type_idx ON evidence_references (organization_id, type)`,

  `CREATE TABLE IF NOT EXISTS release_search_profiles (
    id text PRIMARY KEY,
    organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    client_entity_id text NOT NULL REFERENCES taco_entities(id) ON DELETE CASCADE,
    drive_file_id text,
    source_url text,
    exact_title text NOT NULL,
    reduced_titles jsonb NOT NULL DEFAULT '[]'::jsonb,
    exact_phrases jsonb NOT NULL DEFAULT '[]'::jsonb,
    quote_fragments jsonb NOT NULL DEFAULT '[]'::jsonb,
    unique_facts jsonb NOT NULL DEFAULT '[]'::jsonb,
    numbers jsonb NOT NULL DEFAULT '[]'::jsonb,
    people jsonb NOT NULL DEFAULT '[]'::jsonb,
    organizations_mentioned jsonb NOT NULL DEFAULT '[]'::jsonb,
    projects jsonb NOT NULL DEFAULT '[]'::jsonb,
    events jsonb NOT NULL DEFAULT '[]'::jsonb,
    locations jsonb NOT NULL DEFAULT '[]'::jsonb,
    dates jsonb NOT NULL DEFAULT '[]'::jsonb,
    positive_terms jsonb NOT NULL DEFAULT '[]'::jsonb,
    negative_terms jsonb NOT NULL DEFAULT '[]'::jsonb,
    target_sources jsonb NOT NULL DEFAULT '[]'::jsonb,
    text_fingerprint text,
    semantic_vector_id text,
    monitoring_starts_at timestamp NOT NULL DEFAULT now(),
    monitoring_ends_at timestamp,
    priority integer NOT NULL DEFAULT 5,
    status text NOT NULL DEFAULT 'active',
    created_at timestamp NOT NULL DEFAULT now(),
    updated_at timestamp NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS release_profiles_org_status_idx ON release_search_profiles (organization_id, status)`,
  `CREATE INDEX IF NOT EXISTS release_profiles_client_idx ON release_search_profiles (client_entity_id)`,

  `CREATE TABLE IF NOT EXISTS release_query_families (
    id text PRIMARY KEY,
    organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    entity_id text REFERENCES taco_entities(id) ON DELETE CASCADE,
    release_profile_id text REFERENCES release_search_profiles(id) ON DELETE CASCADE,
    layer integer NOT NULL,
    family_name text NOT NULL,
    queries jsonb NOT NULL DEFAULT '[]'::jsonb,
    enabled boolean NOT NULL DEFAULT true,
    daily_budget integer NOT NULL DEFAULT 4,
    last_run_at timestamp,
    last_result_count integer,
    created_at timestamp NOT NULL DEFAULT now(),
    updated_at timestamp NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS query_families_org_layer_idx ON release_query_families (organization_id, layer)`,
  `CREATE INDEX IF NOT EXISTS query_families_entity_idx ON release_query_families (entity_id)`,

  `CREATE TABLE IF NOT EXISTS classification_quarantine (
    id text PRIMARY KEY,
    organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    article_id integer,
    url text NOT NULL,
    title text,
    payload jsonb NOT NULL DEFAULT '{}'::jsonb,
    candidate_entity_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
    reasons jsonb NOT NULL DEFAULT '[]'::jsonb,
    confidence real NOT NULL DEFAULT 0,
    status text NOT NULL DEFAULT 'pending',
    attempts integer NOT NULL DEFAULT 0,
    last_attempt_at timestamp,
    created_at timestamp NOT NULL DEFAULT now()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS quarantine_org_url_idx ON classification_quarantine (organization_id, url)`,
  `CREATE INDEX IF NOT EXISTS quarantine_org_status_idx ON classification_quarantine (organization_id, status)`,

  `CREATE TABLE IF NOT EXISTS source_heartbeats (
    id text PRIMARY KEY,
    organization_id text REFERENCES organizations(id) ON DELETE CASCADE,
    source_id integer,
    source_ref text NOT NULL,
    method text NOT NULL DEFAULT 'rss',
    last_query_at timestamp,
    last_response_at timestamp,
    last_news_at timestamp,
    recent_count integer NOT NULL DEFAULT 0,
    latency_ms integer,
    last_error text,
    structure_changed boolean NOT NULL DEFAULT false,
    silent_since timestamp,
    alert_active boolean NOT NULL DEFAULT false,
    meta jsonb NOT NULL DEFAULT '{}'::jsonb,
    updated_at timestamp NOT NULL DEFAULT now()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS heartbeats_source_ref_idx ON source_heartbeats (source_ref)`,
  `CREATE INDEX IF NOT EXISTS heartbeats_alert_idx ON source_heartbeats (alert_active)`,

  `CREATE TABLE IF NOT EXISTS golden_dataset (
    id text PRIMARY KEY,
    organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    client_entity_id text REFERENCES taco_entities(id) ON DELETE CASCADE,
    case_type text NOT NULL,
    url text,
    title text NOT NULL,
    content_snippet text,
    expected text NOT NULL,
    is_synthetic boolean NOT NULL DEFAULT false,
    evidence_id text,
    notes text,
    last_result text,
    last_run_at timestamp,
    created_at timestamp NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS golden_org_client_idx ON golden_dataset (organization_id, client_entity_id)`,
  `CREATE INDEX IF NOT EXISTS golden_case_type_idx ON golden_dataset (case_type)`,

  `CREATE TABLE IF NOT EXISTS missed_news_reports (
    id text PRIMARY KEY,
    organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    client_entity_id text REFERENCES taco_entities(id) ON DELETE SET NULL,
    release_profile_id text,
    url text NOT NULL,
    source_domain text,
    published_at timestamp,
    should_have_been_found_by jsonb NOT NULL DEFAULT '[]'::jsonb,
    root_cause text NOT NULL DEFAULT 'unknown',
    root_cause_detail text,
    correction text,
    regression_test_id text,
    status text NOT NULL DEFAULT 'open',
    reported_by text,
    created_at timestamp NOT NULL DEFAULT now(),
    updated_at timestamp NOT NULL DEFAULT now()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS missed_news_org_url_idx ON missed_news_reports (organization_id, url)`,
  `CREATE INDEX IF NOT EXISTS missed_news_status_idx ON missed_news_reports (status)`,

  `CREATE TABLE IF NOT EXISTS agent_execution_logs (
    id text PRIMARY KEY,
    organization_id text REFERENCES organizations(id) ON DELETE CASCADE,
    agent_name text NOT NULL,
    task_type text NOT NULL,
    input_summary text,
    evidence_used jsonb NOT NULL DEFAULT '[]'::jsonb,
    files_read jsonb NOT NULL DEFAULT '[]'::jsonb,
    files_changed jsonb NOT NULL DEFAULT '[]'::jsonb,
    assumptions jsonb NOT NULL DEFAULT '[]'::jsonb,
    unknowns jsonb NOT NULL DEFAULT '[]'::jsonb,
    tests_executed jsonb NOT NULL DEFAULT '[]'::jsonb,
    test_results jsonb NOT NULL DEFAULT '[]'::jsonb,
    errors_found jsonb NOT NULL DEFAULT '[]'::jsonb,
    corrections_applied jsonb NOT NULL DEFAULT '[]'::jsonb,
    handoff_reason text,
    next_agent text,
    confidence_score real NOT NULL DEFAULT 0.5,
    started_at timestamp NOT NULL DEFAULT now(),
    completed_at timestamp
  )`,
  `CREATE INDEX IF NOT EXISTS agent_exec_logs_agent_idx ON agent_execution_logs (agent_name, started_at)`,
]

/** Rollback: remove SOMENTE as tabelas novas (ordem reversa de dependência). */
export const ROLLBACK_0006: string[] = [
  `DROP TABLE IF EXISTS agent_execution_logs`,
  `DROP TABLE IF EXISTS missed_news_reports`,
  `DROP TABLE IF EXISTS golden_dataset`,
  `DROP TABLE IF EXISTS source_heartbeats`,
  `DROP TABLE IF EXISTS classification_quarantine`,
  `DROP TABLE IF EXISTS release_query_families`,
  `DROP TABLE IF EXISTS release_search_profiles`,
  `DROP TABLE IF EXISTS evidence_references`,
  `DROP TABLE IF EXISTS taco_entity_relations`,
  `DROP TABLE IF EXISTS taco_entity_aliases`,
  `DROP TABLE IF EXISTS taco_entities`,
]

/**
 * IDs text sem DEFAULT no SQL: o Drizzle preenche via $defaultFn(randomUUID)
 * no INSERT — mesma convenção das tabelas existentes criadas por migração
 * manual (0001..0005) que também usam text PRIMARY KEY.
 */
