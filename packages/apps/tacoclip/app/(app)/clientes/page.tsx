import type { Metadata } from "next"
import Link from "next/link"
import { requireOrg } from "@/lib/org/session"
import { listClients } from "@/lib/clients/service"
import { CreateClientForm } from "@/components/agency/create-client-form"
import { Badge } from "@/components/ui/badge"

export const metadata: Metadata = {
  title: "Clientes | TACOCLIP",
}

export const dynamic = "force-dynamic"

export default async function ClientesPage() {
  const ctx = await requireOrg()
  const rows = await listClients(ctx.organizationId)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Agência
            </span>
          </div>
          <h1 className="text-[22px] font-medium tracking-tight text-foreground">
            Clientes
          </h1>
          <p className="mt-0.5 text-[12px] text-muted-foreground">
            Hub CRM · {rows.length.toLocaleString("pt-BR")}{" "}
            {rows.length === 1 ? "cliente" : "clientes"} · projetos e timeline
          </p>
        </div>
      </div>

      <section className="mc-panel">
        <div className="mc-panel-header">
          <h2 className="mc-panel-title">Novo cliente</h2>
          <span className="mc-panel-meta">CRM</span>
        </div>
        <div className="p-4">
          <CreateClientForm />
        </div>
      </section>

      <section className="mc-panel overflow-hidden">
        <div className="mc-panel-header">
          <h2 className="mc-panel-title">Carteira</h2>
          <span className="mc-panel-meta">{rows.length} reg</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-border bg-muted">
              <tr>
                <th className="px-4 py-2 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  Nome
                </th>
                <th className="px-4 py-2 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  Empresa
                </th>
                <th className="px-4 py-2 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  Status
                </th>
                <th className="px-4 py-2 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  E-mail
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr
                  key={c.id}
                  className="border-t border-border transition-colors hover:bg-muted/80"
                >
                  <td className="px-4 py-2">
                    <Link
                      href={`/clientes/${c.id}`}
                      className="font-medium text-foreground hover:text-primary"
                    >
                      {c.name}
                    </Link>
                  </td>
                  <td className="px-4 py-2 text-[12px] text-muted-foreground">
                    {c.company ?? "—"}
                  </td>
                  <td className="px-4 py-2">
                    <Badge
                      variant="secondary"
                      className="rounded-[2px] border border-border bg-transparent font-mono text-[10px] text-muted-foreground"
                    >
                      {c.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-2 font-mono text-[11px] text-muted-foreground">
                    {c.email ?? "—"}
                  </td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-12 text-center text-[12px] text-muted-foreground"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-wider text-primary">
                      Vazio
                    </p>
                    <p className="mt-1">
                      Nenhum cliente ainda. Crie o primeiro acima.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
