"use client"

import { useRef, useEffect, useState, useCallback } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import {
  Send,
  Loader2,
  Database,
  BarChart2,
  Users,
  FileText,
  RotateCcw,
  AlertCircle,
  RefreshCw,
  GraduationCap,
  Sparkles,
  TrendingUp,
  Shield,
  Newspaper,
} from "lucide-react"

// ── Sugestões por categoria ──────────────────────────────────────────────────
const SUGGESTION_GROUPS = [
  {
    label: "Briefings",
    Icon: FileText,
    items: [
      "Faça um briefing executivo dos últimos 7 dias.",
      "Qual o clima da cobertura midiática nesta semana?",
    ],
  },
  {
    label: "Análise Estratégica",
    Icon: TrendingUp,
    items: [
      "Identifique tendências editoriais na cobertura política de SC.",
      "Quais temas estão ganhando mais tração na imprensa catarinense?",
    ],
  },
  {
    label: "Gestão de Crise",
    Icon: Shield,
    items: [
      "Há algum risco reputacional emergindo na cobertura desta semana?",
      "Como está o sentimento geral da imprensa em relação ao governo estadual?",
    ],
  },
  {
    label: "Pauta & Fontes",
    Icon: Newspaper,
    items: [
      "Quem são as personalidades mais citadas na imprensa catarinense?",
      "Quais organizações dominam a cobertura no norte de SC?",
    ],
  },
]

// ── Labels e ícones por tool ─────────────────────────────────────────────────
const TOOL_META: Record<string, { label: string; Icon: React.ElementType }> = {
  buscarArtigos:    { label: "Consultando arquivo de menções",    Icon: Database  },
  estatisticas:     { label: "Calculando métricas editoriais",    Icon: BarChart2 },
  entidades:        { label: "Mapeando entidades e atores",       Icon: Users     },
  resumirCobertura: { label: "Elaborando briefing estratégico",   Icon: FileText  },
}

function estimateTokens(text: string) {
  return Math.ceil(text.length / 4)
}

// ── Componente de avatar do consultor ────────────────────────────────────────
function ConsultantAvatar({ small = false }: { small?: boolean }) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-[4px] border border-border bg-muted",
        small ? "size-6" : "size-8",
      )}
      aria-hidden="true"
    >
      <GraduationCap
        className={cn("text-primary", small ? "size-3.5" : "size-4")}
        strokeWidth={1.5}
      />
    </div>
  )
}

