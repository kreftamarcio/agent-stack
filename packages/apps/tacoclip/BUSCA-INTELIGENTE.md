# Busca Inteligente com Groq + Neon

## 🚀 Visão Geral

O TACOCLIP agora possui uma **busca altamente eficaz** que combina:

- **Análise Semântica com Groq** — Entende a intenção real da busca
- **Re-ranking Inteligente** — Prioriza resultados mais relevantes
- **Auto-complete** — Sugestões enquanto você digita
- **Análise de Entidades** — Extrai pessoas, organizações, cidades
- **Pesquisa em SC** — Otimizada para notícias de Santa Catarina

---

## 🎯 Como Funciona

### 1. **Entrada do Usuário**
```
Usuário digita: "economia de SC"
```

### 2. **Análise Semântica (Groq)**
```json
{
  "keywords": ["economia", "Santa Catarina"],
  "intent": "news",
  "regions": ["estadual"],
  "topics": ["mercado", "finanças", "negócios"],
  "sentiments": ["positivo", "neutro"],
  "dateRangeHint": "week"
}
```

### 3. **Busca no Neon**
- Busca por título e snippet (rápido)
- Filtra por região, sentimento, categoria
- Retorna top 30 resultados

### 4. **Re-ranking**
```
Score = base_rank
  + 0.3 se sentimento combina
  + 0.2 se categoria combina
  + 0.25 se região combina
  + 0.15 se relevância > 7
```

### 5. **Resultado Final**
Artigos ordenados por relevância + análise de contexto

---

## 📁 Estrutura de Arquivos

```
app/
├── api/search/route.ts              # API principal de busca
└── (app)/busca/page.tsx             # Página de busca

components/search/
├── smart-search-bar.tsx             # Input com auto-complete
└── search-results.tsx               # Exibição de resultados

lib/hooks/
└── use-smart-search.ts              # Hook de busca com SWR
```

---

## 🔧 API: POST /api/search

### Request
```json
{
  "query": "economia SC",
  "limit": 30,
  "page": 0,
  "filters": {
    "region": "estadual",
    "sentiment": "positivo",
    "category": "economia",
    "dateFrom": "2024-01-01",
    "dateTo": "2024-12-31"
  }
}
```

### Response
```json
{
  "items": [
    {
      "id": 123,
      "title": "Economia de SC cresce 5%",
      "url": "...",
      "snippet": "...",
      "publishedAt": "2024-07-11T10:00:00Z",
      "domain": "g1.globo.com",
      "sourceName": "G1 SC",
      "sourceRegion": "estadual",
      "sentiment": "positivo",
      "sentimentScore": 0.85,
      "summary": "Análise completa da IA...",
      "category": "economia",
      "relevance": 8,
      "searchScore": 2.15,
      "people": ["João Silva"],
      "organizations": ["FIESC"],
      "cities": ["Florianópolis"]
    }
  ],
  "total": 427,
  "analysis": {
    "keywords": ["economia", "SC"],
    "intent": "news",
    "regions": ["estadual"],
    "topics": ["mercado", "PIB"]
  },
  "page": 0,
  "limit": 30
}
```

### Sugestões: GET /api/search?q=economia

```json
{
  "suggestions": [
    "Economia de SC cresce",
    "Economia SC 2024",
    "Economia sustentável SC"
  ]
}
```

---

## 🪝 Hook: useSmartSearch

### Uso

```tsx
function MyComponent() {
  const { results, total, analysis, isLoading, hasMore } = useSmartSearch(
    query,
    filters,
    30, // limit
    0   // page
  )

  return (
    <SearchResults
      results={results}
      analysis={analysis}
      total={total}
      isLoading={isLoading}
      hasMore={hasMore}
      onLoadMore={() => setPage(p => p + 1)}
    />
  )
}
```

### Recursos

- **SWR** para caching inteligente
- **Debounce** automático (300ms)
- **Deduplicação** de requisições
- **Cache** com foco throttle (60s)

---

## 🎨 Componentes UI

### SmartSearchBar

```tsx
<SmartSearchBar
  onSearch={(query) => handleSearch(query)}
  isSearching={isLoading}
  placeholder="Digite sua busca..."
  popularSearches={[
    "Economia SC",
    "Saúde pública",
    "Educação"
  ]}
/>
```

**Features:**
- Auto-complete com setas (↑↓) e Enter
- Busca popular por padrão
- Sugestões dinamicamente
- Esc para fechar
- Click fora para fechar

### SearchResults

```tsx
<SearchResults
  results={results}
  analysis={analysis}
  total={total}
  isLoading={isLoading}
  onLoadMore={handleLoadMore}
  hasMore={hasMore}
/>
```

**Features:**
- Análise de contexto exibida
- Cards expandíveis com resumo da IA
- Extração de entidades (pessoas, orgs, cidades)
- Links para ler artigo completo
- Score de relevância visual
- Indicador de sentimento com cores
- Load more button

---

## ⚙️ Configuração

### 1. **Instalar Dependências**
```bash
pnpm add @ai-sdk/groq
```

### 2. **Adicionar GROQ_API_KEY**

Em `/Vars` do Vercel (ou `.env.local`):
```
GROQ_API_KEY=gsk_XXXXXXXXXXXXXXX
```

### 3. **Deploy**

Tudo funcionará automaticamente após deploy na Vercel!

---

## 🎯 Performance

### Tempos de Resposta

| Operação | Tempo | Notas |
|----------|-------|-------|
| Busca base (SQL) | ~50ms | Sem análise |
| Groq (análise) | ~500ms | Com re-ranking |
| Auto-complete | ~200ms | Sugestões rápidas |
| **Total** | **~750ms** | Com análise semântica |

### Otimizações Implementadas

✅ SWR com cache inteligente  
✅ Debounce em autocomplete  
✅ Deduplicação de requests  
✅ Índice em title + snippet  
✅ Limit de 30 resultados  
✅ Paginação eficiente  

---

## 🔍 Exemplos de Busca

### Busca por Notícia
```
Query: "FIESC economia"
→ Intent: news
→ Regions: [estadual]
→ Topics: [economia, negócios]
```

### Busca por Análise
```
Query: "impacto covid saúde mental"
→ Intent: analysis
→ Topics: [saúde, psicologia]
→ Sentiments: [negativo]
```

### Busca por Opinião
```
Query: "colunista educação crítica"
→ Intent: opinion
→ Topics: [educação, política]
```

---

## 🚀 Recursos Futuros

- [ ] Busca vetorial (embedding) para semantics ainda melhor
- [ ] Filtros avançados com UI
- [ ] Salvar buscas personalizadas
- [ ] Alertas de notícias
- [ ] Exportação de resultados
- [ ] Análise de trends
- [ ] Comparação entre períodos
- [ ] Integração com chat IA

---

## 📞 Troubleshooting

### Busca retorna "401 Unauthorized"
→ Verificar autenticação (Better Auth)

### Groq API error
→ Verificar GROQ_API_KEY em variáveis de ambiente
→ Verificar quota na Groq dashboard

### Resultados vazios
→ Aumentar o período de busca
→ Tentar palavras-chave diferentes
→ Verificar se existem artigos no banco

### Sugestões não aparecem
→ Digitar pelo menos 2 caracteres
→ Aguardar resposta da API (200ms)

---

## 🎓 Próximos Passos

1. **Faça login** (2 usuários máximo)
2. Acesse `/busca` ou clique no menu
3. Comece a pesquisar notícias de SC!
4. Veja a análise inteligente em tempo real

Boa busca! 🔍
