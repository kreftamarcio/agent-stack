"use server"

import { desc, eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { sources, ingestLogs } from "@/lib/db/schema"
import { getUserId } from "@/lib/session"
import { runIngest, ensureSeeded, type IngestResult } from "@/lib/ingest/run"
import {
  analyzePendingArticles,
  getAnalysisQueueStats,
  type AnalysisQueueStats,
  type AnalyzeBatchResult,
} from "@/lib/ingest/analyze"

// Botão "Atualizar agora": usuário autenticado dispara a coleta sob demanda
// (Vercel Hobby só permite cron nativo 1x/dia).
export async function triggerIngest(): Promise<IngestResult> {
  await getUserId()
  return runIngest()
}

// Botão "Analisar": um chunk da fila pending_analysis (Hobby ≤60s).
export async function triggerAnalysis(
  maxArticles = 60,
): Promise<AnalyzeBatchResult> {
  await getUserId()
  const max = Math.min(Math.max(1, maxArticles), 90)
  return analyzePendingArticles(max)
}

/** Snapshot da fila IA para progresso em tempo real no Comando/Feed. */
export async function getAnalysisQueue(): Promise<AnalysisQueueStats> {
  await getUserId()
  return getAnalysisQueueStats()
}

/**
 * Um passo do batch contínuo. O client orquestra o loop (background no browser)
 * e atualiza a barra de progresso com remaining real do Neon.
 */
export async function runAnalysisBatchStep(
  maxArticles = 120,
): Promise<AnalyzeBatchResult> {
  await getUserId()
  // Local-heuristic é leve; com LLM o analyze.ts corta por lote de 15 e 60s Hobby
  const max = Math.min(Math.max(1, maxArticles), 200)
  return analyzePendingArticles(max)
}

export type SourceRow = typeof sources.$inferSelect

export async function getSources(): Promise<SourceRow[]> {
  await getUserId()
  await ensureSeeded()
  return db.select().from(sources).orderBy(sources.name)
}

export async function approveSource(id: number): Promise<void> {
  await getUserId()
  await db
    .update(sources)
    .set({ status: "active", statusReason: null })
    .where(eq(sources.id, id))
}

export async function ignoreSource(id: number): Promise<void> {
  await getUserId()
  await db
    .update(sources)
    .set({ status: "ignored", statusReason: "Ignorada pelo usuário" })
    .where(eq(sources.id, id))
}

export type IngestLogRow = {
  id: number
  sourceName: string | null
  status: string
  message: string | null
  articlesFound: number
  articlesNew: number
  createdAt: string
}

export async function getIngestLogs(): Promise<IngestLogRow[]> {
  await getUserId()
  const rows = await db
    .select()
    .from(ingestLogs)
    .orderBy(desc(ingestLogs.createdAt))
    .limit(80)
  return rows.map((r) => ({
    id: r.id,
    sourceName: r.sourceName,
    status: r.status,
    message: r.message,
    articlesFound: r.articlesFound,
    articlesNew: r.articlesNew,
    createdAt: r.createdAt.toISOString(),
  }))
}
