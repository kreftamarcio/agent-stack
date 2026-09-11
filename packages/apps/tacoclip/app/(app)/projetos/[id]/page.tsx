import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { requireOrg } from "@/lib/org/session"
import { getProject } from "@/lib/projects/service"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { EnsureFolderButton } from "@/components/drive/ensure-folder-button"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Projeto | TACOCLIP",
}

export default async function ProjetoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const ctx = await requireOrg()
  const row = await getProject(ctx.organizationId, id)
  if (!row) notFound()

  const { project, clientName, stageName } = row

  return (
    <div className="space-y-4">
      <div>
        <Link
          href="/pipeline"
          className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground hover:text-primary"
        >
          ← Pipeline
        </Link>
        <h1 className="mt-2 text-[22px] font-medium tracking-tight text-foreground">
          {project.name}
        </h1>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-[12px] text-muted-foreground">
          <span>{clientName}</span>
          <span>·</span>
          <Badge variant="secondary">{stageName}</Badge>
          <span>·</span>
          <span className="font-mono uppercase">{project.priority}</span>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <Card className="rounded-[4px] border-border shadow-none">
          <CardHeader className="border-b border-border py-3">
            <CardTitle className="text-[13px] font-medium">Detalhes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pt-3 text-[13px]">
            <p className="text-muted-foreground">
              {project.description || "Sem descrição."}
            </p>
            <div className="space-y-1">
              <span className="text-muted-foreground">Drive:</span>
              <EnsureFolderButton
                kind="project"
                projectId={project.id}
                projectName={project.name}
                clientId={project.clientId}
                folderId={project.driveFolderId}
              />
            </div>
            <p>
              <span className="text-muted-foreground">Cliente:</span>{" "}
              <Link
                href={`/clientes/${project.clientId}`}
                className="text-primary hover:underline"
              >
                {clientName}
              </Link>
            </p>
          </CardContent>
        </Card>
        <Card className="rounded-[4px] border-border shadow-none">
          <CardHeader className="border-b border-border py-3">
            <CardTitle className="text-[13px] font-medium">
              Roadmap do módulo
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-3 text-[12px] text-muted-foreground">
            <ul className="list-disc space-y-1 pl-4">
              <li>Kanban drag-and-drop ✅</li>
              <li>Pasta no Google Drive (Épico B) — use o botão ao lado</li>
              <li>E-mails e templates (Épico C)</li>
              <li>Automações ao mudar etapa (Épico C2)</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
