import type { Metadata } from "next"
import { createCommunicationReportFromForm, getCommunicationReports } from "@/app/actions/communication"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { formatDateSC } from "@/lib/timezone"

export const metadata: Metadata = { title: "Relatórios | TACOCLIP" }

export default async function ReportsPage() {
  const reports = await getCommunicationReports()
  return (
    <div className="space-y-4">
      <div>
        <p className="mc-panel-meta mb-1">BI & entrega ao cliente</p>
        <h1 className="text-[22px] font-medium tracking-tight text-foreground">Relatórios & Analytics</h1>
        <p className="mt-0.5 text-[12px] text-muted-foreground">Gere snapshots por período com clipping, sentimento e AVE estimado.</p>
      </div>

      <Card className="rounded-[4px] border-border bg-card shadow-none">
        <CardHeader className="border-b border-border pb-3"><CardTitle className="text-[13px] font-medium">Novo relatório</CardTitle></CardHeader>
        <CardContent className="pt-4">
          <form action={createCommunicationReportFromForm} className="grid gap-3 md:grid-cols-[1fr_180px_180px_auto]">
            <Field name="title" label="Título" placeholder="Relatório mensal — Cliente X" />
            <Field name="startDate" label="Início" placeholder="2026-07-01" />
            <Field name="endDate" label="Fim" placeholder="2026-07-31" />
            <Button className="self-end rounded-[4px]">Gerar snapshot</Button>
          </form>
        </CardContent>
      </Card>

      <Card className="rounded-[4px] border-border bg-card shadow-none">
        <CardHeader className="border-b border-border pb-3"><CardTitle className="text-[13px] font-medium">Relatórios ({reports.length})</CardTitle></CardHeader>
        <CardContent className="p-0">
          {reports.length === 0 ? <Empty text="Nenhum relatório gerado ainda. Gere um snapshot depois de materializar clippings." /> : (
            <div className="divide-y divide-border">
              {reports.map((r) => {
                const metrics = r.metrics as { total?: number; aveValueBrl?: number; positive?: number; negative?: number }
                return (
                  <div key={r.id} className="grid gap-2 p-4 md:grid-cols-[1fr_220px_180px]">
                    <div><p className="text-[13px] font-medium">{r.title}</p><p className="text-[11px] text-muted-foreground">{formatDateSC(r.startDate)} — {formatDateSC(r.endDate)}</p></div>
                    <p className="text-[12px] text-muted-foreground">{metrics.total ?? 0} menções · R$ {(metrics.aveValueBrl ?? 0).toLocaleString("pt-BR")}</p>
                    <Badge variant="outline" className="h-fit w-fit text-[10px]">snapshot</Badge>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function Field({ name, label, placeholder }: { name: string; label: string; placeholder: string }) {
  return <div className="space-y-1.5"><Label htmlFor={name}>{label}</Label><Input id={name} name={name} placeholder={placeholder} /></div>
}
function Empty({ text }: { text: string }) { return <p className="p-6 text-center text-[12px] text-muted-foreground">{text}</p> }
