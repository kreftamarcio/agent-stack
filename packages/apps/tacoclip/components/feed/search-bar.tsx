"use client"

import { useRef, useState, useEffect, useCallback } from "react"
import { Search, X, Clock, TrendingUp, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

const HISTORY_KEY = "tacoclip:search-history"
const MAX_HISTORY = 8

const TRENDING = [
  "Unicesumar",
  "Macromaq",
  "Assembleia Legislativa SC",
  "Governo de SC",
  "Joinville",
  "Florianópolis",
]

function getHistory(): string[] {
  if (typeof window === "undefined") return []
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]")
  } catch {
    return []
  }
}

function pushHistory(q: string) {
  if (!q.trim()) return
  const prev = getHistory().filter((h) => h !== q)
  localStorage.setItem(HISTORY_KEY, JSON.stringify([q, ...prev].slice(0, MAX_HISTORY)))
}

function clearHistory() {
  localStorage.removeItem(HISTORY_KEY)
}

interface SearchBarProps {
  value: string
  onChange: (q: string) => void
  total?: number
  isLoading?: boolean
}

export function SearchBar({ value, onChange, total, isLoading }: SearchBarProps) {
  const [draft, setDraft] = useState(value)
  const [focused, setFocused] = useState(false)
  const [history, setHistory] = useState<string[]>([])
  const inputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Sincroniza draft quando valor externo muda (ex: limpar filtros)
  useEffect(() => {
    setDraft(value)
  }, [value])

  // Carrega histórico ao montar
  useEffect(() => {
    setHistory(getHistory())
  }, [])

  // Debounce: dispara busca 350ms após parar de digitar
  const handleChange = useCallback(
    (q: string) => {
      setDraft(q)
      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(() => {
        onChange(q.trim() || "")
      }, 350)
    },
    [onChange],
  )

  function submit(q: string) {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    const trimmed = q.trim()
    setDraft(trimmed)
    onChange(trimmed || "")
    if (trimmed) {
      pushHistory(trimmed)
      setHistory(getHistory())
    }
    setFocused(false)
    inputRef.current?.blur()
  }

  function clear() {
    setDraft("")
    onChange("")
    inputRef.current?.focus()
  }

  const showDropdown = focused && !draft
  const suggestions = history.length > 0 ? history : TRENDING
  const isTrending = history.length === 0

  return (
    <div className="relative w-full">
      {/* Campo principal */}
      <div
        className={cn(
          "relative flex items-center rounded-[4px] border bg-muted transition-colors duration-150",
          focused ? "border-primary" : "border-border hover:border-primary/50",
        )}
      >
        <Search
          className={cn(
            "ml-3 size-4 shrink-0 transition-colors",
            focused ? "text-primary" : "text-muted-foreground",
          )}
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="search"
          value={draft}
          autoComplete="off"
          spellCheck={false}
          placeholder="Pesquise qualquer empresa, pessoa ou assunto — ex: Macromaq equipamentos"
          className="h-13 flex-1 bg-transparent px-3 py-3.5 text-base text-foreground placeholder:text-muted-foreground/60 outline-none [&::-webkit-search-cancel-button]:hidden"
          aria-label="Pesquisar notícias"
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={(e) => {
            // fecha dropdown só se o clique foi fora do dropdown
            if (!dropdownRef.current?.contains(e.relatedTarget as Node)) {
              setFocused(false)
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229) {
              submit(draft)
            }
            if (e.key === "Escape") {
              setFocused(false)
              inputRef.current?.blur()
            }
          }}
        />

        {/* Indicador de loading / contador de resultados */}
        <div className="mr-2 flex items-center gap-2 shrink-0">
          {isLoading ? (
            <span className="flex h-6 items-center px-2">
              <span className="flex gap-0.5">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="block h-1.5 w-1.5 rounded-full bg-primary"
                    style={{
                      animation: `bounce 1s ease-in-out ${i * 0.15}s infinite`,
                    }}
                  />
                ))}
              </span>
            </span>
          ) : total !== undefined && draft ? (
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary tabular-nums">
              {total.toLocaleString("pt-BR")} resultado{total !== 1 ? "s" : ""}
            </span>
          ) : null}

          {draft && (
            <button
              type="button"
              onClick={clear}
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              aria-label="Limpar pesquisa"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Botão de busca */}
        <button
          type="button"
          onClick={() => submit(draft)}
          className="mr-1.5 flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 active:scale-95 shrink-0"
          aria-label="Pesquisar"
        >
          Buscar
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>

      {/* Dropdown de sugestoes */}
      {showDropdown && (
        <div
          ref={dropdownRef}
          className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-[4px] border border-border bg-card"
          role="listbox"
          aria-label={isTrending ? "Pesquisas em destaque" : "Pesquisas recentes"}
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-2">
            <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {isTrending ? (
                <>
                  <TrendingUp className="size-3.5" aria-hidden="true" />
                  Em destaque
                </>
              ) : (
                <>
                  <Clock className="size-3.5" aria-hidden="true" />
                  Pesquisas recentes
                </>
              )}
            </span>
            {!isTrending && (
              <button
                type="button"
                tabIndex={0}
                onClick={() => {
                  clearHistory()
                  setHistory([])
                }}
                className="text-xs text-muted-foreground hover:text-destructive transition-colors"
              >
                Limpar histórico
              </button>
            )}
          </div>

          <ul className="py-1.5" role="group">
            {suggestions.map((s) => (
              <li key={s} role="option" aria-selected={false}>
                <button
                  type="button"
                  tabIndex={0}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-muted transition-colors"
                  onMouseDown={(e) => e.preventDefault()} // evita blur antes do click
                  onClick={() => submit(s)}
                >
                  {isTrending ? (
                    <TrendingUp className="size-3.5 text-primary shrink-0" aria-hidden="true" />
                  ) : (
                    <Clock className="size-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
                  )}
                  <span className="flex-1 text-left">{s}</span>
                  <ArrowRight className="size-3.5 text-muted-foreground/40 shrink-0" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>

          <div className="border-t border-border px-4 py-2.5">
            <p className="text-xs text-muted-foreground text-pretty">
              Pesquisa em tempo real em 120+ fontes — portais, TV, rádio, YouTube e redes sociais de SC.
            </p>
          </div>
        </div>
      )}

      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
      `}</style>
    </div>
  )
}
