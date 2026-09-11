/**
 * TACO OS — Tarefas.
 *
 * A keystone da especificação: "esse banco alimenta praticamente todo o
 * sistema". Uma linha = uma ação executável.
 *
 * Regras de honestidade visual aplicadas:
 *  · vazio é DECLARADO, não "—" (diz o que falta e o que isso custa)
 *  · métrica sempre traz janela e fuso
 *  · se a migração 0008 não foi aplicada, a tela diz o que fazer em vez
 *    de estourar 500
 */
import Link from "next/link"
import { requireOrg } from "@/lib/org/session"
import {
  getIndicators,
  listTasks,
  tacoOsReady,
  type TaskFilter,
} from "@/lib/taco-os/queries"

export const dynamic = "force-dynamic"

const FILTROS: { key: TaskFilter; label: string }[] = [
  { key: "hoje", label: "Hoje" },
  { key: "semana", label: "Esta semana" },
  { key: "atrasadas", label: "Atrasadas" },
  { key: "abertas", label: "Abertas" },
  { key: "todas", label: "Todas" },
]

const AREA_LABEL: Record<string, string> = {
  comunicacao: "Comunicação",
  design: "Design",
  audiovisual: "Audiovisual",
  site: "Site",
  redes: "Redes",
  imprensa: "Imprensa",
  evento: "Evento",
  producao: "Produção",
  admin: "Admin",
}

const STATUS_LABEL: Record<string, string> = {
  backlog: "Backlog",
  doing: "Em produção",
  review: "Revisão",
  approval: "Aprovação",
  done: "Concluída",
  blocked: "Bloqueada",
}

function fmtDate(d: Date | null): string {
  if (!d) return ""
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "America/Sao_Paulo",
  }).format(d)
}

function isLate(d: Date | null, status: string): boolean {
  if (!d || status === "done") return false
  return d.getTime() < Date.now()
}

