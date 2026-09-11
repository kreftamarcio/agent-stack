/**
 * Schema TACO OS — Sistema Operacional da Agência.
 * Tabelas 100% ADITIVAS — nada aqui altera destrutivamente tabelas existentes.
 * Migração SQL correspondente: drizzle/0008_taco_os.sql (mirror legível)
 * Migração executável: lib/clipping-intel/migration-0008.ts
 * Aplicar via: POST /api/admin/taco-os?migrate=1 (autenticado)
 * Rollback: POST /api/admin/taco-os?rollback=1, ou bloco ROLLBACK no .sql
 *
 * Cobre a especificação TACO OS reaproveitando o que já existe:
 *   Banco 1 Projetos   → agency_projects (existente, + start_date/owner)
 *   Banco 2 Tarefas    → tacoTasks           ★ keystone
 *   Banco 3 Calendário → tacoEditorial       (também serve o kanban de Redes)
 *   Banco 4 Releases   → tacoReleases
 *   Banco 5 Design     → tacoProduction (kind='design')
 *   Banco 6 Audiovisual→ tacoProduction (kind='audiovisual')
 *   Banco 7 Contatos   → press_contacts (existente, + contact_category)
 *   Módulo Site        → tacoSitePages
 */
import {
  pgTable,
  text,
  timestamp,
  integer,
  jsonb,
  index,
} from "drizzle-orm/pg-core"
import {
  organizations,
  agencyClients,
  agencyProjects,
  user,
  campaigns,
  pressLists,
} from "./schema"

/** Responsável pode não ter conta no sistema (o app limita contas, a equipe não). */
const assignee = {
  assigneeUserId: text("assignee_user_id").references(() => user.id, {
    onDelete: "set null",
  }),
  assigneeName: text("assignee_name"),
}

const audit = {
  createdBy: text("created_by").references(() => user.id),
  updatedBy: text("updated_by").references(() => user.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  deletedAt: timestamp("deleted_at"),
}

// ── BANCO 2 — TAREFAS (keystone: alimenta Home, Dashboard e Produção) ───────
// area:     comunicacao | design | audiovisual | site | redes | imprensa | evento | producao | admin
// status:   backlog | doing | review | approval | done | blocked
// priority: low | medium | high | urgent
export const tacoTasks = pgTable(
  "taco_tasks",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    projectId: text("project_id").references(() => agencyProjects.id, {
      onDelete: "set null",
    }),
    clientId: text("client_id").references(() => agencyClients.id, {
      onDelete: "set null",
    }),
    area: text("area").notNull().default("comunicacao"),
    status: text("status").notNull().default("backlog"),
    priority: text("priority").notNull().default("medium"),
    ...assignee,
    dueDate: timestamp("due_date"),
    startedAt: timestamp("started_at"),
    completedAt: timestamp("completed_at"),
    // "Semana"/"Mês" da especificação NÃO são colunas — são intervalo sobre
    // dueDate. Para agrupamento use a view SQL taco_tasks_periodo.
    notes: text("notes"),
    checklist: jsonb("checklist").$type<{ text: string; done: boolean }[]>().notNull().default([]),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    position: integer("position").notNull().default(0),
    ...audit,
  },
  (t) => [
    index("taco_tasks_org_status_due_idx").on(t.organizationId, t.status, t.dueDate),
    index("taco_tasks_org_area_status_idx").on(t.organizationId, t.area, t.status),
    index("taco_tasks_project_idx").on(t.projectId),
    index("taco_tasks_client_idx").on(t.clientId),
    index("taco_tasks_assignee_idx").on(t.organizationId, t.assigneeUserId, t.status),
  ],
)

