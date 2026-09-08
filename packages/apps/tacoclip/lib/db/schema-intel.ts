/**
 * Schema de Inteligência de Carteira (Módulo Mestre v2, Fase 2).
 * Tabelas 100% ADITIVAS — nada aqui altera tabelas existentes.
 * Migração SQL correspondente: drizzle/0006_carteira_intelligence.sql
 * Rollback: DROP TABLE de cada tabela nova (nenhum dado legado afetado).
 */
import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  real,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core"
import { organizations, agencyClients } from "./schema"

// ── Grafo de entidades da carteira TACO ─────────────────────────────────────
// entity_type: client | brand | project | event | campaign | person |
//              spokesperson | artist | partner | venue | release | theme
// status: active | paused | historical | closed | needs_validation
export const tacoEntities = pgTable(
  "taco_entities",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    entityType: text("entity_type").notNull().default("client"),
    officialName: text("official_name").notNull(),
    displayName: text("display_name").notNull(),
    normalizedName: text("normalized_name").notNull(),
    searchName: text("search_name").notNull(), // lower + sem acento
    status: text("status").notNull().default("needs_validation"),
    monitoringPriority: integer("monitoring_priority").notNull().default(5), // 1..10
    confidence: real("confidence").notNull().default(0.5), // 0..1
    geographicScope: text("geographic_scope").notNull().default("regional"),
    // vínculo com o CRM existente quando a entidade é o cliente contratante
    agencyClientId: text("agency_client_id").references(() => agencyClients.id, {
      onDelete: "set null",
    }),
    isGenericName: boolean("is_generic_name").notNull().default(false),
    requiresContext: boolean("requires_context").notNull().default(false),
    websites: jsonb("websites").$type<string[]>().notNull().default([]),
    socialHandles: jsonb("social_handles").$type<string[]>().notNull().default([]),
    people: jsonb("people").$type<string[]>().notNull().default([]),
    relatedOrganizations: jsonb("related_organizations").$type<string[]>().notNull().default([]),
    primaryThemes: jsonb("primary_themes").$type<string[]>().notNull().default([]),
    secondaryThemes: jsonb("secondary_themes").$type<string[]>().notNull().default([]),
    targetCities: jsonb("target_cities").$type<string[]>().notNull().default([]),
    targetRegions: jsonb("target_regions").$type<string[]>().notNull().default([]),
    positiveTerms: jsonb("positive_terms").$type<string[]>().notNull().default([]),
    negativeTerms: jsonb("negative_terms").$type<string[]>().notNull().default([]),
    ambiguousTerms: jsonb("ambiguous_terms").$type<string[]>().notNull().default([]),
    notes: text("notes"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    deletedAt: timestamp("deleted_at"), // soft delete — política inviolável
  },
  (t) => [
    uniqueIndex("taco_entities_org_type_norm_idx").on(
      t.organizationId,
      t.entityType,
      t.normalizedName,
    ),
    index("taco_entities_org_status_idx").on(t.organizationId, t.status),
    index("taco_entities_search_idx").on(t.searchName),
  ],
)

// alias_type: alias | acronym | former_name | misspelling | search_variant
// status: confirmed | pending  (alias sem evidência NUNCA nasce confirmed)
export const tacoEntityAliases = pgTable(
  "taco_entity_aliases",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    entityId: text("entity_id")
      .notNull()
      .references(() => tacoEntities.id, { onDelete: "cascade" }),
    alias: text("alias").notNull(),
    normalizedAlias: text("normalized_alias").notNull(),
    aliasType: text("alias_type").notNull().default("alias"),
    status: text("status").notNull().default("pending"),
    evidenceId: text("evidence_id"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("taco_aliases_entity_norm_idx").on(t.entityId, t.normalizedAlias),
    index("taco_aliases_norm_idx").on(t.normalizedAlias),
  ],
)

// relation_type: project_of | event_of | brand_of | spokesperson_of |
//                partner_of | related | possible_duplicate_of
// status: confirmed | pending | rejected
export const tacoEntityRelations = pgTable(
  "taco_entity_relations",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    parentEntityId: text("parent_entity_id")
      .notNull()
      .references(() => tacoEntities.id, { onDelete: "cascade" }),
    childEntityId: text("child_entity_id")
      .notNull()
      .references(() => tacoEntities.id, { onDelete: "cascade" }),
    relationType: text("relation_type").notNull().default("related"),
    status: text("status").notNull().default("pending"),
    evidenceId: text("evidence_id"),
    notes: text("notes"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("taco_relations_unique_idx").on(
      t.parentEntityId,
      t.childEntityId,
      t.relationType,
    ),
    index("taco_relations_child_idx").on(t.childEntityId),
  ],
)