export default async function TarefasPage({
  searchParams,
}: {
  searchParams: Promise<{ f?: string }>
}) {
  const { organizationId } = await requireOrg()
  const sp = await searchParams
  const filtro = (FILTROS.find((f) => f.key === sp.f)?.key ?? "abertas") as TaskFilter

  const pronto = await tacoOsReady()

  if (!pronto) {
    return (
      <div className="mc-page">
        <p className="mc-crumb">Operação · TACO OS</p>
        <h1 className="mt-1 text-[26px] font-bold tracking-tight">Tarefas</h1>
        <div className="mc-panel mt-6 border-l-2 border-l-primary p-5">
          <h2 className="text-[15px] font-bold">Migração 0008 ainda não aplicada</h2>
          <p className="mt-2 max-w-[62ch] text-[13px] text-muted-foreground">
            As tabelas do TACO OS (<code className="font-mono">taco_tasks</code>,{" "}
            <code className="font-mono">taco_editorial</code>,{" "}
            <code className="font-mono">taco_production</code>,{" "}
            <code className="font-mono">taco_releases</code>,{" "}
            <code className="font-mono">taco_site_pages</code>) não existem no banco.
            O código está no ar, mas o schema precisa ser criado uma vez.
          </p>
          <div className="mt-4 rounded-[4px] bg-muted p-3 font-mono text-[12px]">
            <div className="text-muted-foreground">1. Confira o que falta (não grava nada):</div>
            <div>GET /api/admin/taco-os</div>
            <div className="mt-2 text-muted-foreground">2. Aplique:</div>
            <div>POST /api/admin/taco-os?migrate=1</div>
          </div>
          <Link
            href="/api/admin/taco-os"
            className="mt-4 inline-block rounded-[4px] border border-input px-3 py-1.5 text-[12.5px] font-semibold hover:border-muted-foreground"
          >
            Ver status da migração
          </Link>
        </div>
      </div>
    )
  }

  const [ind, tarefas] = await Promise.all([
    getIndicators(organizationId),
    listTasks(organizationId, filtro),
  ])

  return (
    <div className="mc-page mc-fade">
      <p className="mc-crumb">Operação · TACO OS</p>
      <h1 className="mt-1 text-[26px] font-bold tracking-tight">Tarefas</h1>
      <p className="mt-1 text-[13.5px] text-muted-foreground">
        A base que alimenta Comando, Produção e Dashboard. Uma linha = uma tarefa.
      </p>

      {/* Indicadores — cada um com janela declarada */}
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="mc-panel p-4">
          <p className="mc-panel-meta">Hoje</p>
          <p className="mc-metric mt-2">{ind.hoje}</p>
          <p className="mc-label font-mono text-[9px] uppercase tracking-[0.1em]">
            Vencem hoje · America/Sao_Paulo
          </p>
        </div>
        <div className="mc-panel p-4">
          <p className="mc-panel-meta">Esta semana</p>
          <p className="mc-metric mt-2">{ind.semana}</p>
          <p className="mc-label font-mono text-[9px] uppercase tracking-[0.1em]">
            Próximos 7 dias
          </p>
        </div>
        <div className="mc-panel border-l-2 border-l-primary p-4">
          <p className="mc-panel-meta">Atrasadas</p>
          <p className="mc-metric mt-2 text-primary">{ind.atrasadas}</p>
          <p className="mc-label font-mono text-[9px] uppercase tracking-[0.1em]">
            Prazo excedido
          </p>
        </div>
        <div className="mc-panel p-4">
          <p className="mc-panel-meta">Concluídas</p>
          <p className="mc-metric mt-2">{ind.concluidasPercent}%</p>
          <p className="mc-label font-mono text-[9px] uppercase tracking-[0.1em]">
            {ind.totalTarefas} tarefas no total
          </p>
        </div>
      </div>

      {/* Filtros */}
      <div className="mt-6 flex flex-wrap gap-1 border-b border-border">
        {FILTROS.map((f) => (
          <Link
            key={f.key}
            href={`/tarefas?f=${f.key}`}
            data-active={filtro === f.key ? "true" : "false"}
            className="-mb-px border-b-2 border-transparent px-4 py-2 text-[12.5px] font-semibold text-muted-foreground hover:text-foreground data-[active=true]:border-b-primary data-[active=true]:text-foreground"
          >
            {f.label}
          </Link>
        ))}
      </div>

      {/* Tabela */}
      <div className="mc-panel mt-5 overflow-hidden">
        {tarefas.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-[13px] font-semibold">Nenhuma tarefa em “{FILTROS.find((f) => f.key === filtro)?.label}”</p>
            <p className="mc-empty mt-1">
              {ind.totalTarefas === 0
                ? "O banco está vazio — nenhuma tarefa foi cadastrada ainda."
                : "Troque o filtro para ver as demais."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  {["Tarefa", "Cliente", "Área", "Responsável", "Prazo", "Status"].map((h) => (
                    <th
                      key={h}
                      className="border-b border-border px-4 py-2.5 text-left font-mono text-[9px] font-medium uppercase tracking-[0.15em] text-muted-foreground"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tarefas.map((t) => {
                  const late = isLate(t.dueDate, t.status)
                  return (
                    <tr key={t.id} className="border-b border-border/60 last:border-0 hover:bg-muted/40">
                      <td className="px-4 py-2.5">
                        <span className="text-[13px] font-semibold">{t.name}</span>
                        {t.projectName && (
                          <span className="ml-2 text-[11.5px] text-muted-foreground">{t.projectName}</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-[13px]">
                        {t.clientName ?? <span className="mc-empty">sem cliente vinculado</span>}
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="inline-block rounded-[3px] border border-border bg-muted px-2 py-0.5 font-mono text-[10.5px] font-semibold">
                          {AREA_LABEL[t.area] ?? t.area}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-[13px]">
                        {t.assigneeName ?? <span className="mc-empty">a definir</span>}
                      </td>
                      <td className={`px-4 py-2.5 font-mono text-[12px] tabular-nums ${late ? "font-bold text-primary" : ""}`}>
                        {t.dueDate ? fmtDate(t.dueDate) : <span className="mc-empty">sem prazo</span>}
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`inline-block rounded-[3px] border px-2 py-0.5 font-mono text-[10.5px] font-semibold ${
                            late
                              ? "border-primary/40 bg-accent text-primary"
                              : t.status === "done"
                                ? "border-border bg-muted text-muted-foreground"
                                : "border-border bg-card"
                          }`}
                        >
                          {late ? "Atrasada" : (STATUS_LABEL[t.status] ?? t.status)}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
        {tarefas.length} tarefa(s) · calculado em{" "}
        {new Intl.DateTimeFormat("pt-BR", {
          dateStyle: "short",
          timeStyle: "short",
          timeZone: "America/Sao_Paulo",
        }).format(new Date(ind.janela.calculadoEm))}{" "}
        · {ind.janela.timezone}
      </p>
    </div>
  )
}
