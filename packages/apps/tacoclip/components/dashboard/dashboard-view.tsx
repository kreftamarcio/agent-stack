"use client"

import { useState } from "react"
import useSWR from "swr"
import Link from "next/link"
import { getDashboardData, exportArticlesCsv } from "@/app/actions/dashboard"
import { MentionsChart, SentimentChart } from "./dashboard-charts"
import { AnimatedNumber } from "./animated-number"
import { BatchAnalyzePanel } from "./batch-analyze-panel"
import { Button } from "@/components/ui/button"
import { REGION_LABELS } from "@/lib/labels"
import { Download, ArrowRight } from "lucide-react"

export function DashboardView() {
  const { data, isLoading, mutate } = useSWR("dashboard", getDashboardData)
  const [exporting, setExporting] = useState(false)

  async function handleExport() {
    setExporting(true)
    try {
      const csv = await exportArticlesCsv()
      const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `tacoclip-mencoes-${new Date().toISOString().slice(0, 10)}.csv`
      a.click()
      URL.revokeObjectURL(url)
    } finally {
      setExporting(false)
    }
  }

  if (isLoading || !data) {
    return (
      <div className="flex flex-col gap-3">
        <div className="h-8 w-48 animate-pulse rounded-[4px] bg-muted" />
        <div className="grid gap-3 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-[4px] bg-card"
            />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-[4px] bg-card" />
      </div>
    )
  }

  const pending = data.totals.pending
  const analyzedRate =
    data.totals.articles > 0
      ? Math.round((data.totals.analyzed / data.totals.articles) * 100)
      : 0

  /** AI Brief — predictive prioritization (Mission Control) */
  const briefs: Array<{
    conf: number
    title: string
    reason: string
    href: string
    cta: string
  }> = []

  if (pending > 0) {
    briefs.push({
      conf: 92,
      title: `${pending} menções aguardam análise de IA`,
      reason:
        "Fila de análise aberta reduz cobertura em tempo real para clientes.",
      href: "/inteligencia",
      cta: "Abrir inteligência",
    })
  }
  if (data.totals.sources === 0) {
    briefs.push({
      conf: 88,
      title: "Nenhuma fonte ativa configurada",
      reason: "Sem fontes o feed e o dashboard ficam vazios.",
      href: "/fontes",
      cta: "Configurar fontes",
    })
  }
  if (data.totals.articles === 0) {
    briefs.push({
      conf: 90,
      title: "Rodar coleta de imprensa agora",
      reason: "Zero menções nos últimos 14 dias — coleta ainda não populou o índice.",
      href: "/",
      cta: "Ir ao feed",
    })
  }
  if (briefs.length < 3 && data.topVehicles[0]) {
    briefs.push({
      conf: 74,
      title: `Veículo líder: ${data.topVehicles[0].vehicle} (${data.topVehicles[0].total})`,
      reason: "Concentração de cobertura — revisar clipping e sentimento.",
      href: "/busca",
      cta: "Buscar menções",
    })
  }
  if (briefs.length < 3) {
    briefs.push({
      conf: 70,
      title: "Sincronizar Drive e clientes",
      reason: "CRM e pastas TACOCLIP devem refletir a fonte da verdade no Drive.",
      href: "/integracoes",
      cta: "Integrações",
    })
  }
  while (briefs.length < 3) {
    briefs.push({
      conf: 65,
      title: "Revisar pipeline da agência",
      reason: "Manter projetos em movimento evita gargalos de entrega.",
      href: "/pipeline",
      cta: "Abrir pipeline",
    })
  }

  const kpis = [
    {
      label: "Menções (14d)",
      value: data.totals.articles,
      mono: true,
      highlight: true,
    },
    { label: "Analisadas IA", value: data.totals.analyzed, mono: true },
    { label: "Fila IA", value: pending, mono: true },
    { label: "Fontes", value: data.totals.sources, mono: true },
  ]

  const maxVehicle = Math.max(1, ...data.topVehicles.map((v) => v.total))
  const maxRegion = Math.max(1, ...data.regionRanking.map((r) => r.total))

  return (
    <div className="flex flex-col gap-3">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              14D · SC
            </span>
          </div>
          <h1 className="text-[22px] font-medium tracking-tight text-foreground">
            Comando
          </h1>
          <p className="mt-0.5 text-[12px] text-muted-foreground">
            Prioridades preditivas · métricas de clipping · mission control
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            disabled={exporting}
            className="h-8 gap-1.5 rounded-[4px] border-border bg-transparent text-[12px]"
          >
            <Download className="size-3.5" aria-hidden />
            {exporting ? "Exportando…" : "Exportar CSV"}
          </Button>
        </div>
      </div>

      {/* Batch IA contínuo com progresso real */}
      <BatchAnalyzePanel onProgress={() => void mutate()} />

      {/* Bento: AI Brief + KPIs */}
      <div className="grid gap-3 lg:grid-cols-12">
        <section className="mc-panel lg:col-span-7">
          <div className="mc-panel-header">
            <h2 className="mc-panel-title">AI Brief</h2>
            <span className="mc-panel-meta">Preditivo · top 3</span>
          </div>
          <div className="space-y-2 p-3">
            {briefs.slice(0, 3).map((b) => (
              <div key={b.title} className="mc-ai">
                <div className="mc-ai-head">
                  <span>AI · {b.conf}% confiança</span>
                  <Link
                    href={b.href}
                    className="inline-flex items-center gap-1 rounded-[4px] bg-primary px-2 py-0.5 font-sans text-[11px] font-medium normal-case tracking-normal text-black hover:bg-primary/90"
                  >
                    {b.cta}
                    <ArrowRight className="size-3" aria-hidden />
                  </Link>
                </div>
                <p className="text-[13px] font-medium text-foreground">{b.title}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Razão: {b.reason}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-2 gap-3 lg:col-span-5 lg:grid-cols-1">
          {kpis.map((k) => (
            <div key={k.label} className="mc-panel px-4 py-3">
              <p
                className={
                  k.highlight ? "mc-metric text-primary" : "mc-metric-sm"
                }
              >
                <AnimatedNumber value={k.value} />
              </p>
              <p className="mc-label">{k.label}</p>
            </div>
          ))}
        </section>
      </div>

      {/* Coverage strip */}
      <div className="mc-panel px-4 py-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="mc-panel-title">Cobertura IA</span>
          <span className="font-mono text-[12px] tabular-nums text-primary">
            {analyzedRate}%
          </span>
        </div>
        <div className="mc-bar-track">
          <div
            className="mc-bar-fill transition-[width] duration-150"
            style={{ width: `${analyzedRate}%` }}
          />
        </div>
        <p className="mc-label">
          {data.totals.analyzed} de {data.totals.articles} menções analisadas
        </p>
      </div>

      {/* Charts */}
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="mc-panel">
          <div className="mc-panel-header">
            <h2 className="mc-panel-title">Menções por dia</h2>
            <span className="mc-panel-meta">14d</span>
          </div>
          <div className="p-3 pt-1">
            <MentionsChart data={data.mentionsPerDay} />
          </div>
        </div>
        <div className="mc-panel">
          <div className="mc-panel-header">
            <h2 className="mc-panel-title">Sentimento por veículo</h2>
            <span className="mc-panel-meta">share</span>
          </div>
          <div className="p-3 pt-1">
            <SentimentChart data={data.sentimentByVehicle} />
          </div>
        </div>
      </div>

      {/* Rankings dense */}
      <div className="grid gap-3 lg:grid-cols-3">
        <div className="mc-panel">
          <div className="mc-panel-header">
            <h2 className="mc-panel-title">Veículos</h2>
            <span className="mc-panel-meta">rank</span>
          </div>
          <div className="space-y-3 p-4 pt-3">
            {data.topVehicles.length === 0 && (
              <p className="text-[12px] text-muted-foreground">VAZIO — rode a coleta.</p>
            )}
            {data.topVehicles.map((v, i) => (
              <div key={v.vehicle} className="space-y-1">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="truncate text-foreground">
                    <span className="mr-2 font-mono text-muted-foreground">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {v.vehicle}
                  </span>
                  <span className="font-mono tabular-nums text-muted-foreground">
                    {v.total}
                  </span>
                </div>
                <div className="mc-bar-track">
                  <div
                    className="mc-bar-fill"
                    style={{ width: `${(v.total / maxVehicle) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mc-panel">
          <div className="mc-panel-header">
            <h2 className="mc-panel-title">Entidades</h2>
            <span className="mc-panel-meta">extraídas</span>
          </div>
          <div className="flex flex-wrap gap-1.5 p-4 pt-3">
            {data.topEntities.length === 0 && (
              <p className="text-[12px] text-muted-foreground">
                VAZIO — rode análise de IA.
              </p>
            )}
            {data.topEntities.map((e) => (
              <span
                key={`${e.kind}-${e.entity}`}
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-border px-2 py-1 text-[11px] text-foreground"
              >
                {e.entity}
                <span className="font-mono text-primary">{e.total}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="mc-panel">
          <div className="mc-panel-header">
            <h2 className="mc-panel-title">Regiões</h2>
            <span className="mc-panel-meta">SC</span>
          </div>
          <div className="space-y-3 p-4 pt-3">
            {data.regionRanking.length === 0 && (
              <p className="text-[12px] text-muted-foreground">VAZIO</p>
            )}
            {data.regionRanking.map((r) => (
              <div key={r.region} className="space-y-1">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-foreground">
                    {REGION_LABELS[r.region] ?? r.region}
                  </span>
                  <span className="font-mono tabular-nums text-muted-foreground">
                    {r.total}
                  </span>
                </div>
                <div className="mc-bar-track">
                  <div
                    className="mc-bar-fill"
                    style={{ width: `${(r.total / maxRegion) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
