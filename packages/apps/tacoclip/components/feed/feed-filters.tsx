"use client"

import { useState } from "react"
import type { FeedParams } from "@/app/actions/feed"
import { CATEGORIES } from "@/lib/catalog"
import { REGION_LABELS } from "@/lib/labels"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SlidersHorizontal, X } from "lucide-react"

const ALL = "__all__"

type SourceOption = { id: number; name: string; type: string; region: string }

export function FeedFilters({
  params,
  sources,
  onChange,
  onClear,
}: {
  params: FeedParams
  sources: SourceOption[]
  onChange: (patch: Partial<FeedParams>) => void
  onClear: () => void
}) {
  const [open, setOpen] = useState(false)

  const hasFilters =
    params.sourceId ||
    params.type ||
    params.region ||
    params.category ||
    params.sentiment ||
    params.dateFrom ||
    params.dateTo ||
    params.onlyHighlights

  const activeCount = [
    params.sourceId, params.type, params.region, params.category,
    params.sentiment, params.dateFrom, params.dateTo, params.onlyHighlights,
  ].filter(Boolean).length

  return (
    <div className="flex flex-col gap-3 rounded-[4px] border border-border bg-card p-3">
      {/* Cabeçalho dos filtros — sempre visível */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          Filtros avançados
          {activeCount > 0 && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
              {activeCount}
            </span>
          )}
        </button>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={onClear} className="h-7 gap-1 px-2">
            <X className="size-3.5" aria-hidden="true" />
            Limpar
          </Button>
        )}
      </div>

      {/* Painel colapsável */}
      {open && (
      <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <Select
          value={params.sourceId ? String(params.sourceId) : ALL}
          onValueChange={(v) => onChange({ sourceId: v === ALL ? undefined : Number(v) })}
          items={{
            [ALL]: "Todos os veículos",
            ...Object.fromEntries(sources.map((s) => [String(s.id), s.name])),
          }}
        >
          <SelectTrigger aria-label="Filtrar por veículo">
            <SelectValue placeholder="Veículo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todos os veículos</SelectItem>
            {sources.map((s) => (
              <SelectItem key={s.id} value={String(s.id)}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={params.region ?? ALL}
          onValueChange={(v) => onChange({ region: v && v !== ALL ? v : undefined })}
          items={{ [ALL]: "Todas as regiões", ...REGION_LABELS }}
        >
          <SelectTrigger aria-label="Filtrar por região">
            <SelectValue placeholder="Região" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todas as regiões</SelectItem>
            {Object.entries(REGION_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={params.category ?? ALL}
          onValueChange={(v) => onChange({ category: v && v !== ALL ? v : undefined })}
          items={{
            [ALL]: "Todas as categorias",
            ...Object.fromEntries(CATEGORIES.map((c) => [c, c])),
          }}
        >
          <SelectTrigger aria-label="Filtrar por categoria">
            <SelectValue placeholder="Categoria" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todas as categorias</SelectItem>
            {CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={params.sentiment ?? ALL}
          onValueChange={(v) =>
            onChange({
              sentiment: v === ALL ? undefined : (v as FeedParams["sentiment"]),
            })
          }
          items={{
            [ALL]: "Todo sentimento",
            positivo: "Positivo",
            neutro: "Neutro",
            negativo: "Negativo",
          }}
        >
          <SelectTrigger aria-label="Filtrar por sentimento">
            <SelectValue placeholder="Sentimento" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todo sentimento</SelectItem>
            <SelectItem value="positivo">Positivo</SelectItem>
            <SelectItem value="neutro">Neutro</SelectItem>
            <SelectItem value="negativo">Negativo</SelectItem>
          </SelectContent>
        </Select>

        <Input
          type="date"
          value={params.dateFrom || ""}
          onChange={(e) => onChange({ dateFrom: e.target.value || undefined })}
          aria-label="Data inicial"
        />
        <Input
          type="date"
          value={params.dateTo || ""}
          onChange={(e) => onChange({ dateTo: e.target.value || undefined })}
          aria-label="Data final"
        />
      </div>

      <div className="flex items-center gap-2">
        <Switch
          id="highlights"
          checked={params.onlyHighlights ?? false}
          onCheckedChange={(checked) =>
            onChange({ onlyHighlights: checked || undefined })
          }
        />
        <Label htmlFor="highlights" className="text-sm text-muted-foreground">
          Somente destaques (relevância ≥ 7)
        </Label>
      </div>
      </>
      )}
    </div>
  )
}
