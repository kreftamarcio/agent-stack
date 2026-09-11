"use client"

import { useCallback, useMemo, useState } from "react"
import useSWR from "swr"
import { getFeed, getSourceOptions, type FeedParams, type FeedArticle } from "@/app/actions/feed"
import {
  getSavedSearches,
  saveSearch,
  deleteSavedSearch,
} from "@/app/actions/searches"
import { triggerIngest } from "@/app/actions/admin"
import { FeedFilters } from "./feed-filters"
import { ArticleCard } from "./article-card"
import { SearchBar } from "./search-bar"
import { SavedSearches } from "./saved-searches"
import { BatchAnalyzePanel } from "@/components/dashboard/batch-analyze-panel"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Download,
  Globe,
  Radio,
  Tv,
  Video,
  MessageSquare,
} from "lucide-react"
import { vehicleKind } from "@/lib/labels"

const DEFAULT_PARAMS: FeedParams = { page: 0 }
const PAGE_SIZE = 50

// ── Agrupamento por data ──────────────────────────────────────────────────────
function dateLabel(iso: string | null): string {
  if (!iso) return "Sem data"
  const d = new Date(iso)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const yesterday = new Date(today.getTime() - 86400000)
  const articleDay = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  if (articleDay.getTime() === today.getTime()) return "Hoje"
  if (articleDay.getTime() === yesterday.getTime()) return "Ontem"
  const diffDays = Math.floor((today.getTime() - articleDay.getTime()) / 86400000)
  if (diffDays <= 7) return "Esta semana"
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })
}

function groupByDate(items: FeedArticle[]): Array<{ label: string; articles: FeedArticle[] }> {
  const map = new Map<string, FeedArticle[]>()
  for (const item of items) {
    const label = dateLabel(item.publishedAt)
    if (!map.has(label)) map.set(label, [])
    map.get(label)!.push(item)
  }
  return Array.from(map.entries()).map(([label, articles]) => ({ label, articles }))
}

