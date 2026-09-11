/**
 * Queries do TACO OS — camada de leitura das tabelas taco_*.
 *
 * Multi-tenant: TODA query filtra por organizationId. Nenhuma função aqui
 * aceita ser chamada sem org — isolamento por cliente é invariante, não opção.
 *
 * "Hoje", "Esta semana" e "Atrasadas" são predicados de INTERVALO sobre
 * dueDate, servidos pelo índice (organization_id, status, due_date).
 * Não existe coluna "Semana"/"Mês": seria uma segunda fonte de verdade
 * capaz de divergir da data. Para agrupamento por período existe a view
 * SQL taco_tasks_periodo (migração 0008).
 *
 * Fuso: todos os limites de dia usam America/Sao_Paulo via lib/timezone,
 * porque o runtime da Vercel roda em UTC e "hoje" precisa ser o hoje de
 * Florianópolis, não o de Washington.
 */
import { and, asc, count, desc, eq, gte, isNull, lt, lte, ne, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import { agencyClients, agencyProjects } from "@/lib/db/schema"
import {
  tacoTasks,
  tacoEditorial,
  tacoProduction,
  tacoReleases,
  tacoSitePages,
} from "@/lib/db/schema-taco-os"

/** Início do dia corrente no fuso de SC, como Date UTC para comparar no banco. */
function startOfTodaySC(): Date {
  const now = new Date()
  const sc = new Date(now.toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }))
  sc.setHours(0, 0, 0, 0)
  // Reconstrói o instante UTC equivalente à meia-noite de SC.
  const offsetMs = now.getTime() - new Date(now.toLocaleString("en-US", { timeZone: "UTC" })).getTime()
  return new Date(sc.getTime() - offsetMs)
}

function addDays(d: Date, n: number): Date {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}

const alive = isNull(tacoTasks.deletedAt)

// ── DASHBOARD / HOME ────────────────────────────────────────────────────
export type TacoOsIndicators = {
  hoje: number
  semana: number
  atrasadas: number
  concluidasPercent: number
  designAbertas: number
  audiovisualAbertas: number
  releasesAndamento: number
  editorialAguardandoAprovacao: number
  sitePendentes: number
  totalTarefas: number
  /** Janela e fuso declarados — métrica sem período não é informação. */
  janela: { de: string; ate: string; timezone: string; calculadoEm: string }
}

/**
 * Indicadores do Dashboard, calculados por SQL — nunca digitados à mão.
 * Reproduz os contadores da especificação TACO OS (Hoje, Esta Semana,
 * Atrasadas, Concluídas %, Design, Audiovisual, Releases, Eventos).
 */
