"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { createProjectAction } from "@/app/actions/projects"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type Option = { id: string; name: string }

export function CreateProjectForm({
  clients,
  stages,
}: {
  clients: Option[]
  stages: Option[]
}) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [name, setName] = useState("")
  const [clientId, setClientId] = useState(clients[0]?.id ?? "")
  const [stageId, setStageId] = useState(stages[0]?.id ?? "")
  const [priority, setPriority] = useState<"low" | "medium" | "high" | "urgent">("medium")

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    start(async () => {
      const res = await createProjectAction({ name, clientId, stageId, priority })
      if (!res.ok) {
        setError(res.error)
        return
      }
      router.push("/pipeline")
      router.refresh()
    })
  }

  if (!clients.length) {
    return (
      <p className="text-sm text-muted-foreground">
        Crie um cliente antes de abrir um projeto.
      </p>
    )
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2">
      <div className="sm:col-span-2 space-y-1.5">
        <Label htmlFor="project-name">Nome do projeto *</Label>
        <Input
          id="project-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder="Campanha Q3 / Release X"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="project-client">Cliente</Label>
        <select
          id="project-client"
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
          value={clientId}
          onChange={(e) => setClientId(e.target.value)}
        >
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="project-stage">Etapa</Label>
        <select
          id="project-stage"
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
          value={stageId}
          onChange={(e) => setStageId(e.target.value)}
        >
          {stages.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="project-priority">Prioridade</Label>
        <select
          id="project-priority"
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
          value={priority}
          onChange={(e) => setPriority(e.target.value as typeof priority)}
        >
          <option value="low">Baixa</option>
          <option value="medium">Média</option>
          <option value="high">Alta</option>
          <option value="urgent">Urgente</option>
        </select>
      </div>
      {error && <p className="sm:col-span-2 text-sm text-destructive">{error}</p>}
      <div className="sm:col-span-2">
        <Button type="submit" disabled={pending || !stageId}>
          {pending ? "Criando…" : "Criar projeto"}
        </Button>
      </div>
    </form>
  )
}
