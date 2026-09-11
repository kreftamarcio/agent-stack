"use server"

import { revalidatePath } from "next/cache"
import { and, desc, eq, gte, lte, or, sql } from "drizzle-orm"
import { z } from "zod"
import { db } from "@/lib/db"
import {
  articles,
  campaigns,
  clippingItems,
  clippingMonitors,
  communicationReports,
  dispatchLogs,
  pressContacts,
  pressListContacts,
  pressLists,
} from "@/lib/db/schema"
import { requireOrg, requireWrite } from "@/lib/org/session"
import { matchesBooleanQuery, parseBooleanQuery } from "@/lib/communication/boolean-query"
import { analyzeClippingArticle } from "@/lib/communication/analysis"
import { getApiHealth, getApiHealthSummary } from "@/lib/communication/api-health"
import { ensureCommunicationSchema } from "@/lib/communication/schema-ensure"

export type CommunicationDashboardData = {
  stats: {
    monitors: number
    clippings: number
    totalAveBrl: number
    positivePct: number
    crisisAlerts: number
    contacts: number
    campaigns: number
    reports: number
    pressLists: number
    dispatchesTracked: number
    apiConfigured: number
    apiTotal: number
    criticalApisConfigured: number
    criticalApisTotal: number
    readyForClipping: boolean
    readyForConversions: boolean
    scaleReady: boolean
  }
  apiHealth: ReturnType<typeof getApiHealth>
  recentClippings: Array<{
    id: string
    title: string
    mediaOutlet: string
    mediumType: string
    sentiment: string
    aveValueBrl: number
    publishedAt: string
    url: string
    editorialQuality: number
  }>
  monitors: Array<{
    id: string
    name: string
    booleanQuery: string
    status: string
    queryPreview: string
  }>
}

export async function getCommunicationDashboard(): Promise<CommunicationDashboardData> {
  await ensureCommunicationSchema()
  const ctx = await requireOrg()

  const [monitorRow] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(clippingMonitors)
    .where(eq(clippingMonitors.organizationId, ctx.organizationId))
  const [clipRow] = await db
    .select({
      n: sql<number>`count(*)::int`,
      ave: sql<number>`coalesce(sum(${clippingItems.aveValueBrl}), 0)::float`,
      positive: sql<number>`sum(case when ${clippingItems.sentiment} = 'positive' then 1 else 0 end)::int`,
      crisis: sql<number>`sum(case when ${clippingItems.sentiment} = 'negative' and ${clippingItems.editorialQuality} >= 70 then 1 else 0 end)::int`,
    })
    .from(clippingItems)
    .where(eq(clippingItems.organizationId, ctx.organizationId))
  const [contactRow] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(pressContacts)
    .where(eq(pressContacts.organizationId, ctx.organizationId))
  const [campaignRow] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(campaigns)
    .where(eq(campaigns.organizationId, ctx.organizationId))
  const [reportRow] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(communicationReports)
    .where(eq(communicationReports.organizationId, ctx.organizationId))
  const [listRow] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(pressLists)
    .where(eq(pressLists.organizationId, ctx.organizationId))
  const [dispatchRow] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(dispatchLogs)
    .where(eq(dispatchLogs.organizationId, ctx.organizationId))

  const recentRows = await db
    .select({
      id: clippingItems.id,
      title: clippingItems.title,
      mediaOutlet: clippingItems.mediaOutlet,
      mediumType: clippingItems.mediumType,
      sentiment: clippingItems.sentiment,
      aveValueBrl: clippingItems.aveValueBrl,
      publishedAt: clippingItems.publishedAt,
      url: clippingItems.url,
      editorialQuality: clippingItems.editorialQuality,
    })
    .from(clippingItems)
    .where(eq(clippingItems.organizationId, ctx.organizationId))
    .orderBy(desc(clippingItems.publishedAt))
    .limit(20)

  const monitorRows = await db
    .select({
      id: clippingMonitors.id,
      name: clippingMonitors.name,
      booleanQuery: clippingMonitors.booleanQuery,
      status: clippingMonitors.status,
    })
    .from(clippingMonitors)
    .where(eq(clippingMonitors.organizationId, ctx.organizationId))
    .orderBy(desc(clippingMonitors.createdAt))
    .limit(10)

  const clippings = Number(clipRow?.n ?? 0)
  const positive = Number(clipRow?.positive ?? 0)
  const apiHealth = getApiHealth()
  const apiSummary = getApiHealthSummary(apiHealth)

  return {
    stats: {
      monitors: Number(monitorRow?.n ?? 0),
      clippings,
      totalAveBrl: Math.round(Number(clipRow?.ave ?? 0)),
      positivePct: clippings > 0 ? Math.round((positive / clippings) * 1000) / 10 : 0,
      crisisAlerts: Number(clipRow?.crisis ?? 0),
      contacts: Number(contactRow?.n ?? 0),
      campaigns: Number(campaignRow?.n ?? 0),
      reports: Number(reportRow?.n ?? 0),
      pressLists: Number(listRow?.n ?? 0),
      dispatchesTracked: Number(dispatchRow?.n ?? 0),
      apiConfigured: apiSummary.configured,
      apiTotal: apiSummary.total,
      criticalApisConfigured: apiSummary.configuredCritical,
      criticalApisTotal: apiSummary.critical,
      readyForClipping: apiSummary.readyForClipping,
      readyForConversions: apiSummary.readyForConversions,
      scaleReady: apiSummary.scaleReady,
    },
    apiHealth,
    recentClippings: recentRows.map((r) => ({
      ...r,
      aveValueBrl: Math.round(Number(r.aveValueBrl ?? 0)),
      publishedAt: r.publishedAt.toISOString(),
    })),
    monitors: monitorRows.map((m) => ({
      ...m,
      queryPreview: parseBooleanQuery(m.booleanQuery).websearchQuery,
    })),
  }
}

