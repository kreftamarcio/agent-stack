"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { createClientAction } from "@/app/actions/clients"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function CreateClientForm() {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [company, setCompany] = useState("")

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    start(async () => {
      const res = await createClientAction({ name, email, company })
      if (!res.ok) {
        setError(res.error)
        return
      }
      setName("")
      setEmail("")
      setCompany("")
      router.push(`/clientes/${res.data.id}`)
      router.refresh()
    })
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2">
      <div className="sm:col-span-2 space-y-1.5">
        <Label htmlFor="client-name">Nome *</Label>
        <Input
          id="client-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder="Cliente / marca"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="client-email">E-mail</Label>
        <Input
          id="client-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="contato@empresa.com"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="client-company">Empresa</Label>
        <Input
          id="client-company"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="Razão social"
        />
      </div>
      {error && <p className="sm:col-span-2 text-sm text-destructive">{error}</p>}
      <div className="sm:col-span-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando…" : "Criar cliente"}
        </Button>
      </div>
    </form>
  )
}