// ── Exportar CSV ──────────────────────────────────────────────────────────────
function exportCsv(items: FeedArticle[], query?: string) {
  const header = "Título,Veículo,Data,Sentimento,Categoria,URL"
  const rows = items.map((a) => {
    const esc = (s: string | null) => `"${(s ?? "").replace(/"/g, '""')}"`
    return [
      esc(a.title),
      esc(a.sourceName),
      esc(a.publishedAt ? new Date(a.publishedAt).toLocaleDateString("pt-BR") : ""),
      esc(a.sentiment),
      esc(a.category),
      esc(a.url),
    ].join(",")
  })
  const csv = [header, ...rows].join("\n")
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `tacoclip-${query ? query.slice(0, 30).replace(/\s+/g, "-") + "-" : ""}${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

// ── Contador de cobertura por tipo ────────────────────────────────────────────
const KIND_ICONS: Record<string, React.ElementType> = {
  Portal: Globe,
  "Rádio": Radio,
  TV: Tv,
  YouTube: Video,
  Bluesky: MessageSquare,
}

function CoverageCounter({ items }: { items: FeedArticle[] }) {
  const counts = useMemo(() => {
    const m: Record<string, number> = {}
    for (const a of items) {
      const k = vehicleKind({ type: a.sourceType, name: a.sourceName, isColumnist: a.isColumnist })
      m[k] = (m[k] ?? 0) + 1
    }
    return Object.entries(m)
      .filter(([, n]) => n > 0)
      .sort((a, b) => b[1] - a[1])
  }, [items])

  if (counts.length === 0) return null
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {counts.map(([kind, n]) => {
        const Icon = KIND_ICONS[kind] ?? Globe
        return (
          <span key={kind} className="flex items-center gap-1">
            <Icon className="size-3" aria-hidden="true" />
            {n} {kind.toLowerCase()}{n > 1 && kind !== "TV" && kind !== "Bluesky" ? "" : ""}
          </span>
        )
      })}
    </div>
  )
}

export function FeedView() {
  const [params, setParams] = useState<FeedParams>(DEFAULT_PARAMS)
  const [busy, setBusy] = useState<"ingest" | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const feedKey = useMemo(() => ["feed", JSON.stringify(params)] as const, [params])
  const {
    data: feed,
    isLoading,
    mutate: mutateFeed,
  } = useSWR(feedKey, () => getFeed(params), { keepPreviousData: true })

  const { data: sourceOptions } = useSWR("source-options", getSourceOptions)
  const { data: saved, mutate: mutateSaved } = useSWR("saved-searches", getSavedSearches)

  const updateParams = useCallback((patch: Partial<FeedParams>) => {
    setParams((prev) => ({ ...prev, ...patch, page: patch.page ?? 0 }))
  }, [])

  const grouped = useMemo(
    () => (feed?.items ? groupByDate(feed.items) : []),
    [feed?.items],
  )

  async function handleIngest() {
    setBusy("ingest")
    setNotice(null)
    try {
      const result = await triggerIngest()
      setNotice(
        `Coleta concluída: ${result.articlesNew} novas de ${result.sourcesProcessed} fontes. Análise no lote: ${result.aiAnalyzed} artigos.`,
      )
      await mutateFeed()
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Falha na coleta.")
    } finally {
      setBusy(null)
    }
  }

  async function handleSaveSearch(name: string) {
    await saveSearch(name, params)
    await mutateSaved()
  }

  async function handleDeleteSearch(id: number) {
    await deleteSavedSearch(id)
    await mutateSaved()
  }

  const totalPages = feed ? Math.max(1, Math.ceil(feed.total / PAGE_SIZE)) : 1

  return (
    <div className="flex w-full flex-col gap-3">
      {/* Cabeçalho MC — density Comando */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Ops · SC
            </span>
          </div>
          <h1 className="text-[22px] font-medium tracking-tight text-foreground">
            Feed
          </h1>
          <p className="mt-0.5 text-[12px] text-muted-foreground">
            {feed
              ? `${feed.total.toLocaleString("pt-BR")} menções · ${feed.pendingCount.toLocaleString("pt-BR")} na fila IA`
              : "Carregando resultados…"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <BatchAnalyzePanel
            compact
            onProgress={() => void mutateFeed()}
          />
          {feed && feed.items.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportCsv(feed.items, params.q)}
              title="Exportar página atual como CSV"
              className="h-8 gap-1.5 rounded-[4px] border-border bg-transparent text-[12px]"
            >
              <Download className="size-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Exportar CSV</span>
            </Button>
          )}
          <Button
            size="sm"
            onClick={handleIngest}
            disabled={busy !== null}
            className="h-8 gap-1.5 rounded-[4px] text-[12px] font-medium"
          >
            <RefreshCw
              className={busy === "ingest" ? "size-3.5 animate-spin" : "size-3.5"}
              aria-hidden="true"
            />
            {busy === "ingest" ? "Coletando…" : "Coletar"}
          </Button>
        </div>
      </div>

      {notice && (
        <p className="rounded-[4px] border border-border bg-card px-3 py-2 font-mono text-[11px] text-muted-foreground">
          {notice}
        </p>
      )}

      {/* Busca */}
      <div className="mc-panel p-3">
        <SearchBar
          value={params.q ?? ""}
          onChange={(q) => updateParams({ q: q || undefined })}
          total={feed?.total}
          isLoading={isLoading}
        />
        {params.q && feed && (
          <p className="mt-2 px-1 text-[11px] text-muted-foreground">
            Resultados para{" "}
            <span className="font-medium text-foreground">&quot;{params.q}&quot;</span>
            {" "}— qualidade editorial + relevância + recência
          </p>
        )}
      </div>

      <SavedSearches
        items={saved ?? []}
        currentParams={params}
        onApply={(p) => setParams({ ...p, page: 0 })}
        onSave={handleSaveSearch}
        onDelete={handleDeleteSearch}
      />

      <FeedFilters
        params={params}
        sources={sourceOptions ?? []}
        onChange={updateParams}
        onClear={() => setParams(DEFAULT_PARAMS)}
      />

      {/* ── Contador de cobertura ──────────────────────────────────────── */}
      {feed && feed.items.length > 0 && (
        <CoverageCounter items={feed.items} />
      )}

      {/* ── Lista agrupada por data ──────────────────────────────────────── */}
      <div aria-live="polite">
        {isLoading && !feed ? (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-24 w-full rounded-[4px]" />
            <Skeleton className="h-24 w-full rounded-[4px]" />
            <Skeleton className="h-24 w-full rounded-[4px]" />
          </div>
        ) : feed && feed.items.length > 0 ? (
          <div className="flex flex-col gap-4">
            {grouped.map(({ label, articles }) => (
              <section key={label}>
                <div className="mb-2 flex items-center gap-3">
                  <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    {label}
                  </span>
                  <div className="flex-1 border-t border-border" />
                  <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                    {articles.length}
                  </span>
                </div>
                <div className="flex flex-col gap-2">
                  {articles.map((article) => (
                    <ArticleCard key={article.id} article={article} query={params.q} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="mc-panel px-6 py-12 text-center">
            <p className="font-mono text-[10px] uppercase tracking-wider text-primary">
              Vazio
            </p>
            <p className="mt-2 text-[13px] font-medium text-foreground">
              Nenhuma menção encontrada
            </p>
            <p className="mt-1 text-[12px] text-muted-foreground">
              Clique em Coletar para buscar fontes de Santa Catarina ou ajuste os filtros.
            </p>
          </div>
        )}
      </div>

      {feed && feed.total > PAGE_SIZE && (
        <div className="flex items-center justify-center gap-3 py-2">
          <Button
            variant="outline"
            size="sm"
            disabled={params.page === 0}
            onClick={() => setParams((p) => ({ ...p, page: Math.max(0, (p.page ?? 0) - 1) }))}
            className="h-8 rounded-[4px] border-border bg-transparent text-[12px]"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            Anterior
          </Button>
          <span className="font-mono text-[11px] text-muted-foreground">
            Página {(params.page ?? 0) + 1} de {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={(params.page ?? 0) + 1 >= totalPages}
            onClick={() => setParams((p) => ({ ...p, page: (p.page ?? 0) + 1 }))}
            className="h-8 rounded-[4px] border-border bg-transparent text-[12px]"
          >
            Próxima
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        </div>
      )}
    </div>
  )
}
