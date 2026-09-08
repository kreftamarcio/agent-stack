import { REGION_LABELS } from "@/lib/catalog"

export { REGION_LABELS }

// Badge de tipo do veículo derivado do adaptador + nome (Portal/Rádio/TV/
// Colunista/YouTube/Bluesky) — decisão de derivar em código para não
// duplicar dado no banco.
export function vehicleKind(opts: {
  type: string
  name: string
  isColumnist: boolean
}): string {
  if (opts.isColumnist) return "Colunista"
  if (opts.type === "youtube") return "YouTube"
  if (opts.type === "bluesky") return "Bluesky"
  if (opts.type === "twitter") return "X / Twitter"
  if (/r[áa]dio|cbn/i.test(opts.name)) return "Rádio"
  if (/tv|band|scc|ric/i.test(opts.name)) return "TV"
  return "Portal"
}

export const SENTIMENT_LABELS: Record<string, string> = {
  positivo: "Positivo",
  neutro: "Neutro",
  negativo: "Negativo",
}

export const SOURCE_STATUS_LABELS: Record<string, string> = {
  active: "Ativa",
  error: "Erro",
  discovered: "Descoberta",
  unsupported: "Sem suporte",
  ignored: "Ignorada",
}

export function formatDate(iso: string | null): string {
  if (!iso) return "sem data"
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  })
}
