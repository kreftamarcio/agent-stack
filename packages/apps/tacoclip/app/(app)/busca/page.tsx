"use client"

import { useState } from "react"
import { SmartSearchBar } from "@/components/search/smart-search-bar"
import { SearchResults } from "@/components/search/search-results"
import { useSmartSearch, type SearchFilters } from "@/lib/hooks/use-smart-search"
import { Card, CardContent } from "@/components/ui/card"

export default function SearchPage() {
  const [query, setQuery] = useState("")
  const [page, setPage] = useState(0)
  const [filters, setFilters] = useState<SearchFilters>({})
  const { results, total, analysis, isLoading, hasMore } = useSmartSearch(
    query,
    filters,
    30,
    page,
  )

  const handleSearch = (searchQuery: string) => {
    setQuery(searchQuery)
    setPage(0)
  }

  const handleLoadMore = () => {
    setPage((prev) => prev + 1)
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="mc-panel-meta mb-1">Intel</p>
        <h1 className="text-[22px] font-medium tracking-tight text-foreground text-balance">
          Busca Inteligente
        </h1>
        <p className="mt-0.5 text-[12px] text-muted-foreground">
          Pesquise notícias dos clientes da TACO com re-ranking por qualidade
          jornalística, fonte, recência e impacto regional
        </p>
      </div>

      <div className="sticky top-12 z-20 -mx-4 border-b border-border bg-background/95 px-4 py-3 backdrop-blur-sm md:-mx-6 md:px-6">
        <SmartSearchBar
          onSearch={handleSearch}
          isSearching={isLoading && results.length === 0}
          placeholder="Ex.: Macromaq, Bugio Casa de Cultura, Feira do Livro CSC..."
          popularSearches={[
            "Macromaq",
            "Bugio Casa de Cultura",
            "Feira do Livro CSC",
            "Noca na Rua Florianópolis",
            "Encontros Brincantes",
            "Filhas de Eva Carnaval",
            "Mandinga Preta",
            "Digitalismo LPG",
          ]}
        />
      </div>

      {!query && results.length === 0 && (
        <Card className="rounded-[4px] border border-dashed border-border bg-card py-14 shadow-none">
          <CardContent className="space-y-2 text-center">
            <p className="font-mono text-[10px] uppercase tracking-wider text-primary">
              Carteira TACO
            </p>
            <h2 className="text-[15px] font-medium text-foreground">
              Busque por cliente ou tema
            </h2>
            <p className="mx-auto max-w-md text-[12px] text-muted-foreground">
              Digite o nome de um cliente da carteira para encontrar notícias
              recentes — a busca consulta o banco local + Google News + GDELT +
              Bluesky em tempo real
            </p>
          </CardContent>
        </Card>
      )}

      {query && (
        <SearchResults
          results={results}
          analysis={analysis}
          total={total}
          isLoading={isLoading}
          onLoadMore={handleLoadMore}
          hasMore={hasMore}
        />
      )}
    </div>
  )
}
