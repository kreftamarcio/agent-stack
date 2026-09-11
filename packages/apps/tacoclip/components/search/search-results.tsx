"use client"

import { SearchResult, SearchAnalysis } from "@/lib/hooks/use-smart-search"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ExternalLink, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { useState } from "react"

interface SearchResultsProps {
  results: SearchResult[]
  analysis?: SearchAnalysis
  total: number
  isLoading?: boolean
  onLoadMore?: () => void
  hasMore?: boolean
}

export function SearchResults({
  results,
  analysis,
  total,
  isLoading = false,
  onLoadMore,
  hasMore = false,
}: SearchResultsProps) {
  const [expandedId, setExpandedId] = useState<number | string | null>(null)

  if (isLoading && results.length === 0) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="pt-6">
              <div className="h-4 bg-muted rounded w-3/4 mb-3" />
              <div className="h-3 bg-muted rounded w-full mb-2" />
              <div className="h-3 bg-muted rounded w-5/6" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (results.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="pt-12 pb-12 text-center">
          <p className="text-muted-foreground mb-2">Nenhum resultado encontrado.</p>
          <p className="text-sm text-muted-foreground">
            Tente ajustar seus filtros ou fazer uma nova busca.
          </p>
        </CardContent>
      </Card>
    )
  }

  const getSentimentColor = (sentiment: string | null) => {
    switch (sentiment) {
      case "positivo":
        return "bg-[rgba(255,153,0,0.14)] text-primary border-primary/40"
      case "negativo":
        return "bg-muted text-foreground border-border"
      default:
        return "bg-muted text-muted-foreground border-border"
    }
  }

  const getSentimentLabel = (sentiment: string | null) => {
    switch (sentiment) {
      case "positivo":
        return "Positivo"
      case "negativo":
        return "Negativo"
      default:
        return "Neutro"
    }
  }

  const getQualityColor = (label?: "alta" | "média" | "baixa") => {
    switch (label) {
      case "alta":
        return "bg-[rgba(255,153,0,0.14)] text-primary border-primary/40"
      case "baixa":
        return "bg-muted text-muted-foreground border-border"
      default:
        return "bg-card text-foreground border-border"
    }
  }

  const getSourceTierLabel = (tier?: string) => {
    switch (tier) {
      case "referência":
        return "fonte referência"
      case "regional":
        return "fonte regional"
      case "social":
        return "social/checagem"
      case "agregador":
        return "agregador"
      default:
        return "fonte não classificada"
    }
  }

  return (
    <div className="space-y-6">
      {/* Analysis insights */}
      {analysis && analysis.keywords.length > 0 && (
        <Card className="rounded-[4px] border-border bg-card shadow-none">
          <CardHeader className="border-b border-border pb-3">
            <CardTitle className="text-[13px] font-medium">Análise da busca</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2">
                Tópicos encontrados
              </p>
              <div className="flex flex-wrap gap-1.5">
                {analysis.keywords.map((kw) => (
                  <Badge key={kw} variant="secondary" className="text-xs">
                    {kw}
                  </Badge>
                ))}
              </div>
            </div>
            {analysis.regions.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-2">
                  Regiões
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.regions.map((region) => (
                    <Badge key={region} variant="outline" className="text-xs">
                      {region}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Results count */}
      <div className="text-sm text-muted-foreground">
        Encontrados <strong>{total}</strong> resultado{total !== 1 ? "s" : ""}
      </div>

      {/* Results list */}
      <div className="space-y-3">
        {results.map((result) => (
          <Card
            key={result.id}
            className="hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => setExpandedId(expandedId === result.id ? null : result.id)}
          >
            <CardContent className="pt-6">
              {/* Header */}
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground hover:text-primary transition-colors line-clamp-2 mb-1.5">
                    <a
                      href={result.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {result.title}
                      <ExternalLink className="h-3.5 w-3.5 flex-shrink-0" />
                    </a>
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {[result.sourceName ?? result.domain, result.sourceRegion]
                      .filter(Boolean)
                      .join(" · ")}
                    {result.publishedAt && (
                      <>
                        {" "}
                        · {new Date(result.publishedAt).toLocaleDateString("pt-BR")}
                      </>
                    )}
                  </p>
                </div>

                {/* Relevance score */}
                {result.relevance !== null && (
                  <div className="flex-shrink-0 text-right">
                    <div className="text-2xl font-bold text-primary">
                      {result.relevance}
                    </div>
                    <p className="text-xs text-muted-foreground">relevância</p>
                  </div>
                )}
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-2 mb-3">
                {result.qualityLabel && (
                  <Badge
                    variant="outline"
                    className={cn(
                      "border text-xs font-medium",
                      getQualityColor(result.qualityLabel),
                    )}
                    title={result.qualityReasons?.join(" · ")}
                  >
                    Qualidade {result.qualityLabel}
                    {typeof result.editorialQuality === "number"
                      ? ` · ${result.editorialQuality}`
                      : ""}
                  </Badge>
                )}
                {result.sourceTier && (
                  <Badge variant="outline" className="text-xs">
                    {getSourceTierLabel(result.sourceTier)}
                  </Badge>
                )}
                {result.sentiment && (
                  <Badge
                    variant="outline"
                    className={cn(
                      "border text-xs font-medium",
                      getSentimentColor(result.sentiment),
                    )}
                  >
                    {getSentimentLabel(result.sentiment)}
                  </Badge>
                )}
                {result.category && (
                  <Badge variant="secondary" className="text-xs">
                    {result.category}
                  </Badge>
                )}
              </div>

              {/* Snippet */}
              {result.snippet && (
                <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                  {result.snippet}
                </p>
              )}

              {/* Expanded content */}
              {expandedId === result.id && result.summary && (
                <div className="mt-4 pt-4 border-t space-y-3 animate-in fade-in">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase">
                      Resumo da IA
                    </p>
                    <p className="text-sm text-foreground leading-relaxed">
                      {result.summary}
                    </p>
                  </div>

                  {(result.qualityReasons?.length || 0) > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1">
                        Critérios editoriais
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {result.qualityReasons?.map((reason) => (
                          <Badge
                            key={reason}
                            variant="outline"
                            className="text-xs"
                          >
                            {reason}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Entities */}
                  {(result.people?.length || 0) > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1">
                        Pessoas mencionadas
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {result.people?.map((person) => (
                          <Badge
                            key={person}
                            variant="outline"
                            className="text-xs"
                          >
                            {person}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="pt-2 flex gap-2 text-xs text-muted-foreground">
                    <a
                      href={result.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Ler artigo completo →
                    </a>
                  </div>
                </div>
              )}

              {/* Expandable indicator */}
              {result.summary && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full mt-2 text-xs"
                  onClick={(e) => {
                    e.stopPropagation()
                    setExpandedId(expandedId === result.id ? null : result.id)
                  }}
                >
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 transition-transform mr-1",
                      expandedId === result.id && "rotate-180",
                    )}
                  />
                  {expandedId === result.id ? "Menos detalhes" : "Mais detalhes"}
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Load more */}
      {hasMore && onLoadMore && (
        <Button
          onClick={onLoadMore}
          disabled={isLoading}
          variant="outline"
          className="w-full"
        >
          {isLoading ? "Carregando..." : "Carregar mais resultados"}
        </Button>
      )}
    </div>
  )
}