export async function getIndicators(organizationId: string): Promise<TacoOsIndicators> {
  const hoje0 = startOfTodaySC()
  const amanha0 = addDays(hoje0, 1)
  const semana = addDays(hoje0, 7)

  const orgAlive = and(eq(tacoTasks.organizationId, organizationId), alive)

  const [
    rHoje,
    rSemana,
    rAtrasadas,
    rTotal,
    rConcluidas,
    rDesign,
    rAudiovisual,
    rReleases,
    rEditorial,
    rSite,
  ] = await Promise.all([
    db.select({ n: count() }).from(tacoTasks)
      .where(and(orgAlive, gte(tacoTasks.dueDate, hoje0), lt(tacoTasks.dueDate, amanha0), ne(tacoTasks.status, "done"))),
    db.select({ n: count() }).from(tacoTasks)
      .where(and(orgAlive, gte(tacoTasks.dueDate, hoje0), lt(tacoTasks.dueDate, semana), ne(tacoTasks.status, "done"))),
    db.select({ n: count() }).from(tacoTasks)
      .where(and(orgAlive, lt(tacoTasks.dueDate, hoje0), ne(tacoTasks.status, "done"))),
    db.select({ n: count() }).from(tacoTasks).where(orgAlive),
    db.select({ n: count() }).from(tacoTasks).where(and(orgAlive, eq(tacoTasks.status, "done"))),
    db.select({ n: count() }).from(tacoProduction)
      .where(and(eq(tacoProduction.organizationId, organizationId), isNull(tacoProduction.deletedAt),
                 eq(tacoProduction.kind, "design"), ne(tacoProduction.status, "entregue"))),
    db.select({ n: count() }).from(tacoProduction)
      .where(and(eq(tacoProduction.organizationId, organizationId), isNull(tacoProduction.deletedAt),
                 eq(tacoProduction.kind, "audiovisual"), ne(tacoProduction.status, "entregue"))),
    db.select({ n: count() }).from(tacoReleases)
      .where(and(eq(tacoReleases.organizationId, organizationId), isNull(tacoReleases.deletedAt),
                 sql`${tacoReleases.status} NOT IN ('publicado','arquivado')`)),
    db.select({ n: count() }).from(tacoEditorial)
      .where(and(eq(tacoEditorial.organizationId, organizationId), isNull(tacoEditorial.deletedAt),
                 eq(tacoEditorial.stage, "aprovacao"))),
    db.select({ n: count() }).from(tacoSitePages)
      .where(and(eq(tacoSitePages.organizationId, organizationId), isNull(tacoSitePages.deletedAt),
                 ne(tacoSitePages.status, "publicado"))),
  ])

  const total = rTotal[0]?.n ?? 0
  const done = rConcluidas[0]?.n ?? 0

  return {
    hoje: rHoje[0]?.n ?? 0,
    semana: rSemana[0]?.n ?? 0,
    atrasadas: rAtrasadas[0]?.n ?? 0,
    concluidasPercent: total > 0 ? Math.round((done / total) * 100) : 0,
    designAbertas: rDesign[0]?.n ?? 0,
    audiovisualAbertas: rAudiovisual[0]?.n ?? 0,
    releasesAndamento: rReleases[0]?.n ?? 0,
    editorialAguardandoAprovacao: rEditorial[0]?.n ?? 0,
    sitePendentes: rSite[0]?.n ?? 0,
    totalTarefas: total,
    janela: {
      de: hoje0.toISOString(),
      ate: semana.toISOString(),
      timezone: "America/Sao_Paulo",
      calculadoEm: new Date().toISOString(),
    },
  }
}

// ── TAREFAS ─────────────────────────────────────────────────────────────
export type TaskFilter = "hoje" | "semana" | "atrasadas" | "abertas" | "todas"

/** Lista tarefas com nome do cliente e do projeto resolvidos por join. */
export async function listTasks(
  organizationId: string,
  filter: TaskFilter = "abertas",
  limit = 200,
) {
  const hoje0 = startOfTodaySC()
  const cond = [eq(tacoTasks.organizationId, organizationId), alive]

  if (filter === "hoje") {
    cond.push(gte(tacoTasks.dueDate, hoje0), lt(tacoTasks.dueDate, addDays(hoje0, 1)), ne(tacoTasks.status, "done"))
  } else if (filter === "semana") {
    cond.push(gte(tacoTasks.dueDate, hoje0), lt(tacoTasks.dueDate, addDays(hoje0, 7)), ne(tacoTasks.status, "done"))
  } else if (filter === "atrasadas") {
    cond.push(lt(tacoTasks.dueDate, hoje0), ne(tacoTasks.status, "done"))
  } else if (filter === "abertas") {
    cond.push(ne(tacoTasks.status, "done"))
  }

  return db
    .select({
      id: tacoTasks.id,
      name: tacoTasks.name,
      area: tacoTasks.area,
      status: tacoTasks.status,
      priority: tacoTasks.priority,
      dueDate: tacoTasks.dueDate,
      assigneeName: tacoTasks.assigneeName,
      notes: tacoTasks.notes,
      clientName: agencyClients.name,
      projectName: agencyProjects.name,
    })
    .from(tacoTasks)
    .leftJoin(agencyClients, eq(tacoTasks.clientId, agencyClients.id))
    .leftJoin(agencyProjects, eq(tacoTasks.projectId, agencyProjects.id))
    .where(and(...cond))
    .orderBy(asc(tacoTasks.dueDate), desc(tacoTasks.priority))
    .limit(limit)
}

/** Contagem por área — alimenta o painel de Produção. */
export async function countTasksByArea(organizationId: string) {
  return db
    .select({ area: tacoTasks.area, n: count() })
    .from(tacoTasks)
    .where(and(eq(tacoTasks.organizationId, organizationId), alive, ne(tacoTasks.status, "done")))
    .groupBy(tacoTasks.area)
    .orderBy(desc(count()))
}

