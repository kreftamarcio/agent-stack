"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Award, AlertTriangle, Filter, Megaphone, Newspaper, Search, TrendingUp, Users } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import {
  createClippingMonitor,
  materializeMonitorClippingsFromForm,
  type CommunicationDashboardData,
} from "@/app/actions/communication"
import {
  COMMUNICATION_MODULES,
  communicationModuleStatusLabel,
} from "@/lib/communication/modules"
import { VERCEL_PRO_CAPABILITIES } from "@/lib/communication/vercel-pro"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

function brl(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value)
}

function sentimentLabel(value: string) {
  if (value === "positive") return "Positivo"
  if (value === "negative") return "Negativo"
  return "Neutro"
}

export function Clipping360Dashboard({ data }: { data: CommunicationDashboardData }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [name, setName] = useState("")
  const [booleanQuery, setBooleanQuery] = useState("")
  const [message, setMessage] = useState<string | null>(null)

  function submitMonitor() {
    setMessage(null)
    startTransition(async () => {
      try {
        await createClippingMonitor({
          name,
          booleanQuery,
          notifyEmail: true,
          notifyWhatsapp: false,
        })
        setName("")
        setBooleanQuery("")
        setMessage("Monitor criado. A próxima coleta poderá cruzar notícias com essa query.")
        router.refresh()
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Falha ao criar monitor.")
      }
    })
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mc-panel-meta mb-1">Comunicação 360</p>
          <h1 className="text-[22px] font-medium tracking-tight text-foreground">
            Monitoramento & Clipping
          </h1>
          <p className="mt-0.5 text-[12px] text-muted-foreground">
            Feed de menções, AVE estimado, sentimento, CRM de imprensa e telemetria.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <form action={materializeMonitorClippingsFromForm}>
            <Button variant="outline" className="h-8 rounded-[4px] text-[12px]">
              Cruzar monitores
            </Button>
          </form>
          <Badge variant="outline" className="rounded-[4px] border-primary/40 text-primary">
            Stack real: Next + Drizzle + Better Auth
          </Badge>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <Card className="rounded-[4px] border-border bg-card shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-[13px] font-medium">
              <TrendingUp className="size-4 text-primary" /> AVE estimado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{brl(data.stats.totalAveBrl)}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">Valoração operacional das menções salvas</p>
          </CardContent>
        </Card>
        <Card className="rounded-[4px] border-border bg-card shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-[13px] font-medium">
              <Award className="size-4 text-primary" /> Sentimento positivo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{data.stats.positivePct}%</p>
            <p className="mt-1 text-[11px] text-muted-foreground">Sobre {data.stats.clippings} clipping(s)</p>
          </CardContent>
        </Card>
        <Card className="rounded-[4px] border-border bg-card shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-[13px] font-medium">
              <AlertTriangle className="size-4 text-primary" /> Alertas de crise
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{data.stats.crisisAlerts}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">Negativos com alta qualidade editorial</p>
          </CardContent>
        </Card>
      </div>


      <Card className="rounded-[4px] border-border bg-card shadow-none">
        <CardHeader className="border-b border-border pb-3">
          <CardTitle className="text-[13px] font-medium">Autenticação das APIs críticas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 pt-4">
          <div className="grid gap-3 md:grid-cols-3">
            <ApiReadiness label="Clipagem jornalística" ready={data.stats.readyForClipping} />
            <ApiReadiness label="MVP free-tier" ready={data.stats.readyForClipping && data.stats.readyForConversions} />
            <ApiReadiness label="Escala premium" ready={data.stats.scaleReady} />
            <div className="rounded-[4px] border border-border p-3">
              <p className="text-[11px] text-muted-foreground">Críticas configuradas</p>
              <p className="mt-1 text-xl font-semibold">
                {data.stats.criticalApisConfigured}/{data.stats.criticalApisTotal}
              </p>
            </div>
          </div>
          <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
            {data.apiHealth.map((api) => (
              <div key={api.id} className="rounded-[4px] border border-border p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[13px] font-medium text-foreground">{api.label}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">{api.purpose}</p>
                  </div>
                  <Badge variant="outline" className={api.configured ? "border-primary/40 text-primary" : api.criticality === "scale" ? "text-muted-foreground" : "text-muted-foreground"}>
                    {api.configured ? "configurada" : api.criticality === "scale" ? "escala" : "pendente"}
                  </Badge>
                </div>
                {!api.configured && (
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    Falta: {api.missingEnv.join(", ")}
                  </p>
                )}
                <p className="mt-2 border-t border-border pt-2 text-[11px] text-muted-foreground">
                  Próximo: {api.nextStep}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Metric icon={Search} label="Monitores" value={data.stats.monitors} />
        <Metric icon={Users} label="Contatos imprensa" value={data.stats.contacts} />
        <Metric icon={Users} label="Listas" value={data.stats.pressLists} />
        <Metric icon={Megaphone} label="Campanhas" value={data.stats.campaigns} />
        <Metric icon={TrendingUp} label="Eventos tracking" value={data.stats.dispatchesTracked} />
        <Metric icon={Newspaper} label="Relatórios" value={data.stats.reports} />
      </div>

      <Card className="rounded-[4px] border-border bg-card shadow-none">
        <CardHeader className="border-b border-border pb-3">
          <CardTitle className="flex items-center gap-2 text-[13px] font-medium">
            <Filter className="size-4 text-primary" /> Criar monitor booleano
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 pt-4 md:grid-cols-[240px_1fr_auto]">
          <div className="space-y-1.5">
            <Label htmlFor="monitor-name">Nome</Label>
            <Input id="monitor-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Cliente / crise / tema" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="monitor-query">Query booleana</Label>
            <Input
              id="monitor-query"
              value={booleanQuery}
              onChange={(e) => setBooleanQuery(e.target.value)}
              placeholder='("Cliente" OR "Produto") NOT "Ruído"'
            />
          </div>
          <Button className="self-end rounded-[4px]" disabled={pending || name.length < 2 || booleanQuery.length < 2} onClick={submitMonitor}>
            {pending ? "Criando…" : "Criar"}
          </Button>
          {message && <p className="md:col-span-3 text-[12px] text-muted-foreground">{message}</p>}
        </CardContent>
      </Card>

      <Card className="rounded-[4px] border-border bg-card shadow-none">
        <CardHeader className="border-b border-border pb-3">
          <CardTitle className="text-[13px] font-medium">Vercel Pro-first: infraestrutura da demo</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 pt-4 md:grid-cols-2 xl:grid-cols-3">
          {VERCEL_PRO_CAPABILITIES.map((capability) => (
            <div key={capability.id} className="rounded-[4px] border border-border p-3">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[13px] font-medium text-foreground">{capability.label}</p>
                <Badge variant="outline" className={capability.status === "active" ? "border-primary/40 text-primary" : "text-muted-foreground"}>
                  {capability.status === "active" ? "ativo" : capability.status === "recommended" ? "recomendado" : "escala"}
                </Badge>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">{capability.purpose}</p>
              <p className="mt-2 border-t border-border pt-2 text-[11px] leading-relaxed text-muted-foreground">
                Próximo: {capability.nextStep}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="rounded-[4px] border-border bg-card shadow-none">
        <CardHeader className="border-b border-border pb-3">
          <CardTitle className="text-[13px] font-medium">Blueprint Comunique-se 360 adaptado ao Tacoclip</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 pt-4 md:grid-cols-2 xl:grid-cols-3">
          {COMMUNICATION_MODULES.map((module) => (
            <div key={module.id} className="rounded-[4px] border border-border p-3">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[13px] font-medium text-foreground">{module.title}</p>
                <Badge variant="outline" className="shrink-0 text-[10px]">
                  {communicationModuleStatusLabel(module.status)}
                </Badge>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
                {module.description}
              </p>
              <p className="mt-2 border-t border-border pt-2 text-[11px] leading-relaxed text-muted-foreground">
                Próximo: {module.nextStep}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-3 lg:grid-cols-[1fr_360px]">
        <Card className="rounded-[4px] border-border bg-card shadow-none">
          <CardHeader className="border-b border-border pb-3">
            <CardTitle className="text-[13px] font-medium">Últimos clippings</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {data.recentClippings.length === 0 ? (
              <EmptyState text="Nenhum clipping salvo ainda. Crie um monitor e rode a coleta para preencher esta visão." />
            ) : (
              <div className="divide-y divide-border">
                {data.recentClippings.map((item) => (
                  <a key={item.id} href={item.url} target="_blank" rel="noreferrer" className="block p-4 hover:bg-muted/40">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[13px] font-medium text-foreground line-clamp-2">{item.title}</p>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          {item.mediaOutlet} · {item.mediumType} · {new Date(item.publishedAt).toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge variant="outline" className="text-[10px]">{sentimentLabel(item.sentiment)}</Badge>
                        <p className="mt-1 text-[11px] text-primary">{brl(item.aveValueBrl)}</p>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-[4px] border-border bg-card shadow-none">
          <CardHeader className="border-b border-border pb-3">
            <CardTitle className="text-[13px] font-medium">Monitores ativos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-4">
            {data.monitors.length === 0 ? (
              <EmptyState text="Crie seu primeiro monitor para acompanhar cliente, marca, produto ou crise." />
            ) : (
              data.monitors.map((monitor) => (
                <div key={monitor.id} className="rounded-[4px] border border-border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[13px] font-medium">{monitor.name}</p>
                    <Badge variant="outline" className="text-[10px]">{monitor.status}</Badge>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-muted-foreground">{monitor.booleanQuery}</p>
                  <p className="mt-1 text-[10px] text-muted-foreground">Busca: {monitor.queryPreview}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function ApiReadiness({ label, ready }: { label: string; ready: boolean }) {
  return (
    <div className="rounded-[4px] border border-border p-3">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className={ready ? "mt-1 text-xl font-semibold text-primary" : "mt-1 text-xl font-semibold text-muted-foreground"}>
        {ready ? "pronta" : "pendente"}
      </p>
    </div>
  )
}

function Metric({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: number }) {
  return (
    <Card className="rounded-[4px] border-border bg-card shadow-none">
      <CardContent className="flex items-center gap-3 p-4">
        <Icon className="size-4 text-primary" />
        <div>
          <p className="text-xl font-semibold">{value.toLocaleString("pt-BR")}</p>
          <p className="text-[11px] text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function EmptyState({ text }: { text: string }) {
  return <p className="p-6 text-center text-[12px] text-muted-foreground">{text}</p>
}