const MonitorSchema = z.object({
  name: z.string().min(2).max(120),
  booleanQuery: z.string().min(2).max(500),
  notifyEmail: z.boolean().default(true),
  notifyWhatsapp: z.boolean().default(false),
  whatsappNumber: z.string().max(40).optional(),
})

export async function createClippingMonitor(input: z.infer<typeof MonitorSchema>) {
  await ensureCommunicationSchema()
  const ctx = await requireWrite()
  const parsed = MonitorSchema.parse(input)
  const [row] = await db
    .insert(clippingMonitors)
    .values({
      organizationId: ctx.organizationId,
      name: parsed.name,
      booleanQuery: parsed.booleanQuery,
      notifyEmail: parsed.notifyEmail,
      notifyWhatsapp: parsed.notifyWhatsapp,
      whatsappNumber: parsed.whatsappNumber || null,
      createdBy: ctx.userId,
    })
    .returning({ id: clippingMonitors.id })
  return row
}

export async function getCommunicationSetupState() {
  await ensureCommunicationSchema()
  const ctx = await requireOrg()
  const [listRow] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(pressLists)
    .where(eq(pressLists.organizationId, ctx.organizationId))
  const [dispatchRow] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(dispatchLogs)
    .where(eq(dispatchLogs.organizationId, ctx.organizationId))
  return {
    hasPressLists: Number(listRow?.n ?? 0) > 0,
    dispatchesTracked: Number(dispatchRow?.n ?? 0),
  }
}

const ContactSchema = z.object({
  name: z.string().min(2).max(160),
  email: z.string().email().optional().or(z.literal("")),
  mediaOutlet: z.string().min(2).max(160),
  jobTitle: z.string().max(120).optional(),
  mediumType: z.enum(["web", "tv", "radio", "print", "social"]).default("web"),
  location: z.string().max(120).optional(),
  tags: z.array(z.string().min(1).max(40)).max(12).default([]),
})

export async function createPressContact(input: z.infer<typeof ContactSchema>) {
  await ensureCommunicationSchema()
  const ctx = await requireWrite()
  const parsed = ContactSchema.parse(input)
  const [row] = await db
    .insert(pressContacts)
    .values({
      organizationId: ctx.organizationId,
      name: parsed.name,
      email: parsed.email || null,
      mediaOutlet: parsed.mediaOutlet,
      jobTitle: parsed.jobTitle || null,
      mediumType: parsed.mediumType,
      location: parsed.location || null,
      tags: parsed.tags,
      createdBy: ctx.userId,
    })
    .returning({ id: pressContacts.id })
  return row
}

