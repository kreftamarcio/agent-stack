"use client"

import { useState, useRef, useEffect } from "react"
import { useSuggestions } from "@/lib/hooks/use-smart-search"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { X, Search, TrendingUp } from "lucide-react"

interface SmartSearchBarProps {
  onSearch: (query: string) => void
  isSearching?: boolean
  placeholder?: string
  popularSearches?: string[]
}

export function SmartSearchBar({
  onSearch,
  isSearching = false,
  placeholder = "Pesquisar notícias de Santa Catarina...",
  popularSearches = [
    "Economia SC",
    "Saúde pública",
    "Infraestrutura",
    "Educação",
    "Meio ambiente",
  ],
}: SmartSearchBarProps) {
  const [query, setQuery] = useState("")
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const { suggestions, loading: suggestionsLoading } = useSuggestions(query)
  const searchRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const displaySuggestions =
    query.trim().length >= 2 ? suggestions : popularSearches

  const handleSearch = (searchQuery: string) => {
    if (searchQuery.trim().length >= 2) {
      onSearch(searchQuery)
      setShowSuggestions(false)
      setSelectedIndex(-1)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleSearch(query)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showSuggestions || displaySuggestions.length === 0) return

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault()
        setSelectedIndex((prev) =>
          prev < displaySuggestions.length - 1 ? prev + 1 : 0,
        )
        break
      case "ArrowUp":
        e.preventDefault()
        setSelectedIndex((prev) =>
          prev > 0 ? prev - 1 : displaySuggestions.length - 1,
        )
        break
      case "Enter":
        e.preventDefault()
        if (selectedIndex >= 0) {
          handleSearch(displaySuggestions[selectedIndex])
        } else {
          handleSearch(query)
        }
        break
      case "Escape":
        setShowSuggestions(false)
        setSelectedIndex(-1)
        break
    }
  }

  // Fechar ao clicar fora
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <div className="relative w-full" ref={searchRef}>
      {/* Search input */}
      <form onSubmit={handleSubmit} className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground pointer-events-none" />
        <Input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setShowSuggestions(true)
            setSelectedIndex(-1)
          }}
          onFocus={() => setShowSuggestions(true)}
          onKeyDown={handleKeyDown}
          disabled={isSearching}
          className="pl-9 pr-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("")
              inputRef.current?.focus()
              setShowSuggestions(false)
            }}
            className="absolute right-3 top-3 h-4 w-4 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </form>

      {/* Suggestions dropdown */}
      {showSuggestions && displaySuggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 z-50 mt-2 rounded-[4px] border border-border bg-popover shadow-none animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="max-h-96 overflow-y-auto">
            {query.trim().length < 2 ? (
              // Popular searches
              <div className="p-3 space-y-2">
                <div className="flex items-center gap-2 px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase">
                  <TrendingUp className="h-3 w-3" />
                  Populares
                </div>
                {displaySuggestions.map((suggestion, index) => (
                  <button
                    key={suggestion}
                    onClick={() => handleSearch(suggestion)}
                    className="w-full text-left px-3 py-2 rounded-md hover:bg-accent transition-colors text-sm"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            ) : suggestionsLoading ? (
              // Loading state
              <div className="p-3 space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-8 w-full" />
                ))}
              </div>
            ) : (
              // Suggestions
              <div className="p-2">
                {displaySuggestions.map((suggestion, index) => (
                  <button
                    key={suggestion}
                    onClick={() => handleSearch(suggestion)}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                      index === selectedIndex
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-accent"
                    }`}
                  >
                    <Search className="inline h-3 w-3 mr-2 opacity-50" />
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
