"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { authClient } from "@/lib/auth-client"
import { triggerIngest } from "@/app/actions/admin"
import { Button } from "@/components/ui/button"
import { TacoMark } from "@/components/taco-mark"
import { cn } from "@/lib/utils"
import type { ComponentType } from "react"
import {
  LayoutDashboard,
  Megaphone,
  Mail,
  FileText,
  Search,
  Brain,
  Users,
  Kanban,
  FolderKanban,
  Target,
  Bot,
  Share2,
  Plug,
  Rss,
  Settings,
  RefreshCw,
  LogOut,
  Command,
  CalendarRange,
  ListChecks,
  Palette,
  PanelLeftClose,
  PanelLeft,
} from "lucide-react"

type NavItem = {
  href: string
  label: string
  icon: ComponentType<{ className?: string }>
  group?: string
}

/** IA Mission Control — ordem operacional da agência */
const NAV: NavItem[] = [
  { href: "/dashboard", label: "Comando", icon: LayoutDashboard, group: "Ops" },
  { href: "/tarefas", label: "Tarefas", icon: ListChecks, group: "Ops" },
  { href: "/pauta", label: "Pauta & Redes", icon: CalendarRange, group: "Ops" },
  { href: "/comunicacao", label: "Comunicação 360", icon: Megaphone, group: "Ops" },
  { href: "/imprensa", label: "Imprensa", icon: FileText, group: "Agência" },
  { href: "/producao", label: "Produção", icon: Palette, group: "Agência" },
  { href: "/jornalistas", label: "Jornalistas", icon: Users, group: "Agência" },
  { href: "/campanhas", label: "Campanhas", icon: Mail, group: "Agência" },
  { href: "/relatorios", label: "Relatórios", icon: FileText, group: "Agência" },
  { href: "/pipeline", label: "Pipeline", icon: Kanban, group: "Agência" },
  { href: "/clientes", label: "Clientes", icon: Users, group: "Agência" },
  { href: "/leads", label: "Leads", icon: Target, group: "Agência" },
  { href: "/projetos", label: "Projetos", icon: FolderKanban, group: "Agência" },
  { href: "/inteligencia", label: "Inteligência", icon: Brain, group: "Intel" },
  { href: "/busca", label: "Busca", icon: Search, group: "Intel" },
  { href: "/social", label: "Social", icon: Share2, group: "Intel" },
  { href: "/agentes", label: "Agentes", icon: Bot, group: "Sistema" },
  { href: "/fontes", label: "Fontes", icon: Rss, group: "Sistema" },
  { href: "/integracoes", label: "Integrações", icon: Plug, group: "Sistema" },
  { href: "/configuracoes", label: "Sistema", icon: Settings, group: "Sistema" },
]

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}

