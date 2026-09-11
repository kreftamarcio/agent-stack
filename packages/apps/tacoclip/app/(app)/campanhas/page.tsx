import type { Metadata } from "next"
import { createCampaignDraftFromForm, getCampaigns } from "@/app/actions/communication"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { formatDateSC } from "@/lib/timezone"

export const metadata: Metadata = { title: "Campanhas | TACOCLIP" }

export default async function CampaignsPage() {
  const campaigns = await getCampaigns()
  return (
    <div className="space-y-4">
      <div>
        <p className="mc-panel-meta mb-1">Mailing & releases</p>
        <h1 className="text-[22px] font-medium tracking-tight text-foreground">Campanhas</h1>
        <p className="mt-0.5 text-[12px] text-muted-foreground">Rascunhos de releases, agendamento e base para telemetria de abertura/clique/bounce.</p>
      </div>

      <Card className="rounded-[4px] border-border bg-card shadow-none">
        <CardHeader className="border-b border-border pb-3"><CardTitle className="text-[13px] font-medium">Criar release</CardTitle></CardHeader>
        <CardContent className="pt-4">
          <form action={createCampaignDraftFromForm} className="grid gap-3">
            <div className="grid gap-3 md:grid-cols-3">
              <Field name="title" label="Nome interno" placeholder="Release lançamento cliente X" />
              <Field name="subject" label="Assunto do e-mail" placeholder="Sugestão de pauta: ..." />
              <Field name="scheduledAt" label="Agendar em" placeholder="2026-07-24T09:00" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="htmlBody">HTML / corpo do release</Label>
              <textarea id="htmlBody" name="htmlBody" rows={8} className="w-full rounded-[4px] border border-input bg-background p-3 text-sm" placeholder="Cole o texto ou HTML do release. O tracking será aplicado no envio." />
            </div>
            <Button className="w-fit rounded-[4px]">Salvar campanha</Button>
          </form>
        </CardContent>
      </Card>

      <Card className="rounded-[4px] border-border bg-card shadow-none">
        <CardHeader className="border-b border-border pb-3"><CardTitle className="text-[13px] font-medium">Campanhas ({campaigns.length})</CardTitle></CardHeader>
        <CardContent className="p-0">
          {campaigns.length === 0 ? <Empty text="Nenhuma campanha ainda. Crie o primeiro release para iniciar o funil de mailing." /> : (
            <div className="divide-y divide-border">
              {campaigns.map((c) => (
                <div key={c.id} className="grid gap-2 p-4 md:grid-cols-[1fr_1fr_160px]">
                  <div><p className="text-[13px] font-medium">{c.title}</p><p className="text-[11px] text-muted-foreground">{c.subject}</p></div>
                  <p className="text-[12px] text-muted-foreground">Criada em {formatDateSC(c.createdAt)}</p>
                  <Badge variant="outline" className="h-fit w-fit text-[10px]">{c.status}</Badge>
                </div>
              ))}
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