// type: database | release | official_site | taco_site | manual | api |
//       approved_news | internal_file
export const evidenceReferences = pgTable(
  "evidence_references",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    sourceId: text("source_id"),
    sourceUrl: text("source_url"),
    extractedValue: text("extracted_value").notNull(),
    confidence: real("confidence").notNull().default(0.5),
    verifiedAt: timestamp("verified_at").notNull().defaultNow(),
    verifiedBy: text("verified_by").notNull().default("system"),
  },
  (t) => [index("evidence_org_type_idx").on(t.organizationId, t.type)],
)

// Perfil de busca por release (releases vivem como drive_files ou entrada manual)
export const releaseSearchProfiles = pgTable(
  "release_search_profiles",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    clientEntityId: text("client_entity_id")
      .notNull()
      .references(() => tacoEntities.id, { onDelete: "cascade" }),
    driveFileId: text("drive_file_id"),
    sourceUrl: text("source_url"),
    exactTitle: text("exact_title").notNull(),
    reducedTitles: jsonb("reduced_titles").$type<string[]>().notNull().default([]),
    exactPhrases: jsonb("exact_phrases").$type<string[]>().notNull().default([]),
    quoteFragments: jsonb("quote_fragments").$type<string[]>().notNull().default([]),
    uniqueFacts: jsonb("unique_facts").$type<string[]>().notNull().default([]),
    numbers: jsonb("numbers").$type<string[]>().notNull().default([]),
    people: jsonb("people").$type<string[]>().notNull().default([]),
    organizationsMentioned: jsonb("organizations_mentioned").$type<string[]>().notNull().default([]),
    projects: jsonb("projects").$type<string[]>().notNull().default([]),
    events: jsonb("events").$type<string[]>().notNull().default([]),
    locations: jsonb("locations").$type<string[]>().notNull().default([]),
    dates: jsonb("dates").$type<string[]>().notNull().default([]),
    positiveTerms: jsonb("positive_terms").$type<string[]>().notNull().default([]),
    negativeTerms: jsonb("negative_terms").$type<string[]>().notNull().default([]),
    targetSources: jsonb("target_sources").$type<string[]>().notNull().default([]),
    textFingerprint: text("text_fingerprint"),
    semanticVectorId: text("semantic_vector_id"), // id no Upstash Vector
    monitoringStartsAt: timestamp("monitoring_starts_at").notNull().defaultNow(),
    monitoringEndsAt: timestamp("monitoring_ends_at"),
    priority: integer("priority").notNull().default(5),
    status: text("status").notNull().default("active"), // active | paused | done
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("release_profiles_org_status_idx").on(t.organizationId, t.status),
    index("release_profiles_client_idx").on(t.clientEntityId),
  ],
)

// Família de consultas gerada (camadas 1..5 do gerador)
export const releaseQueryFamilies = pgTable(
  "release_query_families",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    entityId: text("entity_id").references(() => tacoEntities.id, {
      onDelete: "cascade",
    }),
    releaseProfileId: text("release_profile_id").references(
      () => releaseSearchProfiles.id,
      { onDelete: "cascade" },
    ),
    layer: integer("layer").notNull(), // 1 identidade · 2 contexto · 3 release · 4 veículo · 5 recuperação
    familyName: text("family_name").notNull(),
    queries: jsonb("queries").$type<string[]>().notNull().default([]),
    enabled: boolean("enabled").notNull().default(true),
    dailyBudget: integer("daily_budget").notNull().default(4),
    lastRunAt: timestamp("last_run_at"),
    lastResultCount: integer("last_result_count"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("query_families_org_layer_idx").on(t.organizationId, t.layer),
    index("query_families_entity_idx").on(t.entityId),
  ],
)

// Quarentena: candidato de baixa confiança NUNCA é descartado por score isolado
// status: pending | reprocessed | linked | dismissed (dismissed só manual)
export const classificationQuarantine = pgTable(
  "classification_quarantine",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    articleId: integer("article_id"),
    url: text("url").notNull(),
    title: text("title"),
    payload: jsonb("payload").$type<Record<string, unknown>>().notNull().default({}),
    candidateEntityIds: jsonb("candidate_entity_ids").$type<string[]>().notNull().default([]),
    reasons: jsonb("reasons").$type<string[]>().notNull().default([]),
    confidence: real("confidence").notNull().default(0),
    status: text("status").notNull().default("pending"),
    attempts: integer("attempts").notNull().default(0),
    lastAttemptAt: timestamp("last_attempt_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("quarantine_org_url_idx").on(t.organizationId, t.url),
    index("quarantine_org_status_idx").on(t.organizationId, t.status),
  ],
)

