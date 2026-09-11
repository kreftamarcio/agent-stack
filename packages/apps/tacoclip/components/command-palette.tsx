"use client"

import { useEffect, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { triggerIngest, triggerAnalysis } from "@/app/actions/admin"
import {
  Newspaper,
  MessageSquare,
  BarChart3,
  Rss,
  Users,
  Kanban,
  FolderKanban,
  Search,
  Target,
  Bot,
  Share2,
  Plug,
  Settings,
  RefreshCw,
  Sparkles,
  Loader2,
  ListChecks,
  CalendarRange,
  FileText,
  Palette,
  Mail,
} from "lucide-react"

const NAV_GROUPS: Array<{
  heading: string
  items: Array<{ label: string; href: string; icon: typeof BarChart3 }>
}> = [
  {
    heading: "Ops",
    items: [
      { label: "Comando", href: "/dashboard", icon: BarChart3 },
      { label: "Tarefas", href: "/tarefas", icon: ListChecks },
      { label: "Pauta & Redes", href: "/pauta", icon: CalendarRange },
      { label: "Comunicação 360", href: "/comunicacao", icon: Newspaper },
    ],
  },
  {
    heading: "Agência",
    items: [
      { label: "Imprensa (releases)", href: "/imprensa", icon: FileText },
      { label: "Produção (design/AV)", href: "/producao", icon: Palette },
      { label: "Jornalistas", href: "/jornalistas", icon: Users },
      { label: "Campanhas", href: "/campanhas", icon: Mail },
      { label: "Relatórios", href: "/relatorios", icon: FileText },
      { label: "Pipeline", href: "/pipeline", icon: Kanban },
      { label: "Clientes", href: "/clientes", icon: Users },
      { label: "Leads (ICP + score)", href: "/leads", icon: Target },
      { label: "Projetos", href: "/projetos", icon: FolderKanban },
    ],
  },
  {
    heading: "Intel",
    items: [
      { label: "Inteligência (chat)", href: "/inteligencia", icon: MessageSquare },
      { label: "Busca inteligente", href: "/busca", icon: Search },
      { label: "Social Instagram", href: "/social", icon: Share2 },
    ],
  },
  {
    heading: "Sistema",
    items: [
      { label: "Agentes", href: "/agentes", icon: Bot },
      { label: "Fontes", href: "/fontes", icon: Rss },
      { label: "Integrações (Drive)", href: "/integracoes", icon: Plug },
      { label: "Configurações", href: "/configuracoes", icon: Settings },
    ],
  },
]

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const router = useRouter()

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((prev) => !prev)
      }
    }
    function onOpenEvent() {
      setOpen(true)
    }
    document.addEventListener("keydown", onKeyDown)
    document.addEventListener("tacoclip:open-palette", onOpenEvent)
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      document.removeEventListener("tacoclip:open-palette", onOpenEvent)
    }
  }, [])

  function go(href: string) {
    setOpen(false)
    setStatus(null)
    router.push(href)
  }

  function runColetar() {
    setStatus(null)
    startTransition(async () => {
      try {
        const r = await triggerIngest()
        setStatus(`Coleta: ${r.articlesNew} novos · ${r.aiAnalyzed} IA`)
        router.refresh()
      } catch {
        setStatus("Falha na coleta")
      }
    })
  }

  function runAnalisar() {
    setStatus(null)
    startTransition(async () => {
      try {
        const r = await triggerAnalysis(45)
        if (r.error) {
          setStatus(
            `IA: +${r.analyzed} · restam ${r.remaining} · ${r.error}`,
          )
          return
        }
        setStatus(
          `IA: +${r.analyzed} analisadas · restam ${r.remaining.toLocaleString("pt-BR")}`,
        )
        router.refresh()
      } catch {
        setStatus("Falha na análise de IA")
      }
    })
  }

  return (
    <CommandDialog open={open} onOpenChange={setOpen} title="Mission Control">
      <CommandInput placeholder="Ir, coletar, analisar…" />
      <CommandList>
        <CommandEmpty>Nada encontrado.</CommandEmpty>

        <CommandGroup heading="Ações — cuidado: executam de verdade">
          <CommandItem
            disabled={pending}
            onSelect={runColetar}
            className="rounded-[4px]"
          >
            {pending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <RefreshCw className="size-4 text-primary" aria-hidden />
            )}
            <span>Coletar imprensa agora</span>
            <span className="ml-auto font-mono text-[10px] text-muted-foreground">
              INGEST
            </span>
          </CommandItem>
          <CommandItem
            disabled={pending}
            onSelect={runAnalisar}
            className="rounded-[4px]"
          >
            {pending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <Sparkles className="size-4 text-primary" aria-hidden />
            )}
            <span>Analisar fila de IA</span>
            <span className="ml-auto font-mono text-[10px] text-muted-foreground">
              AI
            </span>
          </CommandItem>
        </CommandGroup>

        {status && (
          <div
            className="border-t border-border px-3 py-2 font-mono text-[11px] text-primary"
            role="status"
            aria-live="polite"
          >
            {status}
          </div>
        )}

        <CommandSeparator />

        {NAV_GROUPS.map((group) => (
          <CommandGroup key={group.heading} heading={group.heading}>
            {group.items.map((page) => (
              <CommandItem
                key={page.href}
                onSelect={() => go(page.href)}
                className="rounded-[4px]"
              >
                <page.icon className="size-4" aria-hidden />
                {page.label}
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
    </CommandDialog>
  )
}
