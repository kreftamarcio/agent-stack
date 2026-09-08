"use client"

import { useState } from "react"
import type { FeedParams } from "@/app/actions/feed"
import type { SavedSearch } from "@/app/actions/searches"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Bookmark, BookmarkPlus, X } from "lucide-react"

export function SavedSearches({
  items,
  currentParams,
  onApply,
  onSave,
  onDelete,
}: {
  items: SavedSearch[]
  currentParams: FeedParams
  onApply: (params: FeedParams) => void
  onSave: (name: string) => Promise<void>
  onDelete: (id: number) => Promise<void>
}) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [saving, setSaving] = useState(false)

  const hasParams = Object.entries(currentParams).some(
    ([k, v]) => k !== "page" && v !== undefined && v !== "",
  )

  async function handleSave() {
    if (!name.trim()) return
    setSaving(true)
    try {
      await onSave(name.trim())
      setName("")
      setOpen(false)
    } finally {
      setSaving(false)
    }
  }

  if (items.length === 0 && !hasParams) return null

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Bookmark className="size-4 text-muted-foreground" aria-hidden="true" />
      {items.map((s) => (
        <span
          key={s.id}
          className="inline-flex items-center gap-1 rounded-full border border-border bg-card pl-3 pr-1 text-sm"
        >
          <button
            type="button"
            onClick={() => onApply(s.params)}
            className="py-1 text-foreground hover:text-primary"
          >
            {s.name}
          </button>
          <button
            type="button"
            onClick={() => onDelete(s.id)}
            className="rounded-full p-1 text-muted-foreground hover:text-destructive"
            aria-label={`Excluir busca salva ${s.name}`}
          >
            <X className="size-3" aria-hidden="true" />
          </button>
        </span>
      ))}
      {hasParams && (
        <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
          <BookmarkPlus className="size-4" aria-hidden="true" />
          Salvar busca atual
        </Button>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Salvar busca</DialogTitle>
          </DialogHeader>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nome da busca (ex.: Prefeito de Joinville)"
            aria-label="Nome da busca salva"
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.nativeEvent.isComposing &&
                e.keyCode !== 229
              ) {
                handleSave()
              }
            }}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={saving || !name.trim()}>
              {saving ? "Salvando..." : "Salvar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