// Heartbeat por fonte prioritária — detecta fonte silenciosa
export const sourceHeartbeats = pgTable(
  "source_heartbeats",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id").references(() => organizations.id, {
      onDelete: "cascade",
    }),
    sourceId: integer("source_id"), // sources.id quando aplicável
    sourceRef: text("source_ref").notNull(), // domínio/feed/host
    method: text("method").notNull().default("rss"), // api | rss | atom | sitemap | page | search
    lastQueryAt: timestamp("last_query_at"),
    lastResponseAt: timestamp("last_response_at"),
    lastNewsAt: timestamp("last_news_at"),
    recentCount: integer("recent_count").notNull().default(0),
    latencyMs: integer("latency_ms"),
    lastError: text("last_error"),
    structureChanged: boolean("structure_changed").notNull().default(false),
    silentSince: timestamp("silent_since"),
    alertActive: boolean("alert_active").notNull().default(false),
    meta: jsonb("meta").$type<Record<string, unknown>>().notNull().default({}),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("heartbeats_source_ref_idx").on(t.sourceRef),
    index("heartbeats_alert_idx").on(t.alertActive),
  ],
)

// Dataset dourado — amostras reais; sintéticas SEMPRE marcadas
// case_type: exact | alias | project | release | spokesperson | false_positive | ambiguous | duplicate
// expected: match | no_match | ambiguous
export const goldenDataset = pgTable(
  "golden_dataset",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    clientEntityId: text("client_entity_id").references(() => tacoEntities.id, {
      onDelete: "cascade",
    }),
    caseType: text("case_type").notNull(),
    url: text("url"),
    title: text("title").notNull(),
    contentSnippet: text("content_snippet"),
    expected: text("expected").notNull(),
    isSynthetic: boolean("is_synthetic").notNull().default(false),
    evidenceId: text("evidence_id"),
    notes: text("notes"),
    lastResult: text("last_result"), // pass | fail | pending
    lastRunAt: timestamp("last_run_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("golden_org_client_idx").on(t.organizationId, t.clientEntityId),
    index("golden_case_type_idx").on(t.caseType),
  ],
)

// Protocolo de notícia perdida — cada perda melhora o sistema
// root_cause: api | query | pagination | classification | dedup | source_silent | unknown
// status: open | corrected | test_created | closed
export const missedNewsReports = pgTable(
  "missed_news_reports",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    clientEntityId: text("client_entity_id").references(() => tacoEntities.id, {
      onDelete: "set null",
    }),
    releaseProfileId: text("release_profile_id"),
    url: text("url").notNull(),
    sourceDomain: text("source_domain"),
    publishedAt: timestamp("published_at"),
    shouldHaveBeenFoundBy: jsonb("should_have_been_found_by").$type<string[]>().notNull().default([]),
    rootCause: text("root_cause").notNull().default("unknown"),
    rootCauseDetail: text("root_cause_detail"),
    correction: text("correction"),
    regressionTestId: text("regression_test_id"), // golden_dataset.id criado
    status: text("status").notNull().default("open"),
    reportedBy: text("reported_by"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("missed_news_org_url_idx").on(t.organizationId, t.url),
    index("missed_news_status_idx").on(t.status),
  ],
)

// MÓDULO 3 — matches determinísticos artigo ↔ entidade (funil, zero tokens)
export const tacoArticleMatches = pgTable(
  "taco_article_matches",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    articleId: integer("article_id").notNull(),
    entityId: text("entity_id")
      .notNull()
      .references(() => tacoEntities.id, { onDelete: "cascade" }),
    matchType: text("match_type").notNull(), // direct | alias | context_gated
    matchedTerm: text("matched_term").notNull(),
    deterministicScore: integer("deterministic_score").notNull().default(0),
    valuationScore: integer("valuation_score").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("taco_article_matches_art_ent_idx").on(t.articleId, t.entityId),
    index("taco_article_matches_entity_idx").on(t.entityId),
    index("taco_article_matches_org_idx").on(t.organizationId),
  ],
)

// Log de execução de agentes (observabilidade — NUNCA registrar segredos)
export const agentExecutionLogs = pgTable(
  "agent_execution_logs",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id").references(() => organizations.id, {
      onDelete: "cascade",
    }),
    agentName: text("agent_name").notNull(),
    taskType: text("task_type").notNull(),
    inputSummary: text("input_summary"),
    evidenceUsed: jsonb("evidence_used").$type<string[]>().notNull().default([]),
    filesRead: jsonb("files_read").$type<string[]>().notNull().default([]),
    filesChanged: jsonb("files_changed").$type<string[]>().notNull().default([]),
    assumptions: jsonb("assumptions").$type<string[]>().notNull().default([]),
    unknowns: jsonb("unknowns").$type<string[]>().notNull().default([]),
    testsExecuted: jsonb("tests_executed").$type<string[]>().notNull().default([]),
    testResults: jsonb("test_results").$type<string[]>().notNull().default([]),
    errorsFound: jsonb("errors_found").$type<string[]>().notNull().default([]),
    correctionsApplied: jsonb("corrections_applied").$type<string[]>().notNull().default([]),
    handoffReason: text("handoff_reason"),
    nextAgent: text("next_agent"),
    confidenceScore: real("confidence_score").notNull().default(0.5),
    startedAt: timestamp("started_at").notNull().defaultNow(),
    completedAt: timestamp("completed_at"),
  },
  (t) => [index("agent_exec_logs_agent_idx").on(t.agentName, t.startedAt)],
)
