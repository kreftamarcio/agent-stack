import type { Metadata } from "next"
import { requireOrg } from "@/lib/org/session"
import { listLeads } from "@/lib/leads/store"
import { IDEAL_CUSTOMER_PROFILE } from "@/lib/leads/ceo-icp"
import { isVectorConfigured } from "@/lib/leads/vector"
import { isEnrichmentConfigured } from "@/lib/leads/enrichment"
import { LeadIntakeForm } from "@/components/leads/lead-intake-form"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export const metadata: Metadata = {
  title: "Leads | TACOCLIP",
}

export const dynamic = "force-dynamic"

export default async function LeadsPage() {
  const ctx = await requireOrg()
  let rows: Awaited<ReturnType<typeof listLeads>> = []
  let dbError: string | null = null
  try {
    rows = await listLeads(ctx.organizationId)
  } catch (e) {
    dbError =
      "Tabela agency_leads ainda não existe. Rode drizzle/0002_agency_leads.sql no Neon."
    console.error(e)
  }

  const qualified = rows.filter((r) => r.status === "qualified")
  const discarded = rows.filter((r) => r.status === "discarded")

  return (
    <div className="space-y-4">
      <div>
        <p className="mc-panel-meta mb-1">Agência</p>
        <h1 className="text-[22px] font-medium tracking-tight text-foreground">
          Leads
        </h1>
        <p className="mt-0.5 text-[12px] text-muted-foreground">
          Pipeline multi-agente: CEO/ICP → Verificador → Vector{" "}
          <code className="font-mono text-[11px] text-primary">tacoclip</code> →
          Enrich só se valer.
        </p>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-[4px] border-border shadow-none">
          <CardHeader className="pb-1 pt-3">
            <CardTitle className="text-[11px] font-medium text-muted-foreground">
              ICP match mínimo
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-3 font-mono text-[28px] font-medium tabular-nums text-foreground">
            {IDEAL_CUSTOMER_PROFILE.minMatchScore}+
          </CardContent>
        </Card>
        <Card className="rounded-[4px] border-border shadow-none">
          <CardHeader className="pb-1 pt-3">
            <CardTitle className="text-[11px] font-medium text-muted-foreground">
              Qualificados
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-3 font-mono text-[28px] font-medium tabular-nums text-primary">
            {qualified.length}
          </CardContent>
        </Card>
        <Card className="rounded-[4px] border-border shadow-none">
          <CardHeader className="pb-1 pt-3">
            <CardTitle className="text-[11px] font-medium text-muted-foreground">
              Descartados
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-3 font-mono text-[28px] font-medium tabular-nums text-foreground">
            {discarded.length}
          </CardContent>
        </Card>
        <Card className="rounded-[4px] border-border shadow-none">
          <CardHeader className="pb-1 pt-3">
            <CardTitle className="text-[11px] font-medium text-muted-foreground">
              Integrações
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-1 pb-3">
            <Badge
              variant={isVectorConfigured() ? "default" : "secondary"}
              className="rounded-[2px] font-mono text-[10px]"
            >
              Vector {isVectorConfigured() ? "ON" : "heurística"}
            </Badge>
            <Badge
              variant={isEnrichmentConfigured() ? "default" : "secondary"}
              className="rounded-[2px] font-mono text-[10px]"
            >
              RapidAPI {isEnrichmentConfigured() ? "ON" : "OFF"}
            </Badge>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-[4px] border-border shadow-none">
        <CardHeader className="border-b border-border py-3">
          <CardTitle className="text-[13px] font-medium">ICP 2026 (CEO)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 pt-3 text-[12px] text-muted-foreground">
          <p>{IDEAL_CUSTOMER_PROFILE.description}</p>
          <p>
            Faturamento R${" "}
            {(IDEAL_CUSTOMER_PROFILE.revenueMin / 1_000_000).toFixed(0)}M–
            {(IDEAL_CUSTOMER_PROFILE.revenueMax / 1_000_000).toFixed(0)}M · Time
            marketing {IDEAL_CUSTOMER_PROFILE.teamSize.min}–
            {IDEAL_CUSTOMER_PROFILE.teamSize.max}
          </p>
        </CardContent>
      </Card>

      <Card className="rounded-[4px] border-border shadow-none">
        <CardHeader className="border-b border-border py-3">
          <CardTitle className="text-[13px] font-medium">Ingestão</CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <LeadIntakeForm />
        </CardContent>
      </Card>

      {dbError && (
        <p className="text-[12px] text-foreground">{dbError}</p>
      )}

      <div className="overflow-hidden rounded-[4px] border border-border bg-card">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-border bg-muted">
            <tr>
              <th className="px-4 py-2.5 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Nome
              </th>
              <th className="px-4 py-2.5 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Empresa
              </th>
              <th className="px-4 py-2.5 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Status
              </th>
              <th className="px-4 py-2.5 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Score
              </th>
              <th className="px-4 py-2.5 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Motivos
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr
                key={r.id}
                className="border-t border-border transition-colors hover:bg-muted/80"
              >
                <td className="px-4 py-2.5">
                  <div className="font-medium text-foreground">{r.name}</div>
                  <div className="text-[11px] text-muted-foreground">{r.title}</div>
                </td>
                <td className="px-4 py-2.5">
                  <div className="text-foreground">{r.company}</div>
                  <div className="text-[11px] text-muted-foreground">{r.industry}</div>
                </td>
                <td className="px-4 py-2.5">
                  <Badge
                    variant={r.status === "qualified" ? "default" : "secondary"}
                  >
                    {r.status}
                  </Badge>
                </td>
                <td className="px-4 py-3 font-mono text-xs">
                  {r.finalScore ?? "—"}
                  {r.enriched ? " · enrich" : ""}
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground max-w-xs truncate">
                  {(r.reasons as string[] | null)?.join(" · ") ?? "—"}
                </td>
              </tr>
            ))}
            {!rows.length && !dbError && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                  Nenhum lead processado ainda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