// ── PAUTA & REDES (kanban do Calendário Editorial) ──────────────────────
/** Uma tabela, duas visões: calendário em Planejamento, kanban aqui. */
export async function listEditorialByStage(organizationId: string) {
  const rows = await db
    .select({
      id: tacoEditorial.id,
      title: tacoEditorial.title,
      channel: tacoEditorial.channel,
      stage: tacoEditorial.stage,
      scheduledAt: tacoEditorial.scheduledAt,
      assigneeName: tacoEditorial.assigneeName,
      position: tacoEditorial.position,
      clientName: agencyClients.name,
    })
    .from(tacoEditorial)
    .leftJoin(agencyClients, eq(tacoEditorial.clientId, agencyClients.id))
    .where(and(eq(tacoEditorial.organizationId, organizationId), isNull(tacoEditorial.deletedAt)))
    .orderBy(asc(tacoEditorial.position), asc(tacoEditorial.scheduledAt))

  const stages = ["ideia", "escrita", "design", "audiovisual", "aprovacao", "agendamento", "publicado"] as const
  return stages.map((stage) => ({ stage, items: rows.filter((r) => r.stage === stage) }))
}

// ── IMPRENSA (releases) ─────────────────────────────────────────────────
export async function listReleases(organizationId: string, limit = 100) {
  return db
    .select({
      id: tacoReleases.id,
      title: tacoReleases.title,
      kind: tacoReleases.kind,
      status: tacoReleases.status,
      dispatchAt: tacoReleases.dispatchAt,
      dispatchedAt: tacoReleases.dispatchedAt,
      followupAt: tacoReleases.followupAt,
      authorName: tacoReleases.authorName,
      clientName: agencyClients.name,
    })
    .from(tacoReleases)
    .leftJoin(agencyClients, eq(tacoReleases.clientId, agencyClients.id))
    .where(and(eq(tacoReleases.organizationId, organizationId), isNull(tacoReleases.deletedAt)))
    .orderBy(asc(tacoReleases.dispatchAt), desc(tacoReleases.createdAt))
    .limit(limit)
}

// ── PRODUÇÃO (design + audiovisual, uma tabela com discriminador) ───────
export async function listProduction(
  organizationId: string,
  kind?: "design" | "audiovisual",
  limit = 200,
) {
  const cond = [eq(tacoProduction.organizationId, organizationId), isNull(tacoProduction.deletedAt)]
  if (kind) cond.push(eq(tacoProduction.kind, kind))

  return db
    .select({
      id: tacoProduction.id,
      kind: tacoProduction.kind,
      pieceName: tacoProduction.pieceName,
      pieceType: tacoProduction.pieceType,
      status: tacoProduction.status,
      dueDate: tacoProduction.dueDate,
      assigneeName: tacoProduction.assigneeName,
      durationSeconds: tacoProduction.durationSeconds,
      revisionCount: tacoProduction.revisionCount,
      clientName: agencyClients.name,
      projectName: agencyProjects.name,
    })
    .from(tacoProduction)
    .leftJoin(agencyClients, eq(tacoProduction.clientId, agencyClients.id))
    .leftJoin(agencyProjects, eq(tacoProduction.projectId, agencyProjects.id))
    .where(and(...cond))
    .orderBy(asc(tacoProduction.dueDate))
    .limit(limit)
}

// ── SITE ────────────────────────────────────────────────────────────────
export async function listSitePages(organizationId: string) {
  return db
    .select({
      id: tacoSitePages.id,
      pageName: tacoSitePages.pageName,
      path: tacoSitePages.path,
      status: tacoSitePages.status,
      reviewedAt: tacoSitePages.reviewedAt,
      publishedAt: tacoSitePages.publishedAt,
      publishedUrl: tacoSitePages.publishedUrl,
      assigneeName: tacoSitePages.assigneeName,
      clientName: agencyClients.name,
    })
    .from(tacoSitePages)
    .leftJoin(agencyClients, eq(tacoSitePages.clientId, agencyClients.id))
    .where(and(eq(tacoSitePages.organizationId, organizationId), isNull(tacoSitePages.deletedAt)))
    .orderBy(asc(tacoSitePages.position), asc(tacoSitePages.pageName))
}

/**
 * Detecta se a migração 0008 já foi aplicada.
 * Usado pelas telas para mostrar instrução em vez de erro 500 quando as
 * tabelas ainda não existem — falha visível, nunca silenciosa.
 */
export async function tacoOsReady(): Promise<boolean> {
  try {
    await db.select({ n: count() }).from(tacoTasks).limit(1)
    return true
  } catch {
    return false
  }
}
