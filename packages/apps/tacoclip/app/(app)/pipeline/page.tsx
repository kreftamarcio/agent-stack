import type { Metadata } from "next"
import Link from "next/link"
import { requireOrg } from "@/lib/org/session"
import { listPipeline } from "@/lib/projects/service"
import { PipelineBoard } from "@/components/agency/pipeline-board"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Pipeline | TACOCLIP",
}

export const dynamic = "force-dynamic"

export default async function PipelinePage() {
  const ctx = await requireOrg()
  const columns = await listPipeline(ctx.organizationId)

  const totalProjects = columns.reduce((n, c) => n + c.projects.length, 0)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Agência · Kanban
            </span>
          </div>
          <h1 className="text-[22px] font-medium tracking-tight text-foreground">
            Pipeline
          </h1>
          <p className="mt-0.5 max-w-xl text-[12px] text-muted-foreground">
            {totalProjects.toLocaleString("pt-BR")} projetos · drag-and-drop ·
            timeline em cada mudança de etapa
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/clientes"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "h-8 rounded-[4px] border-border bg-transparent text-[12px]",
            )}
          >
            Clientes
          </Link>
          <Link
            href="/projetos"
            className={cn(
              buttonVariants({ size: "sm" }),
              "h-8 rounded-[4px] text-[12px] font-medium",
            )}
          >
            Novo projeto
          </Link>
        </div>
      </div>

      <PipelineBoard
        columns={columns.map((c) => ({
          stage: {
            id: c.stage.id,
            name: c.stage.name,
            color: c.stage.color,
            isDone: c.stage.isDone,
          },
          projects: c.projects.map((p) => ({
            id: p.id,
            name: p.name,
            priority: p.priority,
            clientName: p.clientName,
            stageId: p.stageId,
          })),
        }))}
      />
    </div>
  )
}
