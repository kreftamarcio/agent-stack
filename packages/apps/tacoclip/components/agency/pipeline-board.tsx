"use client"

import { useEffect, useMemo, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  type DragEndEvent,
  type DragStartEvent,
  useDroppable,
} from "@dnd-kit/core"
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { moveProjectAction } from "@/app/actions/projects"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { GripVertical } from "lucide-react"

export type ProjectCard = {
  id: string
  name: string
  priority: string
  clientName: string
  stageId: string
}

export type Column = {
  stage: { id: string; name: string; color: string; isDone: boolean }
  projects: ProjectCard[]
}

const PRIORITY_LABEL: Record<string, string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
  urgent: "Urgente",
}

function priorityClass(priority: string) {
  return cn(
    "rounded-[2px] border px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wide",
    priority === "urgent" && "border-primary text-primary",
    priority === "high" && "border-primary/50 text-primary",
    priority === "medium" && "border-border text-muted-foreground",
    priority === "low" && "border-transparent text-muted-foreground/70",
  )
}

function ProjectCardView({
  project,
  dragHandleProps,
  isDragging,
}: {
  project: ProjectCard
  dragHandleProps?: React.HTMLAttributes<HTMLButtonElement>
  isDragging?: boolean
}) {
  return (
    <article
      className={cn(
        "rounded-[4px] border border-border bg-card p-2.5 transition-colors",
        isDragging && "border-primary opacity-95",
      )}
    >
      <div className="flex items-start gap-1">
        <button
          type="button"
          className="mt-0.5 cursor-grab touch-none text-muted-foreground hover:text-foreground active:cursor-grabbing"
          aria-label="Arrastar projeto"
          {...dragHandleProps}
        >
          <GripVertical className="size-3.5" />
        </button>
        <div className="min-w-0 flex-1">
          <Link
            href={`/projetos/${project.id}`}
            className="text-[13px] font-medium text-foreground hover:text-primary"
            onClick={(e) => e.stopPropagation()}
          >
            {project.name}
          </Link>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {project.clientName}
          </p>
          <div className="mt-2">
            <span className={priorityClass(project.priority)}>
              {PRIORITY_LABEL[project.priority] ?? project.priority}
            </span>
          </div>
        </div>
      </div>
    </article>
  )
}

function SortableProject({ project }: { project: ProjectCard }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({
      id: project.id,
      data: { type: "project", project },
    })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  return (
    <div ref={setNodeRef} style={style}>
      <ProjectCardView
        project={project}
        isDragging={isDragging}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  )
}

function DroppableColumn({
  column,
}: {
  column: Column
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.stage.id,
    data: { type: "column", stageId: column.stage.id },
  })

  const ids = column.projects.map((p) => p.id)

  return (
    <div ref={setNodeRef} className="w-72 shrink-0">
      <Card
        className={cn(
          "h-full rounded-[4px] border-border bg-muted shadow-none transition-colors",
          isOver && "border-primary bg-accent",
        )}
      >
        <CardHeader className="flex-row items-center gap-2 space-y-0 border-b border-border px-3 py-2">
          <span
            className="size-1.5 shrink-0 rounded-full bg-primary"
            aria-hidden
          />
          <CardTitle className="text-[12px] font-medium text-foreground">
            {column.stage.name}
          </CardTitle>
          <Badge
            variant="secondary"
            className="ml-auto rounded-[2px] border border-border bg-transparent font-mono text-[10px] text-muted-foreground"
          >
            {column.projects.length}
          </Badge>
        </CardHeader>
        <CardContent className="flex min-h-[100px] flex-col gap-1.5 px-2 pb-2.5 pt-2">
          <SortableContext items={ids} strategy={verticalListSortingStrategy}>
            {column.projects.map((p) => (
              <SortableProject key={p.id} project={p} />
            ))}
          </SortableContext>
          {!column.projects.length && (
            <p className="px-2 py-8 text-center font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Arraste projetos aqui
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export function PipelineBoard({ columns: initial }: { columns: Column[] }) {
  const router = useRouter()
  const [columns, setColumns] = useState(initial)
  const [active, setActive] = useState<ProjectCard | null>(null)
  const [, start] = useTransition()

  // Sync when server revalidates
  useEffect(() => {
    setColumns(initial)
  }, [initial])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  )

  const projectIndex = useMemo(() => {
    const map = new Map<string, { project: ProjectCard; stageId: string }>()
    for (const col of columns) {
      for (const p of col.projects) {
        map.set(p.id, { project: p, stageId: col.stage.id })
      }
    }
    return map
  }, [columns])

  function onDragStart(e: DragStartEvent) {
    const id = String(e.active.id)
    const hit = projectIndex.get(id)
    setActive(hit?.project ?? null)
  }

  function onDragEnd(e: DragEndEvent) {
    setActive(null)
    const { active: a, over } = e
    if (!over) return

    const projectId = String(a.id)
    const from = projectIndex.get(projectId)
    if (!from) return

    let toStageId = String(over.id)
    // Dropped on another card → use that card's stage
    const overProject = projectIndex.get(toStageId)
    if (overProject) toStageId = overProject.stageId
    // Dropped on column id is already stage id

    if (from.stageId === toStageId) return

    // Optimistic UI
    setColumns((prev) => {
      const next = prev.map((col) => ({
        ...col,
        projects: col.projects.filter((p) => p.id !== projectId),
      }))
      return next.map((col) => {
        if (col.stage.id !== toStageId) return col
        return {
          ...col,
          projects: [
            ...col.projects,
            { ...from.project, stageId: toStageId },
          ],
        }
      })
    })

    start(async () => {
      const res = await moveProjectAction({ projectId, stageId: toStageId })
      if (!res.ok) {
        // Rollback via server state
        setColumns(initial)
      }
      router.refresh()
    })
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        Arraste pelo grip · etapa grava na timeline · detalhe no projeto
      </p>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      >
        <div className="flex gap-2 overflow-x-auto pb-2">
          {columns.map((col) => (
            <DroppableColumn key={col.stage.id} column={col} />
          ))}
        </div>
        <DragOverlay>
          {active ? <ProjectCardView project={active} isDragging /> : null}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