function crumbFor(pathname: string) {
  const hit = NAV.find((n) => isActive(pathname, n.href))
  const label = hit?.label ?? "TACOCLIP"
  return `TACOCLIP / ${label.toUpperCase()}`
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [collapsed, setCollapsed] = useState(false)
  const [ingesting, setIngesting] = useState(false)
  const [ingestMsg, setIngestMsg] = useState<string | null>(null)

  const crumb = useMemo(() => crumbFor(pathname), [pathname])

  async function handleIngest() {
    setIngesting(true)
    setIngestMsg(null)
    try {
      const r = await triggerIngest()
      setIngestMsg(`${r.articlesNew} novos · ${r.aiAnalyzed} IA`)
      router.refresh()
    } catch {
      setIngestMsg("Falha na coleta")
    } finally {
      setIngesting(false)
      setTimeout(() => setIngestMsg(null), 6000)
    }
  }

  async function handleSignOut() {
    await authClient.signOut()
    router.push("/sign-in")
    router.refresh()
  }

  const navBlocks = useMemo(() => {
    const blocks: { group: string; items: NavItem[] }[] = []
    for (const item of NAV) {
      const g = item.group ?? ""
      const last = blocks[blocks.length - 1]
      if (!last || last.group !== g) blocks.push({ group: g, items: [item] })
      else last.items.push(item)
    }
    return blocks
  }, [])

  return (
    <div className="mc-shell flex">
      {/* Rail */}
      <aside
        className={cn(
          "sticky top-0 z-40 hidden h-svh flex-col border-r border-border bg-sidebar md:flex",
          collapsed ? "w-14" : "w-[220px]",
        )}
      >
        <div
          className={cn(
            "flex h-12 items-center border-b border-border",
            collapsed ? "justify-center px-1" : "gap-2 px-3",
          )}
        >
          <Link href="/dashboard" className="flex min-w-0 items-center gap-2">
            <TacoMark className="size-7 shrink-0" />
            {!collapsed && (
              <span className="truncate text-[15px] font-semibold tracking-wide text-foreground">
                TACO<span className="text-primary">CLIP</span>
              </span>
            )}
          </Link>
        </div>

        <nav
          aria-label="Navegação principal"
          className="flex-1 space-y-3 overflow-y-auto px-2 py-3"
        >
          {navBlocks.map((block) => (
            <div key={block.group || "main"} className="space-y-0.5">
              {!collapsed && block.group && (
                <p className="px-2 font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                  {block.group}
                </p>
              )}
              {block.items.map((item) => {
                const active = isActive(pathname, item.href)
                const Icon = item.icon
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={item.label}
                    data-active={active ? "true" : "false"}
                    className={cn(
                      "mc-nav-item",
                      collapsed && "justify-center px-0",
                      active && collapsed && "border-l-0 bg-accent text-primary",
                    )}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden />
                    {!collapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </Link>
                )
              })}
            </div>
          ))}
        </nav>

        <div className="border-t border-border p-2">
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="mc-nav-item w-full justify-center"
            aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
          >
            {collapsed ? (
              <PanelLeft className="size-4" />
            ) : (
              <>
                <PanelLeftClose className="size-4" />
                <span>Recolher</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="mc-topbar">
          <p className="mc-crumb hidden sm:block">{crumb}</p>

          <button
            type="button"
            onClick={() =>
              document.dispatchEvent(new CustomEvent("tacoclip:open-palette"))
            }
            className="ml-auto flex h-8 min-w-0 max-w-md flex-1 items-center gap-2 rounded-[4px] border border-border bg-muted px-3 text-left text-[12px] text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground sm:ml-4"
          >
            <Command className="size-3.5 shrink-0 text-primary" aria-hidden />
            <span className="truncate">Pergunte ou execute…</span>
            <kbd className="ml-auto hidden font-mono text-[10px] text-muted-foreground sm:inline">
              Ctrl+K
            </kbd>
          </button>

          <div className="flex items-center gap-1.5">
            {ingestMsg && (
              <span
                className="hidden font-mono text-[10px] text-muted-foreground lg:inline"
                aria-live="polite"
              >
                {ingestMsg}
              </span>
            )}
            <span className="mc-live hidden md:inline-flex" title="Sistema">
              LIVE
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleIngest}
              disabled={ingesting}
              className="h-8 gap-1.5 rounded-[4px] border-border bg-transparent text-[12px]"
            >
              <RefreshCw
                className={cn("size-3.5", ingesting && "animate-spin")}
                aria-hidden
              />
              <span className="hidden sm:inline">
                {ingesting ? "Coletando…" : "Coletar"}
              </span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleSignOut}
              aria-label="Sair"
              className="size-8 rounded-[4px] text-muted-foreground hover:text-foreground"
            >
              <LogOut className="size-4" aria-hidden />
            </Button>
          </div>
        </header>

        {/* Mobile nav strip */}
        <nav
          aria-label="Navegação mobile"
          className="flex gap-1 overflow-x-auto border-b border-border bg-background px-2 py-2 md:hidden"
        >
          {NAV.map((item) => {
            const active = isActive(pathname, item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "shrink-0 rounded-[4px] px-2.5 py-1.5 text-[11px]",
                  active
                    ? "bg-accent text-primary"
                    : "text-muted-foreground",
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <main className="mc-main">
          <div className="mc-page mc-fade">{children}</div>
        </main>
      </div>
    </div>
  )
}
