/**
 * TACO OS — Pauta & Redes.
 *
 * Kanban do Calendário Editorial, no pipeline exato da especificação:
 *   Ideia → Escrita → Design → Audiovisual → Aprovação → Agendamento → Publicado
 *
 * MESMA tabela que alimenta o calendário em Planejamento — uma fonte de
 * verdade, duas visualizações. Fiel ao princípio "7 bancos, o resto são
 * visualizações desses bancos".
 *
 * Correção de UX da auditoria: colunas são dimensionadas ao conteúdo e a
 * etapa vazia recolhe num traço fino, em vez de gritar "arraste aqui" e
 * ocupar 90% da tela com espaço morto (o defeito do /pipeline atual, onde
 * 31 cards ficam numa coluna e 4 colunas ficam vazias).
 */
import Link from "next/link"
import { requireOrg } from "@/lib/org/session"
import { listEditorialByStage, tacoOsReady } from "@/lib/taco-os/queries"

export const dynamic = "force-dynamic"

const STAGE_LABEL: Record<string, string> = {
  ideia: "Ideia",
  escrita: "Escrita",
  design: "Design",
  audiovisual: "Audiovisual",
  aprovacao: "Aprovação",
  agendamento: "Agendamento",
  publicado: "Publicado",
}

const CHANNEL_LABEL: Record<string, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  youtube: "YouTube",
  tiktok: "TikTok",
  linkedin: "LinkedIn",
  site: "Site",
  blog: "Blog",
  newsletter: "Newsletter",
  whatsapp: "WhatsApp",
}

function fmt(d: Date | null): string | null {
  if (!d) return null
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "America/Sao_Paulo",
  }).format(d)
}

export default async function PautaPage() {
  const { organizationId } = await requireOrg()

  if (!(await tacoOsReady())) {
    return (
      <div className="mc-page">
        <p className="mc-crumb">Operação · TACO OS</p>
        <h1 className="mt-1 text-[26px] font-bold tracking-tight">Pauta &amp; Redes</h1>
        <div className="mc-panel mt-6 border-l-2 border-l-primary p-5">
          <h2 className="text-[15px] font-bold">Migração 0008 ainda não aplicada</h2>
          <p className="mt-2 max-w-[62ch] text-[13px] text-muted-foreground">
            A tabela <code className="font-mono">taco_editorial</code> não existe no banco.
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

  const colunas = await listEditorialByStage(organizationId)
  const total = colunas.reduce((s, c) => s + c.items.length, 0)

  return (
    <div className="mc-page mc-fade">
      <p className="mc-crumb">Operação · TACO OS</p>
      <h1 className="mt-1 text-[26px] font-bold tracking-tight">Pauta &amp; Redes</h1>
      <p className="mt-1 text-[13.5px] text-muted-foreground">
        Mesmo banco do Calendário Editorial, outra visão: aqui o pipeline, lá o calendário.
      </p>

      {total === 0 ? (
        <div className="mc-panel mt-6 p-8 text-center">
          <p className="text-[13px] font-semibold">Nenhum conteúdo no pipeline</p>
          <p className="mc-empty mt-1">
            A tabela <code className="font-mono">taco_editorial</code> existe e está vazia —
            nenhuma publicação foi cadastrada ainda.
          </p>
        </div>
      ) : (
        <div className="mt-6 flex gap-3 overflow-x-auto pb-4">
          {colunas.map(({ stage, items }) => (
            <div
              key={stage}
              /* Coluna dimensionada ao conteúdo: vazia fica estreita. */
              className={`shrink-0 ${items.length === 0 ? "w-[150px]" : "w-[260px]"}`}
            >
              <div className="mb-2 flex items-center justify-between gap-2 px-1">
                <span className="mc-panel-meta">{STAGE_LABEL[stage]}</span>
                <span className="rounded-[9px] border border-border bg-card px-1.5 font-mono text-[10px] font-bold tabular-nums">
                  {items.length}
                </span>
              </div>

              {items.length === 0 ? (
                /* Etapa vazia recolhe num traço fino — não ocupa a tela. */
                <div className="rounded-[4px] border border-dashed border-input px-2 py-5 text-center text-[11.5px] text-muted-foreground/60">
                  vazio
                </div>
              ) : (
                <div className="space-y-2 rounded-[4px] bg-muted/50 p-2">
                  {items.map((it) => {
                    const data = fmt(it.scheduledAt)
                    return (
                      <article
                        key={it.id}
                        className="rounded-[4px] border border-border bg-card p-2.5 transition-colors hover:border-primary"
                      >
                        <h3 className="text-[12.5px] font-semibold leading-snug">{it.title}</h3>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          {it.clientName ?? <span className="italic opacity-70">sem cliente</span>}
                          {" · "}
                          {CHANNEL_LABEL[it.channel] ?? it.channel}
                        </p>
                        <div className="mt-1.5 flex items-center justify-between gap-2">
                          <span className="font-mono text-[10.5px] tabular-nums text-muted-foreground">
                            {data ?? <span className="italic">sem data</span>}
                          </span>
                          {it.assigneeName && (
                            <span className="truncate text-[10.5px] text-muted-foreground">
                              {it.assigneeName}
                            </span>
                          )}
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
        {total} conteúdo(s) no pipeline · America/Sao_Paulo
      </p>
    </div>
  )
}