export async function getPressContacts() {
  await ensureCommunicationSchema()
  const ctx = await requireOrg()
  return db
    .select({
      id: pressContacts.id,
      name: pressContacts.name,
      email: pressContacts.email,
      mediaOutlet: pressContacts.mediaOutlet,
      jobTitle: pressContacts.jobTitle,
      mediumType: pressContacts.mediumType,
      location: pressContacts.location,
      tags: pressContacts.tags,
    })
    .from(pressContacts)
    .where(
      or(
        eq(pressContacts.organizationId, ctx.organizationId),
        sql`${pressContacts.organizationId} is null`,
      ),
    )
    .orderBy(pressContacts.name)
    .limit(200)
}

const PressListSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().max(240).optional(),
  contactIds: z.array(z.string()).max(500).default([]),
})

export async function createPressList(input: z.infer<typeof PressListSchema>) {
  await ensureCommunicationSchema()
  const ctx = await requireWrite()
  const parsed = PressListSchema.parse(input)
  const [list] = await db
    .insert(pressLists)
    .values({
      organizationId: ctx.organizationId,
      name: parsed.name,
      description: parsed.description || null,
      createdBy: ctx.userId,
    })
    .returning({ id: pressLists.id })

  if (parsed.contactIds.length > 0) {
    await db.insert(pressListContacts).values(
      parsed.contactIds.map((contactId) => ({ listId: list.id, contactId })),
    ).onConflictDoNothing()
  }
  return list
}

const CampaignSchema = z.object({
  title: z.string().min(2).max(160),
  subject: z.string().min(2).max(180),
  htmlBody: z.string().min(10).max(50000),
  scheduledAt: z.string().optional(),
})

export async function createCampaignDraft(input: z.infer<typeof CampaignSchema>) {
  await ensureCommunicationSchema()
  const ctx = await requireWrite()
  const parsed = CampaignSchema.parse(input)
  const [row] = await db
    .insert(campaigns)
    .values({
      organizationId: ctx.organizationId,
      title: parsed.title,
      subject: parsed.subject,
      htmlBody: parsed.htmlBody,
      status: parsed.scheduledAt ? "scheduled" : "draft",
      scheduledAt: parsed.scheduledAt ? new Date(parsed.scheduledAt) : null,
      createdBy: ctx.userId,
    })
    .returning({ id: campaigns.id })
  return row
}

export async function getCampaigns() {
  await ensureCommunicationSchema()
  const ctx = await requireOrg()
  return db
    .select({
      id: campaigns.id,
      title: campaigns.title,
      subject: campaigns.subject,
      status: campaigns.status,
      scheduledAt: campaigns.scheduledAt,
      sentAt: campaigns.sentAt,
      createdAt: campaigns.createdAt,
    })
    .from(campaigns)
    .where(eq(campaigns.organizationId, ctx.organizationId))
    .orderBy(desc(campaigns.createdAt))
    .limit(100)
}

export async function materializeMonitorClippings(input?: {
  monitorId?: string
  limit?: number
}) {
  await ensureCommunicationSchema()
  const ctx = await requireWrite()
  const limit = Math.min(Math.max(input?.limit ?? 250, 25), 1000)

  const monitorRows = await db
    .select()
    .from(clippingMonitors)
    .where(
      input?.monitorId
        ? and(
            eq(clippingMonitors.organizationId, ctx.organizationId),
            eq(clippingMonitors.id, input.monitorId),
          )
        : and(
            eq(clippingMonitors.organizationId, ctx.organizationId),
            eq(clippingMonitors.status, "active"),
          ),
    )

  const articleRows = await db
    .select({
      id: articles.id,
      title: articles.title,
      url: articles.url,
      snippet: articles.snippet,
      domain: articles.domain,
      publishedAt: articles.publishedAt,
      createdAt: articles.createdAt,
    })
    .from(articles)
    .orderBy(desc(sql`coalesce(${articles.publishedAt}, ${articles.createdAt})`))
    .limit(limit)

  let matched = 0
  let inserted = 0
  for (const monitor of monitorRows) {
    for (const article of articleRows) {
      if (!matchesBooleanQuery(monitor.booleanQuery, article.title, article.snippet)) continue
      matched++
      const publishedAt = article.publishedAt ?? article.createdAt
      const analysis = analyzeClippingArticle({
        title: article.title,
        content: article.snippet,
        mediaOutlet: article.domain,
        mediumType: "web",
        publishedAt,
      })
      const row = await db
        .insert(clippingItems)
        .values({
          organizationId: ctx.organizationId,
          monitorId: monitor.id,
          articleId: article.id,
          title: article.title,
          content: article.snippet,
          url: article.url,
          mediaOutlet: article.domain,
          mediumType: "web",
          sentiment: analysis.sentiment,
          sentimentScore: analysis.sentimentScore,
          aveValueBrl: analysis.estimatedAveBrl,
          editorialQuality: analysis.editorialQuality,
          qualityReasons: analysis.qualityReasons,
          publishedAt,
        })
        .onConflictDoNothing()
        .returning({ id: clippingItems.id })
      if (row.length > 0) inserted++
    }
  }

  return { monitors: monitorRows.length, scanned: articleRows.length, matched, inserted }
}

