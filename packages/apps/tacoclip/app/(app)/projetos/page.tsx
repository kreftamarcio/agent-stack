import type { Metadata } from "next"
import Link from "next/link"
import { eq } from "drizzle-orm"
import { requireOrg } from "@/lib/org/session"
import { listClients } from "@/lib/clients/service"
import { listProjects } from "@/lib/projects/service"
import { db } from "@/lib/db"
import { stages } from "@/lib/db/schema"
import { CreateProjectForm } from "@/components/agency/create-project-form"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Projetos | TACOCLIP",
}

export const dynamic = "force-dynamic"

export default async function ProjetosPage() {
  const ctx = await requireOrg()
  const [clients, projectRows] = await Promise.all([
    listClients(ctx.organizationId),
    listProjects(ctx.organizationId),
  ])
  const orgStages = await db
    .select()
    .from(stages)
    .where(eq(stages.organizationId, ctx.organizationId))

  return (
    <div className="space-y-4">
      <div>
        <p className="mc-panel-meta mb-1">Agência</p>
        <h1 className="text-[22px] font-medium tracking-tight text-foreground">
          Projetos
        </h1>
        <p className="mt-0.5 text-[12px] text-muted-foreground">
          Jobs da agência — envie para o pipeline após criar.
        </p>
      </div>

      <Card className="rounded-[4px] border-border shadow-none">
        <CardHeader className="border-b border-border py-3">
          <CardTitle className="text-[13px] font-medium">Novo projeto</CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <CreateProjectForm
            clients={clients.map((c) => ({ id: c.id, name: c.name }))}
            stages={orgStages
              .sort((a, b) => a.position - b.position)
              .map((s) => ({ id: s.id, name: s.name }))}
          />
        </CardContent>
      </Card>

      <div className="overflow-hidden rounded-[4px] border border-border bg-card">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-border bg-muted">
            <tr>
              <th className="px-4 py-2.5 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Projeto
              </th>
              <th className="px-4 py-2.5 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Cliente
              </th>
              <th className="px-4 py-2.5 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Etapa
              </th>
              <th className="px-4 py-2.5 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Prioridade
              </th>
            </tr>
          </thead>
          <tbody>
            {projectRows.map((r) => (
              <tr
                key={r.project.id}
                className="border-t border-border transition-colors hover:bg-muted/80"
              >
                <td className="px-4 py-2.5">
                  <Link
                    href={`/projetos/${r.project.id}`}
                    className="font-medium text-foreground hover:text-primary"
                  >
                    {r.project.name}
                  </Link>
                </td>
                <td className="px-4 py-2.5 text-muted-foreground">
                  {r.clientName}
                </td>
                <td className="px-4 py-2.5">
                  <span className="inline-flex items-center gap-1.5 text-[12px] text-foreground">
                    <span className="size-1.5 rounded-full bg-primary" />
                    {r.stageName}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{r.project.priority}</td>
              </tr>
            ))}
            {!projectRows.length && (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-muted-foreground">
                  Nenhum projeto.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