// ── BANCO 3 — CALENDÁRIO EDITORIAL ─────────────────────────────────────────
// Uma tabela, duas telas: Planejamento (calendário) e Redes Sociais (kanban).
// channel: instagram | facebook | youtube | tiktok | linkedin | site | blog | newsletter | whatsapp
// stage:   ideia | escrita | design | audiovisual | aprovacao | agendamento | publicado
export const tacoEditorial = pgTable(
  "taco_editorial",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    clientId: text("client_id").references(() => agencyClients.id, {
      onDelete: "set null",
    }),
    projectId: text("project_id").references(() => agencyProjects.id, {
      onDelete: "set null",
    }),
    title: text("title").notNull(),
    channel: text("channel").notNull().default("instagram"),
    format: text("format"),
    stage: text("stage").notNull().default("ideia"),
    copyText: text("copy_text"),
    hashtags: jsonb("hashtags").$type<string[]>().notNull().default([]),
    assetUrls: jsonb("asset_urls").$type<string[]>().notNull().default([]),
    driveFileId: text("drive_file_id"),
    scheduledAt: timestamp("scheduled_at"),
    publishedAt: timestamp("published_at"),
    publishedUrl: text("published_url"),
    ...assignee,
    approvedBy: text("approved_by").references(() => user.id, { onDelete: "set null" }),
    approvedAt: timestamp("approved_at"),
    position: integer("position").notNull().default(0),
    notes: text("notes"),
    ...audit,
  },
  (t) => [
    index("taco_editorial_org_sched_idx").on(t.organizationId, t.scheduledAt),
    index("taco_editorial_org_stage_pos_idx").on(t.organizationId, t.stage, t.position),
    index("taco_editorial_client_idx").on(t.clientId),
    index("taco_editorial_channel_idx").on(t.organizationId, t.channel),
  ],
)

// ── BANCOS 5 e 6 — PRODUÇÃO (Design + Audiovisual unificados) ──────────────
// DESVIO DELIBERADO: a especificação separa Design (5) e Audiovisual (6), mas
// os dois têm forma idêntica. Unificados via `kind`, expostos como duas visões
// — fiel ao princípio "evita duplicação, mesmo dado em formatos diferentes".
// kind:   design | audiovisual
// status: briefing | producao | revisao | aprovacao | entregue
export const tacoProduction = pgTable(
  "taco_production",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    kind: text("kind").notNull().default("design"),
    clientId: text("client_id").references(() => agencyClients.id, {
      onDelete: "set null",
    }),
    projectId: text("project_id").references(() => agencyProjects.id, {
      onDelete: "set null",
    }),
    taskId: text("task_id").references(() => tacoTasks.id, { onDelete: "set null" }),
    pieceName: text("piece_name").notNull(),
    pieceType: text("piece_type"),
    spec: text("spec"),
    status: text("status").notNull().default("briefing"),
    ...assignee,
    dueDate: timestamp("due_date"),
    deliveredAt: timestamp("delivered_at"),
    durationSeconds: integer("duration_seconds"),
    assetUrls: jsonb("asset_urls").$type<string[]>().notNull().default([]),
    driveFileId: text("drive_file_id"),
    revisionCount: integer("revision_count").notNull().default(0),
    notes: text("notes"),
    position: integer("position").notNull().default(0),
    ...audit,
  },
  (t) => [
    index("taco_production_org_kind_status_idx").on(t.organizationId, t.kind, t.status),
    index("taco_production_org_due_idx").on(t.organizationId, t.dueDate),
    index("taco_production_project_idx").on(t.projectId),
    index("taco_production_task_idx").on(t.taskId),
  ],
)

// ── BANCO 4 — RELEASES / IMPRENSA ──────────────────────────────────────────
// kind:   release | aviso_de_pauta | entrevista | nota | artigo
// status: ideia | escrevendo | revisao | aprovacao | aprovado | disparado | publicado | arquivado
export const tacoReleases = pgTable(
  "taco_releases",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    clientId: text("client_id").references(() => agencyClients.id, {
      onDelete: "set null",
    }),
    projectId: text("project_id").references(() => agencyProjects.id, {
      onDelete: "set null",
    }),
    kind: text("kind").notNull().default("release"),
    title: text("title").notNull(),
    slug: text("slug"),
    status: text("status").notNull().default("ideia"),
    leadParagraph: text("lead_paragraph"),
    bodyText: text("body_text"),
    keyMessages: jsonb("key_messages").$type<string[]>().notNull().default([]),
    spokespersons: jsonb("spokespersons").$type<{ name: string; role?: string }[]>().notNull().default([]),
    embargoUntil: timestamp("embargo_until"),
    dispatchAt: timestamp("dispatch_at"),
    dispatchedAt: timestamp("dispatched_at"),
    followupAt: timestamp("followup_at"),
    followupDoneAt: timestamp("followup_done_at"),
    campaignId: text("campaign_id").references(() => campaigns.id, {
      onDelete: "set null",
    }),
    pressListId: text("press_list_id").references(() => pressLists.id, {
      onDelete: "set null",
    }),
    driveFileId: text("drive_file_id"),
    authorUserId: text("author_user_id").references(() => user.id, {
      onDelete: "set null",
    }),
    authorName: text("author_name"),
    approvedBy: text("approved_by").references(() => user.id, { onDelete: "set null" }),
    approvedAt: timestamp("approved_at"),
    notes: text("notes"),
    ...audit,
  },
  (t) => [
    index("taco_releases_org_status_idx").on(t.organizationId, t.status),
    index("taco_releases_org_dispatch_idx").on(t.organizationId, t.dispatchAt),
    index("taco_releases_org_followup_idx").on(t.organizationId, t.followupAt),
    index("taco_releases_client_idx").on(t.clientId),
    index("taco_releases_kind_idx").on(t.organizationId, t.kind),
  ],
)

