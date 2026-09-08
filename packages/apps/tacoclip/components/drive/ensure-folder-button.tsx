"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import {
  ensureClientFolderAction,
  ensureProjectFolderAction,
} from "@/app/actions/drive"
import { FolderPlus, ExternalLink, Loader2 } from "lucide-react"

type ClientProps = {
  kind: "client"
  clientId: string
  clientName: string
  folderId?: string | null
}

type ProjectProps = {
  kind: "project"
  projectId: string
  projectName: string
  clientId: string
  folderId?: string | null
}

export function EnsureFolderButton(props: ClientProps | ProjectProps) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [folderId, setFolderId] = useState(props.folderId ?? null)

  function run() {
    setError(null)
    start(async () => {
      const r =
        props.kind === "client"
          ? await ensureClientFolderAction({
              clientId: props.clientId,
              clientName: props.clientName,
            })
          : await ensureProjectFolderAction({
              projectId: props.projectId,
              projectName: props.projectName,
              clientId: props.clientId,
            })

      if (!r.ok) {
        setError(r.error)
        return
      }
      setFolderId(r.data.folderId)
      router.refresh()
    })
  }

  if (folderId) {
    return (
      <a
        href={`https://drive.google.com/drive/folders/${folderId}`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
      >
        Abrir no Drive
        <ExternalLink className="size-3.5" aria-hidden />
      </a>
    )
  }

  return (
    <div className="space-y-1">
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="gap-2 bg-transparent"
        onClick={run}
        disabled={pending}
      >
        {pending ? (
          <Loader2 className="size-4 animate-spin" aria-hidden />
        ) : (
          <FolderPlus className="size-4" aria-hidden />
        )}
        {pending ? "Criando pasta…" : "Criar pasta no Drive"}
      </Button>
      {error && (
        <p className="text-[11px] text-foreground">{error}</p>
      )}
    </div>
  )
}
