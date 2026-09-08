"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import {
  processLeadsAction,
  searchLocalBusinessLeadsAction,
} from "@/app/actions/leads"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

type Stats = {
  total: number
  qualified: number
  discarded: number
  enrichCalls: number
  enrichSaved: number
}

/** SC → Sul → polos BR (extração redirecionada do default US) */
const HUBS: { id: string; label: string; group: string }[] = [
  // Santa Catarina
  { id: "floripa", label: "Florianópolis", group: "SC" },
  { id: "sao-jose", label: "São José", group: "SC" },
  { id: "joinville", label: "Joinville", group: "SC" },
  { id: "blumenau", label: "Blumenau", group: "SC" },
  { id: "itajai", label: "Itajaí", group: "SC" },
  { id: "balneario", label: "Balneário Camboriú", group: "SC" },
  { id: "criciuma", label: "Criciúma", group: "SC" },
  { id: "chapeco", label: "Chapecó", group: "SC" },
  { id: "lages", label: "Lages", group: "SC" },
  // Sul
  { id: "curitiba", label: "Curitiba", group: "Sul" },
  { id: "londrina", label: "Londrina", group: "Sul" },
  { id: "maringa", label: "Maringá", group: "Sul" },
  { id: "porto-alegre", label: "Porto Alegre", group: "Sul" },
  { id: "caxias", label: "Caxias do Sul", group: "Sul" },
  // Brasil
  { id: "sao-paulo", label: "São Paulo", group: "Brasil" },
  { id: "campinas", label: "Campinas", group: "Brasil" },
  { id: "rio", label: "Rio de Janeiro", group: "Brasil" },
  { id: "bh", label: "Belo Horizonte", group: "Brasil" },
  { id: "brasilia", label: "Brasília", group: "Brasil" },
  { id: "goiania", label: "Goiânia", group: "Brasil" },
  { id: "recife", label: "Recife", group: "Brasil" },
  { id: "salvador", label: "Salvador", group: "Brasil" },
  { id: "fortaleza", label: "Fortaleza", group: "Brasil" },
  { id: "manaus", label: "Manaus", group: "Brasil" },
]

const QUERY_PRESETS = [
  "indústria",
  "software",
  "clínica",
  "hospital",
  "universidade",
  "construtora",
  "hotel",
  "startup",
  "cooperativa",
] as const

