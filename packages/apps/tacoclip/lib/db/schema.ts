import {
  pgTable,
  text,
  timestamp,
  boolean,
  serial,
  integer,
  real,
  jsonb,
  date,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core"
import type { OrgSettings } from "@/types/agency"

// ── Better Auth tables (column names must stay camelCase) ──────────────────

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expiresAt").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
})

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
  refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
})

// ── TACOCLIP app tables ─────────────────────────────────────────────────────

// type: rss | google_news_site | google_news_query | gdelt | youtube | bluesky | unsupported
// region: estadual | grande-fpolis | norte | vale | sul | oeste | serra
// status: active | error | discovered | unsupported | ignored
export const sources = pgTable("sources", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  region: text("region").notNull(),
  domain: text("domain"),
  feedUrl: text("feed_url"),
  query: text("query"),
  isColumnist: boolean("is_columnist").notNull().default(false),
  status: text("status").notNull().default("active"),
  statusReason: text("status_reason"),
  lastFetchedAt: timestamp("last_fetched_at"),
  lastError: text("last_error"),
  articleCount: integer("article_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
})

// analysis_status: pending_analysis | analyzed | failed
// search_vector is a generated tsvector column managed in SQL (not mapped here).
export const articles = pgTable("articles", {
  id: serial("id").primaryKey(),
  sourceId: integer("source_id").notNull(),
  title: text("title").notNull(),
  url: text("url").notNull(),
  snippet: text("snippet"),
  publishedAt: timestamp("published_at"),
  domain: text("domain").notNull(),
  dedupHash: text("dedup_hash").notNull().unique(),
  analysisStatus: text("analysis_status").notNull().default("pending_analysis"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
})

export const articleAnalysis = pgTable("article_analysis", {
  id: serial("id").primaryKey(),
  articleId: integer("article_id").notNull().unique(),
  sentiment: text("sentiment").notNull(), // positivo | neutro | negativo
  sentimentScore: real("sentiment_score").notNull(), // -1..1
  summary: text("summary").notNull(),
  category: text("category").notNull(),
  people: jsonb("people").notNull().default([]),
  organizations: jsonb("organizations").notNull().default([]),
  cities: jsonb("cities").notNull().default([]),
  crossCitations: jsonb("cross_citations").notNull().default([]),
  relevance: integer("relevance").notNull().default(0), // 0..10
  createdAt: timestamp("created_at").notNull().defaultNow(),
})

export const savedSearches = pgTable("saved_searches", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  name: text("name").notNull(),
  params: jsonb("params").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
})

export const apiCalls = pgTable("api_calls", {
  id: serial("id").primaryKey(),
  sourceId: integer("source_id"),
  api: text("api").notNull(),
  day: date("day").notNull().defaultNow(),
  calls: integer("calls").notNull().default(0),
})

export const ingestLogs = pgTable("ingest_logs", {
  id: serial("id").primaryKey(),
  sourceId: integer("source_id"),
  sourceName: text("source_name"),
  status: text("status").notNull(), // ok | error | skipped
  message: text("message"),
  articlesFound: integer("articles_found").notNull().default(0),
  articlesNew: integer("articles_new").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
})

// ── Épico A: multi-tenant + CRM da agência (não destrutivo) ─────────────────
// Clipping (sources/articles) permanece compartilhado; clients/projects são
// isolados por organizationId. Google Drive guarda só driveFolderId.

export const organizations = pgTable("organizations", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  settings: jsonb("settings").$type<OrgSettings>().notNull().default({}),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})

export const memberships = pgTable(
  "memberships",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    role: text("role").notNull().default("member"), // owner | admin | member | viewer
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("memberships_org_user_idx").on(t.organizationId, t.userId),
    index("memberships_user_idx").on(t.userId),
  ],
)

export const agencyClients = pgTable(
  "agency_clients",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    email: text("email"),
    phone: text("phone"),
    company: text("company"),
    website: text("website"),
    notes: text("notes"),
    status: text("status").notNull().default("active"), // active | paused | churned | lead
    driveFolderId: text("drive_folder_id"),
    createdBy: text("created_by").references(() => user.id),
    updatedBy: text("updated_by").references(() => user.id),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    deletedAt: timestamp("deleted_at"),
  },
  (t) => [
    uniqueIndex("agency_clients_org_slug_idx").on(t.organizationId, t.slug),
    index("agency_clients_org_status_idx").on(t.organizationId, t.status),
  ],
)

export const stages = pgTable(
  "stages",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    color: text("color").notNull().default("#FF9900"),
    position: integer("position").notNull().default(0),
    isDone: boolean("is_done").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("stages_org_pos_idx").on(t.organizationId, t.position)],
)

