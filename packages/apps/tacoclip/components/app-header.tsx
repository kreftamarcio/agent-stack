"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState } from "react"
import { authClient } from "@/lib/auth-client"
import { triggerIngest } from "@/app/actions/admin"
import { Button } from "@/components/ui/button"
import { RefreshCw, LogOut, Command } from "lucide-react"
import { TacoMark } from "@/components/taco-mark"
import { cn } from "@/lib/utils"

const NAV = [
  { href: "/", label: "Feed" },
  { href: "/busca", label: "Busca" },
  { href: "/inteligencia", label: "Inteligência" },
  { href: "/clientes", label: "Clientes" },
  { href: "/pipeline", label: "Pipeline" },
  { href: "/projetos", label: "Projetos" },
  { href: "/leads", label: "Leads" },
  { href: "/agentes", label: "Agentes" },
  { href: "/social", label: "Social" },
  { href: "/integracoes", label: "Integrações" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/fontes", label: "Fontes" },
  { href: "/configuracoes", label: "Config" },
]

export function AppHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const [ingesting, setIngesting] = useState(false)
  const [ingestMsg, setIngestMsg] = useState<string | null>(null)

  async function handleIngest() {
    setIngesting(true)
    setIngestMsg(null)
    try {
      const r = await triggerIngest()
      setIngestMsg(`${r.articlesNew} novos · ${r.aiAnalyzed} analisados`)
      router.refresh()
    } catch {
      setIngestMsg("Falha na coleta")
    } finally {
      setIngesting(false)
      setTimeout(() => setIngestMsg(null), 8000)
    }
  }

  async function handleSignOut() {
    await authClient.signOut()
    router.push("/sign-in")
    router.refresh()
  }

  return (
    <header className="border-b border-border sticky top-0 z-40 bg-background">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 min-w-0">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <TacoMark className="h-8 w-8 shrink-0" />
            <span className="text-xl font-bold tracking-wide text-foreground">
              TA<span className="text-primary">C</span>O
              <span className="font-normal text-muted-foreground">CLIP</span>
            </span>
            <span className="sr-only">TACOCLIP — página inicial</span>
          </Link>
          <nav aria-label="Navegação principal" className="flex items-center gap-1">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "px-3 py-1.5 rounded-md text-sm transition-colors",
                  pathname === item.href ||
                    (item.href !== "/" && pathname.startsWith(item.href))
                    ? "bg-accent text-accent-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {ingestMsg && (
            <span className="text-xs text-muted-foreground hidden md:inline" aria-live="polite">
              {ingestMsg}
            </span>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={handleIngest}
            disabled={ingesting}
            className="gap-2 bg-transparent"
          >
            <RefreshCw className={cn("size-4", ingesting && "animate-spin")} aria-hidden />
            <span className="hidden sm:inline">
              {ingesting ? "Coletando..." : "Atualizar agora"}
            </span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 text-muted-foreground hidden md:flex"
            onClick={() =>
              document.dispatchEvent(new CustomEvent("tacoclip:open-palette"))
            }
          >
            <Command className="size-3.5" aria-hidden />
            <span className="text-xs">K</span>
            <span className="sr-only">Abrir paleta de comandos</span>
          </Button>
          <Button variant="ghost" size="icon" onClick={handleSignOut} aria-label="Sair">
            <LogOut className="size-4" aria-hidden />
          </Button>
        </div>
      </div>
    </header>
  )
}