export function LeadIntakeForm() {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState<Stats | null>(null)

  const [name, setName] = useState("")
  const [title, setTitle] = useState("")
  const [company, setCompany] = useState("")
  const [industry, setIndustry] = useState("")
  const [linkedinUrl, setLinkedinUrl] = useState("")
  const [email, setEmail] = useState("")
  const [website, setWebsite] = useState("")

  const [bulk, setBulk] = useState("")
  const [localQuery, setLocalQuery] = useState("indústria")
  const [hubId, setHubId] = useState("joinville")
  const [localLimit, setLocalLimit] = useState(10)

  function submitLocal(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setStats(null)
    start(async () => {
      const res = await searchLocalBusinessLeadsAction({
        query: localQuery,
        hubId,
        // sempre Brasil — nunca default US do playground RapidAPI
        region: "br",
        language: "pt",
        limit: localLimit,
        process: true,
        mode: "search",
        endpoint: "both",
      })
      if (!res.ok) {
        setError(res.error)
        return
      }
      if (res.data.stats) setStats(res.data.stats)
      if (res.data.found === 0) {
        setError(
          "Nenhum negócio autenticado com telefone/site real nesta região. Tente outra cidade ou query.",
        )
      }
      router.refresh()
    })
  }

  function submitOne(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setStats(null)
    start(async () => {
      const res = await processLeadsAction({
        leads: [
          {
            name,
            title,
            company,
            industry,
            linkedinUrl,
            email,
            source: "manual-ui",
          },
        ],
      })
      if (!res.ok) {
        setError(res.error)
        return
      }
      setStats(res.data.stats)
      setName("")
      setTitle("")
      setCompany("")
      setIndustry("")
      setLinkedinUrl("")
      setEmail("")
      setWebsite("")
      router.refresh()
    })
  }

  function submitBulk(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setStats(null)
    start(async () => {
      const lines = bulk
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
      const leads = lines.map((line) => {
        const [n, t, c, ind] = line.split("|").map((s) => s.trim())
        return {
          name: n || "Sem nome",
          title: t || "",
          company: c || "Sem empresa",
          industry: ind || undefined,
        }
      })
      if (!leads.length) {
        setError("Formato: Nome | Cargo | Empresa | Setor")
        return
      }
      const res = await processLeadsAction({ leads })
      if (!res.ok) {
        setError(res.error)
        return
      }
      setStats(res.data.stats)
      setBulk("")
      router.refresh()
    })
  }

  const groups = ["SC", "Sul", "Brasil"] as const

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <form
        onSubmit={submitLocal}
        className="grid gap-3 lg:col-span-2 rounded-lg border border-border p-4 bg-muted/20"
      >
        <p className="text-sm font-medium">
          Extração real · SC + Sul + Brasil · Maps autenticado
        </p>
        <p className="text-xs text-muted-foreground">
          Default do playground US foi redirecionado:{" "}
          <strong>region=br · language=pt</strong> · hubs SC/Sul/BR. Só entra
          negócio com ID + telefone/site. Enrich: local-business +{" "}
          <strong>google-maps-extractor2</strong> (details/photos pt-BR).
        </p>

        <div className="flex flex-wrap gap-1.5">
          {QUERY_PRESETS.map((q) => (
            <button
              key={q}
              type="button"
              className="rounded-full border border-border px-2.5 py-0.5 text-[11px] hover:bg-accent"
              onClick={() => setLocalQuery(q)}
            >
              {q}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_220px_90px_auto]">
          <div className="space-y-1.5">
            <Label htmlFor="lq">Query</Label>
            <Input
              id="lq"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder="indústria, clínica, software…"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="hub">Região / cidade</Label>
            <select
              id="hub"
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
              value={hubId}
              onChange={(e) => setHubId(e.target.value)}
            >
              {groups.map((g) => (
                <optgroup key={g} label={g === "SC" ? "Santa Catarina" : g === "Sul" ? "Sul (PR/RS)" : "Brasil (polos)"}>
                  {HUBS.filter((h) => h.group === g).map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="llim">Máx.</Label>
            <Input
              id="llim"
              type="number"
              min={1}
              max={15}
              value={localLimit}
              onChange={(e) => setLocalLimit(Number(e.target.value) || 10)}
            />
          </div>
          <div className="flex items-end">
            <Button type="submit" disabled={pending}>
              {pending ? "Extraindo…" : "Extrair BR reais"}
            </Button>
          </div>
        </div>
      </form>

      <form onSubmit={submitOne} className="grid gap-3">
        <p className="text-sm font-medium">Lead manual (decisor B2B)</p>
        <div className="space-y-1.5">
          <Label htmlFor="ln">Nome *</Label>
          <Input id="ln" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="lt">Cargo</Label>
          <Input
            id="lt"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="CMO, CEO, Head of Growth…"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="lc">Empresa *</Label>
          <Input id="lc" value={company} onChange={(e) => setCompany(e.target.value)} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="li">Setor</Label>
          <Input id="li" value={industry} onChange={(e) => setIndustry(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="lw">Website</Label>
          <Input
            id="lw"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://empresa.com.br"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="le">E-mail</Label>
          <Input id="le" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? "…" : "Qualificar"}
        </Button>
      </form>

      <form onSubmit={submitBulk} className="grid gap-3 content-start">
        <p className="text-sm font-medium">Lote manual</p>
        <p className="text-xs text-muted-foreground">Nome | Cargo | Empresa | Setor</p>
        <Textarea
          value={bulk}
          onChange={(e) => setBulk(e.target.value)}
          rows={10}
          className="font-mono text-xs"
        />
        <Button type="submit" variant="outline" disabled={pending}>
          Processar lote
        </Button>
      </form>

      {error && <p className="lg:col-span-2 text-sm text-destructive">{error}</p>}
      {stats && (
        <div className="lg:col-span-2 rounded-lg border border-border bg-muted/30 p-4 text-sm">
          <p className="font-medium">Resultado (autenticados · BR)</p>
          <ul className="mt-2 grid gap-1 text-muted-foreground sm:grid-cols-2">
            <li>Brutos / processados: {stats.total}</li>
            <li className="text-primary">
              Qualificados: {stats.qualified}
            </li>
            <li>Descartados: {stats.discarded}</li>
            <li>Enrich: {stats.enrichCalls}</li>
          </ul>
        </div>
      )}
    </div>
  )
}
