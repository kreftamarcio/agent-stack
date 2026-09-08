/**
 * TACO OS — Imprensa.
 *
 * Banco Releases: cada release, aviso de pauta, entrevista ou nota é uma
 * linha. O release é o ARTEFATO editorial; escrever, revisar, disparar e
 * fazer follow-up são TAREFAS (banco taco_tasks). Não misturar os dois.
 *
 * Colunas da especificação: Cliente · Release · Status · Disparo · Follow-up
 *
 * Honestidade visual: disparo e follow-up vencidos aparecem destacados em
 * laranja — prazo estourado não fica escondido numa data cinza.
 */
import Link from "next/link"
import { requireOrg } from "@/lib/org/session"
import { listReleases, tacoOsReady } from "@/lib/taco-os/queries"

export const dynamic = "force-dynamic"

const KIND_LABEL: Record<string, string> = {
  release: "Release",
  aviso_de_pauta: "Aviso de pauta",
  entrevista: "Entrevista",
  nota: "Nota",
  artigo: "Artigo",
}

const STATUS_LABEL: Record<string, string> = {
  ideia: "Ideia",
  escrevendo: "Escrevendo",
  revisao: "Revisão",
  aprovacao: "Aprovação",
  aprovado: "Aprovado",
  disparado: "Disparado",
  publicado: "Publicado",
  arquivado: "Arquivado",
}

/** Status que ainda demandam ação — destacados. */
const ATIVOS = new Set(["ideia", "escrevendo", "revisao", "aprovacao", "aprovado"])

function fmt(d: Date | null): string | null {
  if (!d) return null
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "America/Sao_Paulo",
  }).format(d)
}

function venceu(d: Date | null): boolean {
  return !!d && d.getTime() < Date.now()
}

export default async function ImprensaPage() {
  const { organizationId } = await requireOrg()

  if (!(await tacoOsReady())) {
    return (
      <div className="mc-page">
        <p className="mc-crumb">Imprensa · TACO OS</p>
        <h1 className="mt-1 text-[26px] font-bold tracking-tight">Imprensa</h1>
        <div className="mc-panel mt-6 border-l-2 border-l-primary p-5">
          <h2 className="text-[15px] font-bold">Migração 0008 ainda não aplicada</h2>
          <p className="mt-2 max-w-[62ch] text-[13px] text-muted-foreground">
            A tabela <code className="font-mono">taco_releases</code> não existe no banco.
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

  const releases = await listReleases(organizationId)
  const emAndamento = releases.filter((r) => ATIVOS.has(r.status)).length
  const disparoVencido = releases.filter((r) => !r.dispatchedAt && venceu(r.dispatchAt)).length
  const followupPendente = releases.filter((r) => venceu(r.followupAt)).length

  return (
    <div className="mc-page mc-fade">
      <p className="mc-crumb">Imprensa · TACO OS</p>
      <h1 className="mt-1 text-[26px] font-bold tracking-tight">Imprensa</h1>
      <p className="mt-1 text-[13.5px] text-muted-foreground">
        Releases, avisos de pauta, entrevistas e notas. O release é o artefato; disparar e
        fazer follow-up são tarefas.
      </p>

      <div className="mt-6 grid grid-cols-3 gap-3">
        <div className="mc-panel p-4">
          <p className="mc-panel-meta">Em andamento</p>
          <p className="mc-metric mt-2">{emAndamento}</p>
          <p className="mc-label font-mono text-[9px] uppercase tracking-[0.1em]">
            Não publicados
          </p>
        </div>
        <div className={`mc-panel p-4 ${disparoVencido > 0 ? "border-l-2 border-l-primary" : ""}`}>
          <p className="mc-panel-meta">Disparo vencido</p>
          <p className={`mc-metric mt-2 ${disparoVencido > 0 ? "text-primary" : ""}`}>
            {disparoVencido}
          </p>
          <p className="mc-label font-mono text-[9px] uppercase tracking-[0.1em]">
            Data passou, sem envio
          </p>
        </div>
        <div className={`mc-panel p-4 ${followupPendente > 0 ? "border-l-2 border-l-primary" : ""}`}>
          <p className="mc-panel-meta">Follow-up pendente</p>
          <p className={`mc-metric mt-2 ${followupPendente > 0 ? "text-primary" : ""}`}>
            {followupPendente}
          </p>
          <p className="mc-label font-mono text-[9px] uppercase tracking-[0.1em]">
            Prazo excedido
          </p>
        </div>
      </div>

      <div className="mc-panel mt-5 overflow-hidden">
        {releases.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-[13px] font-semibold">Nenhum release cadastrado</p>
            <p className="mc-empty mt-1">
              A tabela <code className="font-mono">taco_releases</code> existe e está vazia.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  {["Cliente", "Release", "Tipo", "Status", "Disparo", "Follow-up", "Autoria"].map((h) => (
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
                {releases.map((r) => {
                  const dv = !r.dispatchedAt && venceu(r.dispatchAt)
                  const fv = venceu(r.followupAt)
                  return (
                    <tr key={r.id} className="border-b border-border/60 last:border-0 hover:bg-muted/40">
                      <td className="px-4 py-2.5 text-[13px]">
                        {r.clientName ?? <span className="mc-empty">sem cliente vinculado</span>}
                      </td>
                      <td className="px-4 py-2.5 text-[13px] font-semibold">{r.title}</td>
                      <td className="px-4 py-2.5">
                        <span className="inline-block rounded-[3px] border border-border bg-muted px-2 py-0.5 font-mono text-[10.5px] font-semibold">
                          {KIND_LABEL[r.kind] ?? r.kind}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`inline-block rounded-[3px] border px-2 py-0.5 font-mono text-[10.5px] font-semibold ${
                            ATIVOS.has(r.status)
                              ? "border-primary/40 bg-accent text-primary"
                              : "border-border bg-muted text-muted-foreground"
                          }`}
                        >
                          {STATUS_LABEL[r.status] ?? r.status}
                        </span>
                      </td>
                      <td className={`px-4 py-2.5 font-mono text-[12px] tabular-nums ${dv ? "font-bold text-primary" : ""}`}>
                        {r.dispatchedAt ? (
                          <span className="text-muted-foreground">{fmt(r.dispatchedAt)} ✓</span>
                        ) : r.dispatchAt ? (
                          fmt(r.dispatchAt)
                        ) : (
                          <span className="mc-empty">sem data</span>
                        )}
                      </td>
                      <td className={`px-4 py-2.5 font-mono text-[12px] tabular-nums ${fv ? "font-bold text-primary" : ""}`}>
                        {r.followupAt ? fmt(r.followupAt) : <span className="mc-empty">sem data</span>}
                      </td>
                      <td className="px-4 py-2.5 text-[13px]">
                        {r.authorName ?? <span className="mc-empty">a definir</span>}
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
        {releases.length} registro(s) · America/Sao_Paulo
      </p>
    </div>
  )
}