// ── Componente principal ─────────────────────────────────────────────────────
export function IntelligenceChat() {
  const [input, setInput] = useState("")
  const [totalTokens, setTotalTokens] = useState(0)
  const [activeGroup, setActiveGroup] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const { messages, sendMessage, status, error, setMessages } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  })

  const busy = status === "submitted" || status === "streaming"
  const hasMessages = messages.length > 0

  // Se a última mensagem do assistente já tem texto, um erro de stream
  // (ex: rate limit transitório do Groq) significa resposta interrompida —
  // e não uma falha total. Nesse caso mostramos um aviso discreto.
  const lastMessage = messages[messages.length - 1]
  const partialAnswer =
    !!error &&
    lastMessage?.role === "assistant" &&
    lastMessage.parts.some((p) => p.type === "text" && p.text.trim().length > 0)

  useEffect(() => {
    const total = messages.reduce((acc, m) => {
      return acc + m.parts.reduce((a, p) => a + (p.type === "text" ? estimateTokens(p.text) : 0), 0)
    }, 0)
    setTotalTokens(total)
  }, [messages])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, status])

  const submit = useCallback(
    (text: string) => {
      const trimmed = text.trim()
      if (!trimmed || busy) return
      sendMessage({ text: trimmed })
      setInput("")
      if (textareaRef.current) textareaRef.current.style.height = "auto"
    },
    [busy, sendMessage],
  )

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
      e.preventDefault()
      submit(input)
    }
  }

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value)
    const el = e.target
    el.style.height = "auto"
    el.style.height = Math.min(el.scrollHeight, 180) + "px"
  }

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col">

      {/* ── Cabeçalho ─────────────────────────────────────────────────────── */}
      <div className="mb-3 rounded-[4px] border border-border bg-card px-4 py-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-[4px] border border-primary/40 bg-[rgba(255,153,0,0.14)]">
              <GraduationCap className="size-5 text-primary" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <div>
              <div className="mb-0.5 flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-widest text-primary">
                  TACOCLIP IA
                </span>
                <span className="mc-live">LIVE</span>
              </div>
              <h1 className="text-[18px] font-medium leading-tight tracking-tight text-foreground text-balance">
                Jornalista Lu Toledo
              </h1>
              <p className="mt-0.5 text-[11px] text-muted-foreground text-pretty">
                Mestranda em Jornalismo · UFSC · Assessoria de Imprensa & Análise Estratégica
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {hasMessages && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 gap-1.5 rounded-[4px] text-[11px] text-muted-foreground hover:bg-muted hover:text-foreground"
                onClick={() => setMessages([])}
                aria-label="Nova conversa"
              >
                <RotateCcw className="size-3" aria-hidden="true" />
                Nova conversa
              </Button>
            )}
            {totalTokens > 0 && (
              <span className="hidden font-mono text-[10px] text-muted-foreground sm:inline" aria-live="polite">
                ~{totalTokens.toLocaleString("pt-BR")} tokens
              </span>
            )}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-border pt-3">
          {[
            { icon: GraduationCap, text: "Mestranda UFSC" },
            { icon: Sparkles,      text: "16+ anos de experiência" },
            { icon: TrendingUp,    text: "Análise Estratégica de Mídia" },
            { icon: Shield,        text: "Gestão de Crise Reputacional" },
          ].map(({ icon: Icon, text }) => (
            <span key={text} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Icon className="size-3 text-primary" strokeWidth={1.5} aria-hidden="true" />
              {text}
            </span>
          ))}
        </div>
      </div>

      {/* ── Área de mensagens ─────────────────────────────────────────────── */}
      <div
        className="flex flex-1 flex-col gap-5 overflow-y-auto py-2"
        aria-live="polite"
        aria-label="Histórico de conversa com o consultor"
      >

        {/* Sugestões iniciais */}
        {!hasMessages && (
          <div className="flex flex-col gap-4 py-1">
            <p className="text-xs text-muted-foreground text-center">
              Selecione uma área de análise ou faça sua própria pergunta
            </p>

            {/* Tabs de categoria */}
            <div className="flex flex-wrap gap-2 justify-center">
              {SUGGESTION_GROUPS.map((g) => (
                <button
                  key={g.label}
                  type="button"
                  onClick={() => setActiveGroup(activeGroup === g.label ? null : g.label)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-[4px] border px-3 py-1.5 text-[12px] font-medium transition-colors duration-150",
                    activeGroup === g.label
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
                  )}
                >
                  <g.Icon className="size-3" strokeWidth={1.5} aria-hidden="true" />
                  {g.label}
                </button>
              ))}
            </div>

            {/* Sugestões da categoria ativa (ou todas) */}
            <div className="flex flex-col gap-2">
              {(activeGroup
                ? SUGGESTION_GROUPS.filter((g) => g.label === activeGroup)
                : SUGGESTION_GROUPS
              ).map((group) => (
                <div key={group.label} className={cn(!activeGroup && "contents")}>
                  {activeGroup && (
                    <p className="text-xs font-medium text-muted-foreground mb-1">
                      {group.label}
                    </p>
                  )}
                  {group.items.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => submit(s)}
                      className="group w-full rounded-[4px] border border-border bg-card px-4 py-3 text-left text-[13px] text-muted-foreground transition-colors duration-150 hover:border-primary/50 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                    >
                      <span className="line-clamp-1">{s}</span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Mensagens */}
        {messages.map((message) => (
          <div
            key={message.id}
            className={cn(
              "flex gap-3",
              message.role === "user" ? "flex-row-reverse" : "flex-row",
            )}
          >
            {/* Avatar */}
            {message.role === "assistant" && (
              <div className="mt-0.5 shrink-0">
                <ConsultantAvatar small />
              </div>
            )}

            <div className={cn("flex flex-col gap-1.5 min-w-0", message.role === "user" ? "items-end" : "items-start max-w-[92%]")}>
              {message.parts.map((part, i) => {

                // Texto do usuário
                if (part.type === "text" && message.role === "user") {
                  return (
                    <div
                      key={i}
                      className="max-w-[80%] rounded-2xl rounded-tr-sm bg-foreground px-4 py-2.5 text-sm leading-relaxed text-foreground"
                    >
                      {part.text}
                    </div>
                  )
                }

                // Texto do assistente — markdown editorial
                if (part.type === "text" && message.role === "assistant") {
                  return (
                    <div
                      key={i}
                      className="w-full rounded-[4px] border border-border bg-card px-4 py-3"
                    >
                      {/* Label do consultor */}
                      <div className="mb-3 flex items-center gap-2 pb-2.5 border-b border-border/60">
                        <GraduationCap className="size-3.5 text-primary shrink-0" strokeWidth={1.5} aria-hidden="true" />
                        <span className="text-xs font-mono tracking-wider text-muted-foreground uppercase">
                          Análise · Lu Toledo
                        </span>
                        {/* Cursor piscante durante streaming */}
                        {status === "streaming" && i === message.parts.length - 1 && (
                          <span
                            className="ml-auto inline-block h-3.5 w-0.5 animate-pulse bg-primary"
                            aria-hidden="true"
                          />
                        )}
                      </div>

                      {/* Corpo em markdown */}
                      <div
                        className={cn(
                          "prose prose-sm max-w-none text-foreground",
                          "[&_a]:text-primary [&_a]:no-underline [&_a:hover]:underline",
                          "[&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-xs [&_code]:font-mono",
                          "[&_pre]:bg-muted [&_pre]:rounded-lg [&_pre]:p-3 [&_pre]:text-xs",
                          "[&_h1]:text-base [&_h1]:font-medium [&_h1]:mt-4 [&_h1]:mb-1.5 [&_h1]:text-foreground",
                          "[&_h2]:text-sm [&_h2]:font-medium [&_h2]:mt-3 [&_h2]:mb-1 [&_h2]:text-foreground",
                          "[&_h3]:text-sm [&_h3]:font-semibold [&_h3]:mt-2.5 [&_h3]:mb-0.5",
                          "[&_p]:leading-relaxed [&_p]:my-1.5",
                          "[&_ul]:pl-4 [&_ul]:my-1.5 [&_li]:my-0.5",
                          "[&_ol]:pl-4 [&_ol]:my-1.5",
                          "[&_strong]:text-foreground [&_strong]:font-semibold",
                          "[&_blockquote]:border-l-2 [&_blockquote]:border-primary [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground [&_blockquote]:italic",
                          "[&_table]:text-xs [&_table]:w-full",
                          "[&_th]:border [&_th]:border-border [&_th]:bg-muted [&_th]:px-2 [&_th]:py-1 [&_th]:text-left [&_th]:font-medium",
                          "[&_td]:border [&_td]:border-border [&_td]:px-2 [&_td]:py-1",
                          "[&_hr]:border-border [&_hr]:my-3",
                        )}
                      >
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{part.text}</ReactMarkdown>
                      </div>
                    </div>
                  )
                }

                // Tool call (AI SDK v7: type === "dynamic-tool")
                if (part.type === "dynamic-tool") {
                  const meta = TOOL_META[part.toolName] ?? { label: part.toolName, Icon: Database }
                  const running = part.state === "input-streaming" || part.state === "input-available"
                  return (
                    <div
                      key={i}
                      className={cn(
                        "flex items-center gap-2.5 rounded-[4px] border px-3 py-1.5 text-xs font-medium transition-colors",
                        running
                          ? "border-primary/40 bg-accent text-primary"
                          : "border-border bg-muted text-muted-foreground",
                      )}
                      aria-label={running ? `Em execução: ${meta.label}` : `Concluído: ${meta.label}`}
                    >
                      {running ? (
                        <Loader2 className="size-3 animate-spin shrink-0" aria-hidden="true" />
                      ) : (
                        <meta.Icon className="size-3 shrink-0" aria-hidden="true" />
                      )}
                      <span>{meta.label}</span>
                    </div>
                  )
                }

                return null
              })}
            </div>
          </div>
        ))}

        {/* Aguardando (antes do primeiro token) */}
        {status === "submitted" && (
          <div className="flex items-center gap-3 text-sm text-muted-foreground" role="status">
            <ConsultantAvatar small />
            <span className="flex items-center gap-2">
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              Consultando o banco de dados de imprensa…
            </span>
          </div>
        )}

        {/* Resposta interrompida (já há texto parcial) — aviso discreto */}
        {error && partialAnswer && (
          <div
            role="status"
            className="flex items-center gap-2 px-1 text-xs text-muted-foreground"
          >
            <AlertCircle className="size-3.5 shrink-0 text-muted-foreground/70" aria-hidden="true" />
            <span>Análise interrompida. Envie a pergunta novamente para continuar.</span>
          </div>
        )}

        {/* Falha total (nenhum texto foi gerado) — banner de erro */}
        {error && !partialAnswer && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-[4px] border border-border border-l-2 border-l-primary bg-muted px-4 py-3"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-destructive">Não foi possível concluir a análise</p>
              <p className="mt-0.5 text-xs text-pretty text-muted-foreground">
                Ocorreu uma falha temporária. Tente novamente ou use a{" "}
                <a href="/busca" className="text-primary hover:underline">busca inteligente</a>{" "}
                para análises em tempo real.
              </p>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* ── Barra de entrada ──────────────────────────────────────────────── */}
      <div className="mt-3 rounded-[4px] border border-border bg-card p-3">
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            submit(input)
          }}
        >
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder="Faça uma pergunta estratégica sobre a cobertura midiática de SC…"
            aria-label="Pergunta para a Jornalista Lu Toledo"
            disabled={busy}
            rows={1}
            className="min-h-[40px] resize-none overflow-hidden border-0 bg-transparent px-1 py-2 text-sm leading-relaxed shadow-none focus-visible:ring-0 placeholder:text-muted-foreground/60"
          />
          <Button
            type="submit"
            disabled={busy || !input.trim()}
            aria-label="Enviar consulta"
            className="shrink-0 gap-2"
          >
            {busy ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="size-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline text-sm">Consultar</span>
          </Button>
        </form>
        <div className="mt-2 flex items-center justify-between px-1">
          <p className="text-xs text-muted-foreground/60">
            Enter para enviar · Shift+Enter para nova linha
          </p>
          <p className="text-xs font-mono text-muted-foreground/50">
            Llama 3.1 · Groq
          </p>
        </div>
      </div>

    </div>
  )
}