const ReportSchema = z.object({
  title: z.string().min(2).max(160),
  startDate: z.string(),
  endDate: z.string(),
})

export async function createCommunicationReport(input: z.infer<typeof ReportSchema>) {
  await ensureCommunicationSchema()
  const ctx = await requireWrite()
  const parsed = ReportSchema.parse(input)
  const start = new Date(parsed.startDate)
  const end = new Date(parsed.endDate)

  const [summary] = await db
    .select({
      total: sql<number>`count(*)::int`,
      ave: sql<number>`coalesce(sum(${clippingItems.aveValueBrl}), 0)::float`,
      positive: sql<number>`sum(case when ${clippingItems.sentiment} = 'positive' then 1 else 0 end)::int`,
      negative: sql<number>`sum(case when ${clippingItems.sentiment} = 'negative' then 1 else 0 end)::int`,
    })
    .from(clippingItems)
    .where(
      and(
        eq(clippingItems.organizationId, ctx.organizationId),
        gte(clippingItems.publishedAt, start),
        lte(clippingItems.publishedAt, end),
      ),
    )

  const [row] = await db
    .insert(communicationReports)
    .values({
      organizationId: ctx.organizationId,
      title: parsed.title,
      startDate: start,
      endDate: end,
      metrics: {
        total: Number(summary?.total ?? 0),
        aveValueBrl: Math.round(Number(summary?.ave ?? 0)),
        positive: Number(summary?.positive ?? 0),
        negative: Number(summary?.negative ?? 0),
      },
      createdBy: ctx.userId,
    })
    .returning({ id: communicationReports.id })
  return row
}

function tagsFrom(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
}

export async function createPressContactFromForm(formData: FormData) {
  await createPressContact({
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    mediaOutlet: String(formData.get("mediaOutlet") ?? ""),
    jobTitle: String(formData.get("jobTitle") ?? ""),
    mediumType: (String(formData.get("mediumType") ?? "web") as "web"),
    location: String(formData.get("location") ?? ""),
    tags: tagsFrom(formData.get("tags")),
  })
  revalidatePath("/jornalistas")
  revalidatePath("/comunicacao")
}

export async function createCampaignDraftFromForm(formData: FormData) {
  await createCampaignDraft({
    title: String(formData.get("title") ?? ""),
    subject: String(formData.get("subject") ?? ""),
    htmlBody: String(formData.get("htmlBody") ?? ""),
    scheduledAt: String(formData.get("scheduledAt") ?? "") || undefined,
  })
  revalidatePath("/campanhas")
  revalidatePath("/comunicacao")
}

export async function createCommunicationReportFromForm(formData: FormData) {
  await createCommunicationReport({
    title: String(formData.get("title") ?? ""),
    startDate: String(formData.get("startDate") ?? ""),
    endDate: String(formData.get("endDate") ?? ""),
  })
  revalidatePath("/relatorios")
  revalidatePath("/comunicacao")
}

export async function materializeMonitorClippingsFromForm() {
  await materializeMonitorClippings({ limit: 500 })
  revalidatePath("/comunicacao")
}

export async function getCommunicationReports() {
  await ensureCommunicationSchema()
  const ctx = await requireOrg()
  return db
    .select({
      id: communicationReports.id,
      title: communicationReports.title,
      pdfUrl: communicationReports.pdfUrl,
      driveFileId: communicationReports.driveFileId,
      startDate: communicationReports.startDate,
      endDate: communicationReports.endDate,
      metrics: communicationReports.metrics,
      createdAt: communicationReports.createdAt,
    })
    .from(communicationReports)
    .where(eq(communicationReports.organizationId, ctx.organizationId))
    .orderBy(desc(communicationReports.createdAt))
    .limit(100)
}