export const agencyProjects = pgTable(
  "agency_projects",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    clientId: text("client_id")
      .notNull()
      .references(() => agencyClients.id, { onDelete: "cascade" }),
    stageId: text("stage_id")
      .notNull()
      .references(() => stages.id),
    name: text("name").notNull(),
    description: text("description"),
    priority: text("priority").notNull().default("medium"), // low | medium | high | urgent
    position: integer("position").notNull().default(0),
    dueDate: timestamp("due_date"),
    driveFolderId: text("drive_folder_id"),
    createdBy: text("created_by").references(() => user.id),
    updatedBy: text("updated_by").references(() => user.id),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    deletedAt: timestamp("deleted_at"),
  },
  (t) => [
    index("agency_projects_org_stage_idx").on(t.organizationId, t.stageId, t.position),
    index("agency_projects_client_idx").on(t.clientId),
  ],
)

export const activityLog = pgTable(
  "activity_log",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    actorUserId: text("actor_user_id").references(() => user.id),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id").notNull(),
    action: text("action").notNull(),
    summary: text("summary").notNull(),
    meta: jsonb("meta").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("activity_org_created_idx").on(t.organizationId, t.createdAt),
    index("activity_entity_idx").on(t.entityType, t.entityId),
  ],
)

// Fase B (Drive): tokens por org — schema pronto, uso futuro
export const googleAccounts = pgTable(
  "google_accounts",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    email: text("email"),
    encryptedRefreshToken: text("encrypted_refresh_token"),
    accessToken: text("access_token"),
    expiresAt: timestamp("expires_at"),
    scopes: text("scopes"),
    rootFolderId: text("root_folder_id"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("google_accounts_org_idx").on(t.organizationId)],
)

// ── Leads pipeline (A+B+C+D) ─────────────────────────────────────────────────
export const agencyLeads = pgTable(
  "agency_leads",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    title: text("title"),
    company: text("company").notNull(),
    industry: text("industry"),
    email: text("email"),
    phone: text("phone"),
    linkedinUrl: text("linkedin_url"),
    website: text("website"),
    companySize: text("company_size"),
    status: text("status").notNull().default("raw"), // raw | discarded | verified | enriched | qualified
    verificationScore: integer("verification_score"),
    semanticScore: integer("semantic_score"),
    finalScore: integer("final_score"),
    reasons: jsonb("reasons").$type<string[]>().notNull().default([]),
    enriched: boolean("enriched").notNull().default(false),
    source: text("source"),
    meta: jsonb("meta").$type<Record<string, unknown>>().notNull().default({}),
    createdBy: text("created_by").references(() => user.id),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("agency_leads_org_status_idx").on(t.organizationId, t.status),
    index("agency_leads_org_score_idx").on(t.organizationId, t.finalScore),
  ],
)

// ── Drive files index (Épico B — sync/extract) ───────────────────────────────
export const driveFiles = pgTable(
  "drive_files",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    driveFileId: text("drive_file_id").notNull(),
    name: text("name").notNull(),
    mimeType: text("mime_type"),
    parentId: text("parent_id"),
    path: text("path"),
    webViewLink: text("web_view_link"),
    clientId: text("client_id").references(() => agencyClients.id, {
      onDelete: "set null",
    }),
    projectId: text("project_id").references(() => agencyProjects.id, {
      onDelete: "set null",
    }),
    extractedText: text("extracted_text"),
    sizeBytes: integer("size_bytes"),
    modifiedAt: timestamp("modified_at"),
    syncedAt: timestamp("synced_at").notNull().defaultNow(),
    meta: jsonb("meta").$type<Record<string, unknown>>().notNull().default({}),
  },
  (t) => [
    uniqueIndex("drive_files_org_file_idx").on(t.organizationId, t.driveFileId),
    index("drive_files_org_client_idx").on(t.organizationId, t.clientId),
    index("drive_files_org_mime_idx").on(t.organizationId, t.mimeType),
  ],
)


// ── Comunicação 360: CRM de imprensa, campanhas e clipping ─────────────────
export const pressContacts = pgTable(
  "press_contacts",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    // NULL = base global compartilhada; preenchido = contato privado da org.
    organizationId: text("organization_id").references(() => organizations.id, {
      onDelete: "cascade",
    }),
    name: text("name").notNull(),
    email: text("email"),
    mediaOutlet: text("media_outlet").notNull(),
    jobTitle: text("job_title"),
    mediumType: text("medium_type").notNull().default("web"), // web | tv | radio | print | social
    location: text("location"),
    isPrivate: boolean("is_private").notNull().default(true),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    notes: text("notes"),
    createdBy: text("created_by").references(() => user.id),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("press_contacts_org_outlet_idx").on(t.organizationId, t.mediaOutlet),
    index("press_contacts_org_medium_idx").on(t.organizationId, t.mediumType),
    index("press_contacts_email_idx").on(t.email),
  ],
)

export const pressLists = pgTable(
  "press_lists",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description"),
    createdBy: text("created_by").references(() => user.id),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("press_lists_org_idx").on(t.organizationId)],
)

