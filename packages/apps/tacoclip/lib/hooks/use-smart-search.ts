"use client"

import { useState, useCallback, useEffect } from "react"
import useSWR from "swr"

export interface SearchResult {
  id: number | string
  title: string
  url: string
  snippet: string | null
  publishedAt: string | null
  domain: string
  sourceName: string
  sourceRegion: string
  sentiment: string | null
  sentimentScore: number | null
  summary: string | null
  category: string | null
  relevance: number | null
  searchScore: number
  editorialQuality?: number
  qualityLabel?: "alta" | "média" | "baixa"
  qualityReasons?: string[]
  sourceTier?: "referência" | "regional" | "social" | "agregador" | "desconhecida"
  people?: string[]
  organizations?: string[]
  cities?: string[]
  crossCitations?: string[]
}

export interface SearchAnalysis {
  keywords: string[]
  intent: "news" | "analysis" | "opinion" | "data" | "investigation"
  regions: string[]
  topics: string[]
}

export interface SearchResponse {
  items: SearchResult[]
  total: number
  analysis: SearchAnalysis
  page: number
  limit: number
}

export interface SearchFilters {
  region?: string
  sentiment?: "positivo" | "neutro" | "negativo"
  category?: string
  dateFrom?: string
  dateTo?: string
}

const fetcher = async (url: string) => {
  const res = await fetch(url)
  if (!res.ok) throw new Error("Search failed")
  return res.json()
}

export function useSmartSearch(
  query: string,
  filters: SearchFilters = {},
  limit = 30,
  page = 0,
) {
  const [enabled, setEnabled] = useState(false)

  const searchUrl = enabled && query.trim().length >= 2
    ? `/api/search?${new URLSearchParams({
        q: query,
        limit: String(limit),
        page: String(page),
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, v]) => v !== undefined) as [string, string][],
        ),
      }).toString()}`
    : null

  const { data, error, isLoading } = useSWR<SearchResponse>(searchUrl, fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 1000,
    focusThrottleInterval: 60000,
  })

  useEffect(() => {
    // Delay busca para evitar muitas requisições enquanto digita
    const timer = setTimeout(() => {
      if (query.trim().length >= 2) {
        setEnabled(true)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [query])

  return {
    results: data?.items ?? [],
    total: data?.total ?? 0,
    analysis: data?.analysis,
    isLoading,
    error,
    hasMore: ((data?.page ?? 0) + 1) * limit < (data?.total ?? 0),
  }
}

export function useSuggestions(query: string) {
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([])
      return
    }

    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
        if (res.ok) {
          const data = await res.json()
          setSuggestions(data.suggestions ?? [])
        }
      } catch (error) {
        console.error("Failed to fetch suggestions:", error)
      } finally {
        setLoading(false)
      }
    }, 200)

    return () => clearTimeout(timer)
  }, [query])

  return { suggestions, loading }
}
