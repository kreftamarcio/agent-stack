"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

type CommentRow = {
  pk?: string
  text: string
  likes?: number
  user?: string
  verified?: boolean
  created_at?: number
}

type ApiOk = {
  ok: true
  mediaId: string
  total: number
  verifiedUsers: number
  withLikes: number
  top: Array<{ text: string; likes: number; user: string; verified: boolean }>
  comments: CommentRow[]
}

export function InstagramCommentsPanel() {
  const [mediaId, setMediaId] = useState("3410747375005229467")
  const [amount, setAmount] = useState(50)
  const [pending, start] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<ApiOk | null>(null)

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setData(null)
    start(async () => {
      try {
        const res = await fetch("/api/social/instagram/comments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mediaId: mediaId.trim(), amount }),
        })
        const json = await res.json()
        if (!res.ok || !json.ok) {
          setError(json.error || `HTTP ${res.status}`)
          return
        }
        setData(json as ApiOk)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Falha na requisição")
      }
    })
  }

  return (
    <Card className="rounded-[4px] border-border shadow-none">
      <CardHeader className="border-b border-border py-3">
        <CardTitle className="text-[13px] font-medium">
          Instagram · comentários (API real)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        <p className="text-[12px] text-muted-foreground">
          Usa <code className="font-mono text-[11px] text-primary">instagram-scraper-ai1</code>{" "}
          — só <strong className="text-foreground">media_id numérico</strong>. Dados
          autenticados, ordenados por likes. Sem inventar texto.
        </p>
        <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-[1fr_100px_auto]">
          <div className="space-y-1.5">
            <Label htmlFor="mediaId" className="text-[11px] text-muted-foreground">
              media_id
            </Label>
            <Input
              id="mediaId"
              value={mediaId}
              onChange={(e) => setMediaId(e.target.value)}
              placeholder="3410747375005229467"
              required
              className="h-9 rounded-[4px] border-border bg-muted"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="amount">Qtd</Label>
            <Input
              id="amount"
              type="number"
              min={1}
              max={100}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value) || 50)}
            />
          </div>
          <div className="flex items-end">
            <Button type="submit" disabled={pending}>
              {pending ? "Buscando…" : "Analisar comentários"}
            </Button>
          </div>
        </form>

        {error && <p className="text-sm text-destructive">{error}</p>}

        {data && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2 text-xs">
              <Badge variant="secondary">total {data.total}</Badge>
              <Badge variant="secondary">com likes {data.withLikes}</Badge>
              <Badge variant="secondary">verificados {data.verifiedUsers}</Badge>
              <Badge>media {data.mediaId}</Badge>
            </div>
            <ul className="max-h-80 space-y-2 overflow-y-auto text-sm">
              {(data.top?.length ? data.top : data.comments?.slice(0, 20) || []).map(
                (c, idx) => (
                  <li
                    key={idx}
                    className="rounded-md border border-border px-3 py-2"
                  >
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>@{c.user || "anon"}</span>
                      {c.verified && <Badge className="text-[10px]">âœ“</Badge>}
                      <span>· {c.likes ?? 0} likes</span>
                    </div>
                    <p className="mt-1 whitespace-pre-wrap">{c.text}</p>
                  </li>
                ),
              )}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