// ── MÓDULO SITE — Página | Texto | Revisão | Publicado ─────────────────────
// status: rascunho | texto | revisao | aprovado | publicado
export const tacoSitePages = pgTable(
  "taco_site_pages",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    clientId: text("client_id").references(() => agencyClients.id, {
      onDelete: "set null",
    }),
    projectId: text("project_id").references(() => agencyProjects.id, {
      onDelete: "set null",
    }),
    pageName: text("page_name").notNull(),
    path: text("path"),
    status: text("status").notNull().default("rascunho"),
    bodyText: text("body_text"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    reviewedBy: text("reviewed_by").references(() => user.id, { onDelete: "set null" }),
    reviewedAt: timestamp("reviewed_at"),
    publishedAt: timestamp("published_at"),
    publishedUrl: text("published_url"),
    ...assignee,
    position: integer("position").notNull().default(0),
    notes: text("notes"),
    ...audit,
  },
  (t) => [
    index("taco_site_pages_org_status_idx").on(t.organizationId, t.status, t.position),
    index("taco_site_pages_project_idx").on(t.projectId),
  ],
)

// ── Vocabulários canônicos (evita string mágica espalhada pelo código) ──────
export const TASK_AREAS = [
  "comunicacao",
  "design",
  "audiovisual",
  "site",
  "redes",
  "imprensa",
  "evento",
  "producao",
  "admin",
] as const

export const TASK_STATUSES = [
  "backlog",
  "doing",
  "review",
  "approval",
  "done",
  "blocked",
] as const

export const PRIORITIES = ["low", "medium", "high", "urgent"] as const

/** Pipeline de Redes Sociais, na ordem exata da especificação TACO OS. */
export const EDITORIAL_STAGES = [
  "ideia",
  "escrita",
  "design",
  "audiovisual",
  "aprovacao",
  "agendamento",
  "publicado",
] as const

export const RELEASE_KINDS = [
  "release",
  "aviso_de_pauta",
  "entrevista",
  "nota",
  "artigo",
] as const

export const RELEASE_STATUSES = [
  "ideia",
  "escrevendo",
  "revisao",
  "aprovacao",
  "aprovado",
  "disparado",
  "publicado",
  "arquivado",
] as const

export const PRODUCTION_STATUSES = [
  "briefing",
  "producao",
  "revisao",
  "aprovacao",
  "entregue",
] as const

export const SITE_PAGE_STATUSES = [
  "rascunho",
  "texto",
  "revisao",
  "aprovado",
  "publicado",
] as const

/** As 7 categorias de contato da especificação (coluna press_contacts.contact_category). */
export const CONTACT_CATEGORIES = [
  "jornalista",
  "influenciador",
  "patrocinador",
  "parceiro",
  "fornecedor",
  "artista",
  "producao",
] as const

/** Separação owned/earned — impede inflar clipping e valoração. */
export const MEDIA_OWNERSHIP = ["earned", "owned", "shared", "paid"] as const

export type TaskArea = (typeof TASK_AREAS)[number]
export type TaskStatus = (typeof TASK_STATUSES)[number]
export type Priority = (typeof PRIORITIES)[number]
export type EditorialStage = (typeof EDITORIAL_STAGES)[number]
export type ReleaseKind = (typeof RELEASE_KINDS)[number]
export type ReleaseStatus = (typeof RELEASE_STATUSES)[number]
export type ProductionStatus = (typeof PRODUCTION_STATUSES)[number]
export type SitePageStatus = (typeof SITE_PAGE_STATUSES)[number]
export type ContactCategory = (typeof CONTACT_CATEGORIES)[number]
export type MediaOwnership = (typeof MEDIA_OWNERSHIP)[number]
