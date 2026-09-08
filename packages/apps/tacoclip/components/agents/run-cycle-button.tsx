"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { runIntelligenceCycleAction } from "@/app/actions/agents"
import { Button } from "@/components/ui/button"
import type { AgentCycleReport } from "@/lib/agents/types"

export function RunCycleButton({
  defaultHub = "floripa",
}: {
  defaultHub?: string
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [report, setReport] = useState<AgentCycleReport | null>(null)
  const [hubId, setHubId] = useState(defaultHub)
  const [query, setQuery] = useState("assessoria de imprensa marketing")
  const [scout, setScout] = useState(true)
  const [driveSync, setDriveSync] = useState(true)

  async function handleRun() {
    setLoading(true)
    setError(null)
    setReport(null)
    try {
      const res = await runIntelligenceCycleAction({
        scout,
        hubId,
        query,
        scoutLimit: 6,
        processScout: true,
        driveSync,
        driveExtractText: true,
        driveMaxPages: 25,
      })
      if (!res.ok) {
        setError(res.error)
        return
      }
      setReport(res.data.report)
      router.refresh()
    } catch {
      setError("Erro inesperado ao rodar o ciclo.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm space-y-1">
          <span className="text-muted-foreground">Hub</span>
          <select
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
            value={hubId}
            onChange={(e) => setHubId(e.target.value)}
          >
            <option value="floripa">Florianópolis</option>
            <option value="joinville">Joinville</option>
            <option value="blumenau">Blumenau</option>
            <option value="itajai">Itajaí</option>
            <option value="curitiba">Curitiba</option>
            <option value="porto-alegre">Porto Alegre</option>
            <option value="sao-paulo">São Paulo</option>
          </select>
        </label>
        <label className="text-sm space-y-1">
          <span className="text-muted-foreground">Query de busca</span>
          <input
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={scout}
          onChange={(e) => setScout(e.target.checked)}
        />
        Incluir Scout Local (RapidAPI Maps)
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={driveSync}
          onChange={(e) => setDriveSync(e.target.checked)}
        />
        Incluir Drive TACO (extrair arquivos · protegido · admin conectou em
        /integracoes)
      </label>
      <Button onClick={handleRun} disabled={loading}>
        {loading ? "Executando ciclo…" : "Rodar ciclo completo"}
      </Button>
      {error && (
        <p className="text-[12px] text-foreground">{error}</p>
      )}
      {report && (
        <div className="space-y-2 rounded-[4px] border border-border bg-muted p-4 text-[12px]">
          <p className="font-medium">
            {report.ok ? "âœ… Ciclo OK" : "âš ï¸ Ciclo degradado"} ·{" "}
            {report.durationMs}ms
          </p>
          <p className="text-muted-foreground">{report.summary}</p>
          {report.stats && (
            <p>
              Pipeline: {report.stats.qualified} qualificados ·{" "}
              {report.stats.discarded} descartados · enrich{" "}
              {report.stats.enrichCalls}/saved {report.stats.enrichSaved}
            </p>
          )}
          <ul className="text-xs text-muted-foreground space-y-1 max-h-40 overflow-auto">
            {report.phases.map((p, i) => (
              <li key={`${p.agent}-${i}`}>
                {p.ok ? "âœ“" : "âœ—"} <strong>{p.agent}</strong>{" "}
                {p.durationMs}ms
                {"note" in p && p.note ? ` — ${p.note}` : ""}
                {"error" in p && p.error ? ` — ${p.error}` : ""}
                {p.skipped ? " (skip)" : ""}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
