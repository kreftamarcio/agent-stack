import type { Metadata } from "next"
import { requireOrg } from "@/lib/org/session"
import { listAgentsWithStatus } from "@/lib/agents/registry"
import { listAgentRuns } from "@/lib/agents/store"
import { AgentsBoard } from "@/components/agents/agents-board"
import { RunCycleButton } from "@/components/agents/run-cycle-button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatDateTimeSC } from "@/lib/timezone"

export const metadata: Metadata = {
  title: "Agentes | TACOCLIP",
}

export const dynamic = "force-dynamic"

export default async function AgentesPage() {
  const ctx = await requireOrg()
  const agents = listAgentsWithStatus()

  let runs: Awaited<ReturnType<typeof listAgentRuns>> = []
  let runsError: string | null = null
  try {
    runs = await listAgentRuns(ctx.organizationId, 8)
  } catch {
    runsError =
      "Tabela agent_runs ainda não existe. Aplique drizzle/0003_agent_runs.sql no Neon."
  }

  const ready = agents.filter((a) => a.status === "ready").length
  const degraded = agents.filter((a) => a.status === "degraded").length

  return (
    <div className="space-y-4">
      <div>
        <p className="mc-panel-meta mb-1">Sistema</p>
        <h1 className="text-[22px] font-medium tracking-tight text-foreground">
          Agentes de Inteligência
        </h1>
        <p className="mt-0.5 max-w-2xl text-[12px] text-muted-foreground">
          Sala de controle multi-agente (+43%): health gate → ICP seed → scout
          Maps → verificador → enrich seletivo → score vetorial → persistência.
          Debug loop máx. 6 tentativas por fase recuperável.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge className="rounded-[2px] border border-primary bg-[rgba(255,153,0,0.14)] font-mono text-[10px] text-primary">
          {ready} ready
        </Badge>
        <Badge
          variant="outline"
          className="rounded-[2px] border-border font-mono text-[10px] text-muted-foreground"
        >
          {degraded} degraded
        </Badge>
        <Badge
          variant="secondary"
          className="rounded-[2px] border border-border bg-muted font-mono text-[10px] text-muted-foreground"
        >
          {agents.length} agentes
        </Badge>
      </div>

      <AgentsBoard agents={agents} />

      <Card className="rounded-[4px] border-border shadow-none">
        <CardHeader className="border-b border-border py-3">
          <CardTitle className="text-[13px] font-medium">
            Loop engineer — ciclo completo
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <RunCycleButton defaultHub="floripa" />
        </CardContent>
      </Card>

      <Card className="rounded-[4px] border-border shadow-none">
        <CardHeader className="border-b border-border py-3">
          <CardTitle className="text-[13px] font-medium">Runs recentes</CardTitle>
        </CardHeader>
        <CardContent className="pt-3">
          {runsError && (
            <p className="text-[12px] text-foreground">
              {runsError}
            </p>
          )}
          {!runsError && runs.length === 0 && (
            <p className="text-[12px] text-muted-foreground">
              Nenhum ciclo ainda. Rode o primeiro acima.
            </p>
          )}
          {runs.length > 0 && (
            <ul className="divide-y divide-border text-[12px]">
              {runs.map((r) => (
                <li
                  key={r.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                >
                  <div>
                    <span className="font-medium">
                      {r.ok ? "âœ…" : "âš ï¸"} {r.summary}
                    </span>
                    <p className="text-xs text-muted-foreground">
                      {r.createdAt
                        ? formatDateTimeSC(r.createdAt)
                        : "—"}{" "}
                      · {r.durationMs}ms
                    </p>
                  </div>
                  <code className="text-[10px] text-muted-foreground">
                    {r.id.slice(0, 8)}
                  </code>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
