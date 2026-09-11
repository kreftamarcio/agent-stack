/**
 * TACO OS — Produção.
 *
 * Design (banco 5) e Audiovisual (banco 6) da especificação, unificados na
 * tabela taco_production com discriminador `kind`. Duas visões, uma tabela —
 * as duas têm forma idêntica (Projeto · Peça · Responsável · Prazo · Status),
 * e duplicar schema seria a duplicação que a própria especificação condena.
 *
 * O registro em Produção representa o ATIVO (a peça, o vídeo).
 * A tarefa em taco_tasks representa o TRABALHO. Não confundir.
 */
import Link from "next/link"
import { requireOrg } from "@/lib/org/session"
import { listProduction, tacoOsReady } from "@/lib/taco-os/queries"

export const dynamic = "force-dynamic"

const STATUS_LABEL: Record<string, string> = {
  briefing: "Briefing",
  producao: "Em produção",
  revisao: "Revisão",
  aprovacao: "Aprovação",
  entregue: "Entregue",
}

const ABERTOS = new Set(["briefing", "producao", "revisao", "aprovacao"])

function fmt(d: Date | null): string | null {
  if (!d) return null
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "America/Sao_Paulo",
  }).format(d)
}

function atrasado(d: Date | null, status: string): boolean {
  return !!d && status !== "entregue" && d.getTime() < Date.now()
}

function fmtDur(s: number | null): string | null {
  if (!s) return null
  const m = Math.floor(s / 60)
  const r = s % 60
  return m > 0 ? `${m}m${r.toString().padStart(2, "0")}s` : `${r}s`
}

type Row = Awaited<ReturnType<typeof listProduction>>[number]

function Tabela({ rows, kind }: { rows: Row[]; kind: "design" | "audiovisual" }) {
  const isAv = kind === "audiovisual"
  if (rows.length === 0) {
    return (
      <div className="mc-panel p-8 text-center">
        <p className="text-[13px] font-semibold">
          Nenhuma peça de {isAv ? "audiovisual" : "design"}
        </p>
        <p className="mc-empty mt-1">Nada cadastrado ainda nesta área.</p>
      </div>
    )
  }
  return (
    <div className="mc-panel overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {[
                isAv ? "Produto" : "Peça",
                "Cliente",
                "Projeto",
                "Responsável",
                "Prazo",
                isAv ? "Duração" : "Revisões",
                "Status",
              ].map((h) => (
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
            {rows.map((p) => {
              const late = atrasado(p.dueDate, p.status)
              return (
                <tr key={p.id} className="border-b border-border/60 last:border-0 hover:bg-muted/40">
                  <td className="px-4 py-2.5">
                    <span className="text-[13px] font-semibold">{p.pieceName}</span>
                    {p.pieceType && (
                      <span className="ml-2 text-[11.5px] text-muted-foreground">{p.pieceType}</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-[13px]">
                    {p.clientName ?? <span className="mc-empty">sem cliente</span>}
                  </td>
                  <td className="px-4 py-2.5 text-[13px]">
                    {p.projectName ?? <span className="mc-empty">sem projeto</span>}
                  </td>
                  <td className="px-4 py-2.5 text-[13px]">
                    {p.assigneeName ?? <span className="mc-empty">a definir</span>}
                  </td>
                  <td className={`px-4 py-2.5 font-mono text-[12px] tabular-nums ${late ? "font-bold text-primary" : ""}`}>
                    {p.dueDate ? fmt(p.dueDate) : <span className="mc-empty">sem prazo</span>}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[12px] tabular-nums text-muted-foreground">
                    {isAv
                      ? (fmtDur(p.durationSeconds) ?? <span className="mc-empty">—</span>)
                      : p.revisionCount}
                  </td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`inline-block rounded-[3px] border px-2 py-0.5 font-mono text-[10.5px] font-semibold ${
                        late
                          ? "border-primary/40 bg-accent text-primary"
                          : p.status === "entregue"
                            ? "border-border bg-muted text-muted-foreground"
                            : "border-border bg-card"
                      }`}
                    >
                      {late ? "Atrasada" : (STATUS_LABEL[p.status] ?? p.status)}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default async function ProducaoPage() {
  const { organizationId } = await requireOrg()

  if (!(await tacoOsReady())) {
    return (
      <div className="mc-page">
        <p className="mc-crumb">Produção · TACO OS</p>
        <h1 className="mt-1 text-[26px] font-bold tracking-tight">Produção</h1>
        <div className="mc-panel mt-6 border-l-2 border-l-primary p-5">
          <h2 className="text-[15px] font-bold">Migração 0008 ainda não aplicada</h2>
          <p className="mt-2 max-w-[62ch] text-[13px] text-muted-foreground">
            A tabela <code className="font-mono">taco_production</code> não existe no banco.
          </p>
          <div className="mt-4 rounded-[4px] bg-muted p-3 font-mono text-[12px]">
            POST /api/admin/taco-os?migrate=1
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

  const todas = await listProduction(organizationId)
  const design = todas.filter((p) => p.kind === "design")
  const av = todas.filter((p) => p.kind === "audiovisual")
  const abertasDesign = design.filter((p) => ABERTOS.has(p.status)).length
  const abertasAv = av.filter((p) => ABERTOS.has(p.status)).length
  const atrasadas = todas.filter((p) => atrasado(p.dueDate, p.status)).length

  return (
    <div className="mc-page mc-fade">
      <p className="mc-crumb">Produção · TACO OS</p>
      <h1 className="mt-1 text-[26px] font-bold tracking-tight">Produção</h1>
      <p className="mt-1 text-[13.5px] text-muted-foreground">
        Design e Audiovisual. O registro é o ativo; a tarefa é o trabalho.
      </p>

      <div className="mt-6 grid grid-cols-3 gap-3">
        <div className="mc-panel p-4">
          <p className="mc-panel-meta">Design aberto</p>
          <p className="mc-metric mt-2">{abertasDesign}</p>
          <p className="mc-label font-mono text-[9px] uppercase tracking-[0.1em]">
            De {design.length} peça(s)
          </p>
        </div>
        <div className="mc-panel p-4">
          <p className="mc-panel-meta">Audiovisual aberto</p>
          <p className="mc-metric mt-2">{abertasAv}</p>
          <p className="mc-label font-mono text-[9px] uppercase tracking-[0.1em]">
            De {av.length} produto(s)
          </p>
        </div>
        <div className={`mc-panel p-4 ${atrasadas > 0 ? "border-l-2 border-l-primary" : ""}`}>
          <p className="mc-panel-meta">Atrasadas</p>
          <p className={`mc-metric mt-2 ${atrasadas > 0 ? "text-primary" : ""}`}>{atrasadas}</p>
          <p className="mc-label font-mono text-[9px] uppercase tracking-[0.1em]">
            Prazo excedido
          </p>
        </div>
      </div>

      <h2 className="mt-8 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
        Design
      </h2>
      <div className="mt-2">
        <Tabela rows={design} kind="design" />
      </div>

      <h2 className="mt-8 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
        Audiovisual
      </h2>
      <div className="mt-2">
        <Tabela rows={av} kind="audiovisual" />
      </div>

      <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
        {todas.length} registro(s) · America/Sao_Paulo
      </p>
    </div>
  )
}
