import { Badge } from "@/components/ui/badge"
import type { AgentStatus } from "@/lib/agents/types"
import { cn } from "@/lib/utils"

type AgentRow = {
  id: string
  name: string
  role: string
  description: string
  required: boolean
  status: AgentStatus
  note: string
  ready: boolean
}

const statusLabel: Record<AgentStatus, string> = {
  ready: "READY",
  degraded: "DEGRADED",
  offline: "OFFLINE",
  optional: "OPTIONAL",
}

function statusClass(status: AgentStatus) {
  return cn(
    "rounded-[2px] border font-mono text-[10px] uppercase tracking-wide",
    status === "ready" && "border-primary bg-[rgba(255,153,0,0.14)] text-primary",
    status === "degraded" && "border-border text-muted-foreground",
    status === "offline" && "border-border text-foreground",
    status === "optional" && "border-border text-muted-foreground",
  )
}

export function AgentsBoard({ agents }: { agents: AgentRow[] }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {agents.map((a) => (
        <article
          key={a.id}
          className="flex flex-col overflow-hidden rounded-[4px] border border-border bg-card"
        >
          <div className="flex items-start justify-between gap-2 border-b border-border px-3 py-2.5">
            <div className="min-w-0">
              <h3 className="text-[13px] font-medium leading-tight text-foreground">
                {a.name}
              </h3>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                {a.role}
                {a.required ? " · required" : ""}
              </p>
            </div>
            <Badge className={statusClass(a.status)} variant="outline">
              {statusLabel[a.status]}
            </Badge>
          </div>
          <div className="flex flex-1 flex-col gap-2 p-3 text-[12px] text-muted-foreground">
            <p>{a.description}</p>
            {a.note && (
              <p className="font-mono text-[11px] text-foreground/80">{a.note}</p>
            )}
          </div>
        </article>
      ))}
    </div>
  )
}