export const pressListContacts = pgTable(
  "press_list_contacts",
  {
    listId: text("list_id")
      .notNull()
      .references(() => pressLists.id, { onDelete: "cascade" }),
    contactId: text("contact_id")
      .notNull()
      .references(() => pressContacts.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("press_list_contacts_unique_idx").on(t.listId, t.contactId),
    index("press_list_contacts_contact_idx").on(t.contactId),
  ],
)

export const campaigns = pgTable(
  "campaigns",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    subject: text("subject").notNull(),
    htmlBody: text("html_body").notNull(),
    status: text("status").notNull().default("draft"), // draft | scheduled | sending | completed | failed
    scheduledAt: timestamp("scheduled_at"),
    sentAt: timestamp("sent_at"),
    createdBy: text("created_by").references(() => user.id),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("campaigns_org_status_idx").on(t.organizationId, t.status),
    index("campaigns_org_created_idx").on(t.organizationId, t.createdAt),
  ],
)

export const dispatchLogs = pgTable(
  "dispatch_logs",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    campaignId: text("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    contactId: text("contact_id").references(() => pressContacts.id, {
      onDelete: "set null",
    }),
    recipientEmail: text("recipient_email").notNull(),
    status: text("status").notNull().default("queued"), // queued | sent | delivered | opened | clicked | bounced | failed
    deliveredAt: timestamp("delivered_at"),
    openedAt: timestamp("opened_at"),
    clickedAt: timestamp("clicked_at"),
    bouncedAt: timestamp("bounced_at"),
    error: text("error"),
    meta: jsonb("meta").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("dispatch_logs_org_campaign_idx").on(t.organizationId, t.campaignId),
    index("dispatch_logs_status_idx").on(t.status),
  ],
)

export const clippingMonitors = pgTable(
  "clipping_monitors",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    booleanQuery: text("boolean_query").notNull(),
    notifyEmail: boolean("notify_email").notNull().default(true),
    notifyWhatsapp: boolean("notify_whatsapp").notNull().default(false),
    whatsappNumber: text("whatsapp_number"),
    status: text("status").notNull().default("active"), // active | paused | archived
    createdBy: text("created_by").references(() => user.id),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("clipping_monitors_org_status_idx").on(t.organizationId, t.status),
  ],
)

export const clippingItems = pgTable(
  "clipping_items",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    monitorId: text("monitor_id")
      .notNull()
      .references(() => clippingMonitors.id, { onDelete: "cascade" }),
    articleId: integer("article_id").references(() => articles.id, {
      onDelete: "set null",
    }),
    title: text("title").notNull(),
    content: text("content"),
    url: text("url").notNull(),
    mediaOutlet: text("media_outlet").notNull(),
    mediumType: text("medium_type").notNull().default("web"),
    sentiment: text("sentiment").notNull().default("neutral"), // positive | neutral | negative
    sentimentScore: real("sentiment_score").notNull().default(0),
    aveValueBrl: real("ave_value_brl").notNull().default(0),
    editorialQuality: integer("editorial_quality").notNull().default(0),
    qualityReasons: jsonb("quality_reasons").$type<string[]>().notNull().default([]),
    publishedAt: timestamp("published_at").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("clipping_items_org_monitor_url_idx").on(t.organizationId, t.monitorId, t.url),
    index("clipping_items_org_published_idx").on(t.organizationId, t.publishedAt),
    index("clipping_items_org_sentiment_idx").on(t.organizationId, t.sentiment),
  ],
)

export const communicationReports = pgTable(
  "communication_reports",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    pdfUrl: text("pdf_url"),
    driveFileId: text("drive_file_id"),
    startDate: timestamp("start_date").notNull(),
    endDate: timestamp("end_date").notNull(),
    metrics: jsonb("metrics").$type<Record<string, unknown>>().notNull().default({}),
    createdBy: text("created_by").references(() => user.id),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("communication_reports_org_period_idx").on(t.organizationId, t.startDate, t.endDate)],
)

// ── Inteligência de Carteira (Módulo Mestre v2) — tabelas aditivas ──────────
export * from "./schema-intel"

// ── Agentes de inteligência (+43%) ───────────────────────────────────────────
export const agentRuns = pgTable(
  "agent_runs",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    actorUserId: text("actor_user_id").references(() => user.id),
    cycleType: text("cycle_type").notNull().default("intelligence"),
    ok: boolean("ok").notNull().default(true),
    summary: text("summary").notNull(),
    stats: jsonb("stats").$type<Record<string, unknown>>().notNull().default({}),
    phases: jsonb("phases").$type<Record<string, unknown>[]>().notNull().default([]),
    durationMs: integer("duration_ms").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("agent_runs_org_created_idx").on(t.organizationId, t.createdAt),
  ],
)
