"use client"

import useSWR from "swr"
import {
  getSources,
  getIngestLogs,
  approveSource,
  ignoreSource,
} from "@/app/actions/admin"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { vehicleKind, formatDate, REGION_LABELS, SOURCE_STATUS_LABELS } from "@/lib/labels"
import { cn } from "@/lib/utils"
import { Check, EyeOff } from "lucide-react"

const STATUS_STYLES: Record<string, string> = {
  active: "bg-[rgba(255,153,0,0.14)] text-primary border-primary/40",
  error: "bg-muted text-foreground border-border",
  discovered: "bg-[rgba(255,153,0,0.08)] text-primary border-primary/30",
  unsupported: "bg-muted text-muted-foreground border-border",
  ignored: "bg-muted text-muted-foreground border-border",
}

export function SourcesView() {
  const { data: sources, mutate: mutateSources } = useSWR("sources", getSources)
  const { data: logs } = useSWR("ingest-logs", getIngestLogs)

  const discovered = (sources ?? []).filter((s) => s.status === "discovered")
  const catalog = (sources ?? []).filter((s) => s.status !== "discovered")

  async function handleApprove(id: number) {
    await approveSource(id)
    await mutateSources()
  }

  async function handleIgnore(id: number) {
    await ignoreSource(id)
    await mutateSources()
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <div>
        <p className="mc-panel-meta mb-1">Sistema</p>
        <h1 className="text-[22px] font-medium tracking-tight text-foreground text-balance">
          Fontes monitoradas
        </h1>
        <p className="mt-0.5 text-[12px] text-muted-foreground text-pretty">
          Catálogo de veículos de Santa Catarina, status de coleta e novas fontes
          descobertas automaticamente pelo Google News.
        </p>
      </div>

      <Tabs defaultValue="catalogo">
        <TabsList className="h-9 rounded-[4px] border border-border bg-muted p-0.5">
          <TabsTrigger
            value="catalogo"
            className="rounded-[3px] text-[12px] data-[state=active]:bg-[rgba(255,153,0,0.14)] data-[state=active]:text-primary"
          >
            Catálogo ({catalog.length})
          </TabsTrigger>
          <TabsTrigger
            value="descobertas"
            className="rounded-[3px] text-[12px] data-[state=active]:bg-[rgba(255,153,0,0.14)] data-[state=active]:text-primary"
          >
            Descobertas ({discovered.length})
          </TabsTrigger>
          <TabsTrigger
            value="logs"
            className="rounded-[3px] text-[12px] data-[state=active]:bg-[rgba(255,153,0,0.14)] data-[state=active]:text-primary"
          >
            Logs de coleta
          </TabsTrigger>
        </TabsList>

        <TabsContent value="catalogo" className="mt-3">
          {!sources ? (
            <Skeleton className="h-64 w-full rounded-[4px]" />
          ) : (
            <div className="overflow-x-auto rounded-[4px] border border-border bg-card">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Veículo
                    </TableHead>
                    <TableHead className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Tipo
                    </TableHead>
                    <TableHead className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Região
                    </TableHead>
                    <TableHead className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Status
                    </TableHead>
                    <TableHead className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Última coleta
                    </TableHead>
                    <TableHead className="text-right font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Artigos
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {catalog.map((s) => (
                    <TableRow key={s.id} className="border-border hover:bg-muted/70">
                      <TableCell>
                        <div className="font-medium text-foreground">{s.name}</div>
                        {s.domain && (
                          <div className="font-mono text-[11px] text-muted-foreground">
                            {s.domain}
                          </div>
                        )}
                        {s.lastError && s.status === "error" && (
                          <div className="mt-0.5 max-w-md truncate text-[11px] text-foreground/80">
                            {s.lastError}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {vehicleKind({
                          type: s.type,
                          name: s.name,
                          isColumnist: s.isColumnist,
                        })}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {REGION_LABELS[s.region] ?? s.region}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={cn(STATUS_STYLES[s.status] ?? "")}
                        >
                          {SOURCE_STATUS_LABELS[s.status] ?? s.status}
                        </Badge>
                        {s.statusReason && s.status === "unsupported" && (
                          <div className="mt-0.5 max-w-xs text-xs text-muted-foreground">
                            {s.statusReason}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDate(s.lastFetchedAt ? s.lastFetchedAt.toString() : null)}
                      </TableCell>
                      <TableCell className="text-right font-medium text-foreground">
                        {s.articleCount}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        <TabsContent value="descobertas" className="mt-3">
          {discovered.length === 0 ? (
            <div className="rounded-[4px] border border-dashed border-border bg-card px-6 py-12 text-center">
              <p className="font-mono text-[10px] uppercase tracking-wider text-primary">
                Vazio
              </p>
              <p className="mt-1 font-medium text-foreground">
                Nenhuma fonte descoberta ainda
              </p>
              <p className="mt-1 text-[12px] text-muted-foreground text-pretty">
                Quando a coleta do Google News encontrar domínios novos com 3 ou mais
                menções, eles aparecem aqui para sua aprovação.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {discovered.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-border bg-card p-3"
                >
                  <div>
                    <p className="font-medium text-foreground">{s.domain ?? s.name}</p>
                    <p className="text-[12px] text-muted-foreground">
                      {s.statusReason ?? "Descoberta via Google News"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      className="h-8 rounded-[4px] text-[12px]"
                      onClick={() => handleApprove(s.id)}
                    >
                      <Check className="size-3.5" aria-hidden="true" />
                      Aprovar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 rounded-[4px] border-border bg-transparent text-[12px]"
                      onClick={() => handleIgnore(s.id)}
                    >
                      <EyeOff className="size-3.5" aria-hidden="true" />
                      Ignorar
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="logs" className="mt-3">
          {!logs ? (
            <Skeleton className="h-64 w-full rounded-[4px]" />
          ) : logs.length === 0 ? (
            <div className="rounded-[4px] border border-dashed border-border bg-card px-6 py-12 text-center">
              <p className="font-mono text-[10px] uppercase tracking-wider text-primary">
                Vazio
              </p>
              <p className="mt-1 font-medium text-foreground">Nenhuma coleta registrada</p>
              <p className="mt-1 text-[12px] text-muted-foreground">
                Use o botão &quot;Atualizar agora&quot; no feed para disparar a primeira coleta.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-[4px] border border-border bg-card">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Quando
                    </TableHead>
                    <TableHead className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Fonte
                    </TableHead>
                    <TableHead className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Status
                    </TableHead>
                    <TableHead className="text-right font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Encontrados
                    </TableHead>
                    <TableHead className="text-right font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Novos
                    </TableHead>
                    <TableHead className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Mensagem
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logs.map((log) => (
                    <TableRow key={log.id} className="border-border hover:bg-muted/70">
                      <TableCell className="whitespace-nowrap font-mono text-[11px] text-muted-foreground">
                        {formatDate(log.createdAt)}
                      </TableCell>
                      <TableCell className="text-foreground">
                        {log.sourceName ?? "—"}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={cn(
                            log.status === "ok"
                              ? STATUS_STYLES.active
                              : STATUS_STYLES.error,
                          )}
                        >
                          {log.status === "ok" ? "OK" : "Erro"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {log.articlesFound}
                      </TableCell>
                      <TableCell className="text-right font-medium text-foreground">
                        {log.articlesNew}
                      </TableCell>
                      <TableCell className="max-w-md truncate text-muted-foreground">
                        {log.message ?? "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
