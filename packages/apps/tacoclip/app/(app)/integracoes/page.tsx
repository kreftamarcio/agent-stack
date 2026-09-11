import type { Metadata } from "next"
import { Suspense } from "react"
import { requireOrg } from "@/lib/org/session"
import { getGoogleAccountStatus } from "@/lib/drive/oauth"
import { DriveConnectCard } from "@/components/drive/drive-connect-card"
import { DriveSecurityPanel } from "@/components/drive/drive-security-panel"
import { IntegrationsStatusPanel } from "@/components/integrations/integrations-status-panel"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { can } from "@/lib/auth/permissions"
import { probeAllIntegrations } from "@/lib/integrations/probe"
import { getApiHealth, getApiHealthSummary } from "@/lib/communication/api-health"

export const metadata: Metadata = {
  title: "Integrações | TACOCLIP",
}

export const dynamic = "force-dynamic"
/** Probe de APIs pode demorar no cold start Vercel. */
export const maxDuration = 60

export default async function IntegracoesPage() {
  const ctx = await requireOrg()
  const [drive, report] = await Promise.all([
    getGoogleAccountStatus(ctx.organizationId),
    probeAllIntegrations({ organizationId: ctx.organizationId }).catch(
      (): Awaited<ReturnType<typeof probeAllIntegrations>> => ({
        ok: false,
        status: "critical",
        rows: [
          {
            id: "probe",
            name: "Probe",
            group: "core",
            status: "error",
            required: true,
            detail: "Falha ao executar probes",
          },
        ],
        summary: { ok: 0, degraded: 0, error: 1, off: 0, action: 0 },
        ts: new Date().toISOString(),
      }),
    ),
  ])
  const isDriveAdmin = can.manageDrive(ctx.role)
  const apiHealth = getApiHealth()
  const apiSummary = getApiHealthSummary(apiHealth)

  return (
    <div className="space-y-4">
      <div>
        <p className="mc-panel-meta mb-1">Sistema</p>
        <h1 className="text-[22px] font-medium tracking-tight text-foreground">
          Integrações
        </h1>
        <p className="mt-0.5 max-w-2xl text-[12px] text-muted-foreground">
          Diagnóstico live de APIs + Google Drive TACO (multi-tenant). Só{" "}
          {isDriveAdmin ? (
            <strong className="text-foreground">você (admin)</strong>
          ) : (
            <strong className="text-foreground">admin/owner</strong>
          )}{" "}
          conecta o Drive; agentes usam tokens cifrados por organização.
        </p>
      </div>

      <IntegrationsStatusPanel report={report} />


      <Card className="rounded-[4px] border-border shadow-none">
        <CardHeader className="border-b border-border py-3">
          <CardTitle className="text-[13px] font-medium">
            APIs críticas para eficiência em clipping e conversões
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 p-4">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-[4px] border border-border p-3">
              <p className="text-[11px] text-muted-foreground">APIs configuradas</p>
              <p className="mt-1 text-xl font-semibold">{apiSummary.configured}/{apiSummary.total}</p>
            </div>
            <div className="rounded-[4px] border border-border p-3">
              <p className="text-[11px] text-muted-foreground">Clipagem</p>
              <p className={apiSummary.readyForClipping ? "mt-1 text-xl font-semibold text-primary" : "mt-1 text-xl font-semibold text-muted-foreground"}>
                {apiSummary.readyForClipping ? "pronta" : "pendente"}
              </p>
            </div>
            <div className="rounded-[4px] border border-border p-3">
              <p className="text-[11px] text-muted-foreground">MVP free-tier</p>
              <p className={apiSummary.readyForClipping && apiSummary.readyForConversions ? "mt-1 text-xl font-semibold text-primary" : "mt-1 text-xl font-semibold text-muted-foreground"}>
                {apiSummary.readyForClipping && apiSummary.readyForConversions ? "pronto" : "pendente"}
              </p>
            </div>
          </div>
          <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
            {apiHealth.map((api) => (
              <div key={api.id} className="rounded-[4px] border border-border p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[13px] font-medium text-foreground">{api.label}</p>
                  <Badge variant="outline" className={api.configured ? "border-primary/40 text-primary" : "text-muted-foreground"}>
                    {api.configured ? "configurada" : api.criticality === "scale" ? "escala" : "pendente"}
                  </Badge>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">{api.purpose}</p>
                {!api.configured && (
                  <p className="mt-2 text-[11px] text-muted-foreground">Falta: {api.missingEnv.join(", ")}</p>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>


      <DriveSecurityPanel status={drive} />

      <Suspense
        fallback={
          <p className="text-[12px] text-muted-foreground">Carregando Drive…</p>
        }
      >
        <DriveConnectCard initial={drive} />
      </Suspense>

      <Card className="rounded-[4px] border-border shadow-none">
        <CardHeader className="border-b border-border py-3">
          <CardTitle className="text-[13px] font-medium">
            Roadmap de integrações
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-0 divide-y divide-border p-0 text-[13px]">
          <div className="flex items-center justify-between gap-2 px-4 py-3">
            <span className="text-foreground">
              Google Drive OAuth + sync + agentes
            </span>
            <Badge
              variant={drive.connected ? "default" : "outline"}
              className="rounded-[2px] font-mono text-[10px]"
            >
              {drive.connected
                ? drive.scopesOk
                  ? "Protegido · ativo"
                  : "Conectado · escopos incompletos"
                : "Aguardando auth"}
            </Badge>
          </div>
          <div className="flex items-center justify-between gap-2 px-4 py-3">
            <span className="text-foreground">Resend + React Email</span>
            <Badge
              variant="outline"
              className="rounded-[2px] border-border font-mono text-[10px] text-muted-foreground"
            >
              Épico C
            </Badge>
          </div>
          <div className="flex items-center justify-between gap-2 px-4 py-3">
            <span className="text-foreground">QStash automações</span>
            <Badge
              variant="outline"
              className="rounded-[2px] border-border font-mono text-[10px] text-muted-foreground"
            >
              Épico C2
            </Badge>
          </div>
          <div className="flex items-center justify-between gap-2 px-4 py-3">
            <span className="text-foreground">WhatsApp Cloud API</span>
            <Badge
              variant="outline"
              className="rounded-[2px] border-border font-mono text-[10px] text-muted-foreground"
            >
              Épico D
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
