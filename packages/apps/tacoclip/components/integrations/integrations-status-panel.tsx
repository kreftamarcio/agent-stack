import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type {
  IntegrationRow,
  IntegrationsReport,
  IntegrationStatus,
} from "@/lib/integrations/probe"
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  CircleOff,
  ExternalLink,
  Wrench,
} from "lucide-react"

const STATUS_LABEL: Record<IntegrationStatus, string> = {
  ok: "OK",
  degraded: "Degraded",
  error: "Erro",
  off: "Off",
  action: "Ação",
}

function statusClass(s: IntegrationStatus): string {
  switch (s) {
    case "ok":
      return "border-emerald-500/40 text-emerald-400"
    case "degraded":
      return "border-amber-500/40 text-amber-400"
    case "error":
      return "border-destructive/50 text-destructive"
    case "action":
      return "border-primary/50 text-primary"
    default:
      return "border-border text-muted-foreground"
  }
}

function StatusIcon({ s }: { s: IntegrationStatus }) {
  if (s === "ok") return <CheckCircle2 className="size-3.5 shrink-0 text-emerald-400" />
  if (s === "error") return <AlertTriangle className="size-3.5 shrink-0 text-destructive" />
  if (s === "action") return <Wrench className="size-3.5 shrink-0 text-primary" />
  if (s === "degraded") return <Activity className="size-3.5 shrink-0 text-amber-400" />
  return <CircleOff className="size-3.5 shrink-0 text-muted-foreground" />
}

function GroupTable({
  title,
  rows,
}: {
  title: string
  rows: IntegrationRow[]
}) {
  if (!rows.length) return null
  return (
    <div className="space-y-2">
      <p className="mc-panel-meta px-1">{title}</p>
      <div className="overflow-hidden rounded-[4px] border border-border">
        <table className="w-full text-left text-[12px]">
          <thead className="border-b border-border bg-muted/40 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-3 py-2 font-medium">Integração</th>
              <th className="px-3 py-2 font-medium">Status</th>
              <th className="px-3 py-2 font-medium">Detalhe</th>
              <th className="px-3 py-2 font-medium">Ação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <tr key={r.id} className="align-top">
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-2 font-medium text-foreground">
                    <StatusIcon s={r.status} />
                    {r.name}
                    {r.required && (
                      <span className="font-mono text-[9px] text-muted-foreground">
                        REQ
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-3 py-2.5">
                  <Badge
                    variant="outline"
                    className={`rounded-[2px] font-mono text-[10px] ${statusClass(r.status)}`}
                  >
                    {STATUS_LABEL[r.status]}
                  </Badge>
                </td>
                <td className="max-w-[280px] px-3 py-2.5 text-muted-foreground">
                  {r.detail}
                </td>
                <td className="max-w-[220px] px-3 py-2.5 text-muted-foreground">
                  {r.fixHint && <p className="text-[11px] leading-snug">{r.fixHint}</p>}
                  {r.docsUrl && (
                    <a
                      href={r.docsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-flex items-center gap-1 text-[11px] text-primary underline-offset-2 hover:underline"
                    >
                      Abrir docs <ExternalLink className="size-3" />
                    </a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function IntegrationsStatusPanel({
  report,
}: {
  report: IntegrationsReport
}) {
  const by = (g: IntegrationRow["group"]) =>
    report.rows.filter((r) => r.group === g)

  const overall =
    report.status === "healthy"
      ? "border-emerald-500/40 text-emerald-400"
      : report.status === "critical"
        ? "border-destructive/50 text-destructive"
        : "border-amber-500/40 text-amber-400"

  return (
    <Card className="rounded-[4px] border-border shadow-none">
      <CardHeader className="border-b border-border py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-[13px] font-medium">
            <Activity className="size-4 text-primary" aria-hidden />
            Status das APIs e integrações
          </CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className={`rounded-[2px] font-mono text-[10px] uppercase ${overall}`}
            >
              {report.status}
            </Badge>
            <span className="font-mono text-[10px] text-muted-foreground">
              ok {report.summary.ok} · err {report.summary.error} · deg{" "}
              {report.summary.degraded} · ação {report.summary.action} · off{" "}
              {report.summary.off}
            </span>
          </div>
        </div>
        <p className="mt-1 text-[11px] text-muted-foreground">
          Probe live · {new Date(report.ts).toLocaleString("pt-BR")} · secrets
          nunca exibidos
        </p>
      </CardHeader>
      <CardContent className="space-y-5 pt-4">
        <GroupTable title="Core" rows={by("core")} />
        <GroupTable title="Drive / Google" rows={by("drive")} />
        <GroupTable title="IA" rows={by("ai")} />
        <GroupTable title="RapidAPI" rows={by("rapid")} />
        <GroupTable title="Opcional" rows={by("optional")} />
      </CardContent>
    </Card>
  )
}
