# TACOCLIP — Configuração de APIs e Segurança

> **Diagnóstico local:** `pnpm health` (ou `node scripts/health-apis.cjs`)  
> **Runtime:** `GET /api/health` (sessão logada **ou** `Authorization: Bearer $CRON_SECRET`)

## Status verificado (2026-07-16)

| Serviço | Env | Status real |
|---------|-----|-------------|
| Neon Postgres | `DATABASE_URL` | ✅ OK (~16.7k articles, 861 sources, 1 user) |
| Better Auth | `BETTER_AUTH_SECRET` + `BETTER_AUTH_URL` | ✅ OK |
| CRON | `CRON_SECRET` | ✅ OK |
| Upstash Vector | `UPSTASH_VECTOR_*` | ✅ OK (dim 1536, COSINE, namespace `tacoclip`) |
| RapidAPI (leads/social) | `RAPIDAPI_KEY` + hosts | ✅ core OK · LinkedIn APIs descontinuadas no provedor |

### RapidAPI + Upstash (detalhe)

Diagnóstico: `pnpm health:rapid` → `scripts/probe-rapid-upstash.cjs`

| Host / serviço | Env | Status |
|----------------|-----|--------|
| local-business-data | `RAPIDAPI_LBD_HOST` | ✅ busca SC/BR |
| website-contactcrawler | `RAPIDAPI_HOST` + `RAPIDAPI_ENRICH_PATH` | ✅ enrich e-mail/tel |
| google-news13 | `RAPIDAPI_GNEWS13_HOST` | ✅ notícias |
| google-maps-extractor2 | `RAPIDAPI_MAPS2_HOST` | ✅ details/autocomplete (não tem `/search`) |
| whatsapp-number-validator3 | `RAPIDAPI_WA_*` | ✅ validação de número |
| social-download-all-in-one | `RAPIDAPI_SOCIAL_*` | ✅ autolink |
| instagram-scraper-ai1 | `RAPIDAPI_IG_HOST` | ✅ `/media/comments` |
| linkedin-data-api | `RAPIDAPI_LINKEDIN_*` | ⚠️ provedor desligou o serviço |
| linkedin-api8 | `RAPIDAPI_LI8_*` | ⚠️ provedor desligou o serviço |
| RAPIDAPI_KEY_BACKUP | fallback 401/429 | ✅ |
| Upstash Vector | `UPSTASH_VECTOR_REST_URL/TOKEN` | ✅ upsert/query + seed ICP |

Client compartilhado: `lib/rapidapi/client.ts` (rotação `RAPIDAPI_KEY` → `RAPIDAPI_KEY_BACKUP`).  
Scoring semântico: `lib/leads/vector.ts` + `lib/leads/scoring.ts` (namespace `tacoclip`).
| Groq | `GROQ_API_KEY` (+ `_2`) | ❌ **401** — regenerar em [console.groq.com](https://console.groq.com) |
| YouTube | `YOUTUBE_API_KEY` | ⚠️ opcional — chave anterior era inválida (colada `BETTER_AUTH_SECRET`) |

## APIs Autenticadas e Gratuitas

### 1. **Neon PostgreSQL** ✅ CONFIGURADO
- **Tipo**: Database
- **Chave**: `DATABASE_URL`
- **Status**: Auto-provisioned via integração Neon
- **Limite**: Plano free ~500MB, backups 7 dias
- **Uso**: Todas as tabelas de artigos, fontes, análises + agency (orgs, clients, leads)

### 2. **Better Auth** ✅ CONFIGURADO
- **Tipo**: Authentication (email + password)
- **Chave**: `BETTER_AUTH_SECRET` (obrigatório)
- **Status**: Configurado, limite 2 usuários
- **Uso**: Login/signup, gerenciamento de sessões
- **Segurança**: Bcrypt com salt automático, cookies `HttpOnly + Secure + SameSite=None`

### 3. **Groq** ⚠️ CHAVES INVÁLIDAS (regenerar)
- **Tipo**: IA (LLM)
- **Chaves**: `GROQ_API_KEY` e opcional `GROQ_API_KEY_2` (rotação automática em 401/quota)
- **Models**: 
  - `llama-3.1-8b-instant` — chat interativo
  - `llama-3.3-70b-versatile` — análise em batch
- **Limite**: 500k tokens/dia gratuito
- **Uso**: Análise de sentimento, NER, resumos, chat do assistente
- **Ação**: criar chave nova em https://console.groq.com/keys e colar em `.env.local`

### 4. **YouTube Data API v3** ⚠️ OPCIONAL / NÃO CONFIGURADO
- **Tipo**: Video search & metadata
- **Chave**: `YOUTUBE_API_KEY`
- **Limite**: 10k unidades/dia, search = 100 unidades por query
- **Uso**: Buscar vídeos de canais de TV/rádio de SC
- **Setup**: https://console.cloud.google.com
  1. Criar novo projeto
  2. Ativar "YouTube Data API v3"
  3. Criar credencial "API Key"
  4. Copiar key e adicionar em Vars (não use o `BETTER_AUTH_SECRET`)

### 5. **GDELT 2.0** ✅ GRATUITA (sem autenticação)
- **Tipo**: Global Event Data
- **Acesso**: Público, sem chave
- **Limite**: ~100 req/dia (aplicação respeitosa)
- **Uso**: Cobertura nacional/internacional de Santa Catarina
- **Endpoint**: `https://api.gdeltproject.org/api/v2/doc/doc`

### 6. **Google News RSS** ✅ GRATUITA (sem autenticação)
- **Tipo**: News aggregation
- **Acesso**: Público via RSS, sem chave
- **Limite**: Sem limite HTTP explícito (tolerante)
- **Uso**: Busca por cidade, ALESC, economia, clima de SC
- **Endpoints**: 
  - `https://news.google.com/rss/search?q=...&ceid=BR:pt-BR`

### 7. **Bluesky** ✅ GRATUITA (sem autenticação)
- **Tipo**: Social media / microblogging
- **Acesso**: API pública, sem chave
- **Limite**: 100 posts/query (ajustado para cobertura maximal)
- **Uso**: Trending de notícias em redes sociais de SC
- **Endpoint**: `https://public.api.bsky.app/xrpc/app.bsky.feed.searchPosts`

### 8. **Vercel AI Gateway** ✅ OPCIONAL (fallback)
- **Tipo**: IA unificada (roteamento de modelos)
- **Chave**: `AI_GATEWAY_API_KEY`
- **Status**: Opcional, projeto usa Groq direto
- **Uso**: Se fosse ativar, ofereceria OpenAI/Anthropic/Google

## Segurança e Proteção

### CRON_SECRET ✅ CONFIGURADO
- **Tipo**: Bearer token
- **Geração**: `openssl rand -base64 32`
- **Comprimento**: 40 caracteres (aleatório)
- **Uso**: Protege `POST /api/ingest` contra disparos não autorizados
- **Validação**: 
  ```bash
  curl -H "Authorization: Bearer $CRON_SECRET" https://tacoclip1.vercel.app/api/ingest
  ```
- **Ambientes**: production, preview, development (todos sincronizados)

### BETTER_AUTH_SECRET ✅ CONFIGURADO
- **Tipo**: Session signing key
- **Comprimento**: 32+ caracteres (aleatório)
- **Uso**: Assina tokens de sessão, impossível falsificar sem a chave
- **Armazenamento**: Seguro em Vercel Vars (encrypted at rest)

### Headers de Segurança (Next.js Config)
- **X-Frame-Options**: `SAMEORIGIN` (anti-clickjacking)
- **X-Content-Type-Options**: `nosniff` (anti-MIME sniffing)
- **Referrer-Policy**: `strict-origin-when-cross-origin`
- **X-DNS-Prefetch-Control**: `on` (performance)

### Cookies de Autenticação
- **HttpOnly**: JS não consegue ler
- **Secure**: Só HTTPS
- **SameSite=None** (dev): Necessário para iframe cross-site do preview
- **SameSite=Strict** (prod): Máxima proteção CSRF

## Rate Limiting

### Google News (por cidade)
- **Orçamento diário**: 48 queries
- **Timeout**: 10s
- **Fallback**: RSS público se falhar

### YouTube
- **Orçamento diário**: 90 unidades (≈1-2 queries)
- **Limite API**: 10k unidades/dia (margem grande)
- **Timeout**: 10s

### Bluesky
- **Orçamento diário**: 192 requests
- **Limite API**: Sem limite explícito (API pública)
- **Timeout**: 10s

### GDELT
- **Orçamento diário**: 96 requests
- **Limite API**: ~100 req/dia (respeitoso)
- **Timeout**: 10s

### Groq
- **Limite gratuito**: 500k tokens/dia
- **Consumo estimado**: 2-5k tokens/dia (análise batch)
- **Chat**: 800 tokens por resposta máximo

## Verificação de Status

```bash
# Testar Neon (SQL)
psql $DATABASE_URL -c "SELECT count(*) FROM sources;"

# Testar Better Auth (use a senha do seu gerenciador de credenciais — nunca em texto puro aqui)
curl -X POST https://tacoclip1.vercel.app/api/auth/sign-in/email \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASSWORD\"}"

# Testar Groq
curl https://api.groq.com/status -H "Authorization: Bearer $GROQ_API_KEY"

# Testar YouTube
curl "https://www.googleapis.com/youtube/v3/search?part=snippet&q=test&key=$YOUTUBE_API_KEY"

# Testar GDELT
curl "https://api.gdeltproject.org/api/v2/doc/doc?query=Santa%20Catarina&mode=artlist&format=json"

# Testar Bluesky
curl "https://public.api.bsky.app/xrpc/app.bsky.feed.searchPosts?q=Santa%20Catarina"

# Testar cron (com secret)
curl -X POST https://tacoclip1.vercel.app/api/ingest \
  -H "Authorization: Bearer $CRON_SECRET"
```

## 9. **Google Drive** (Épico B) ⚠️ CREDENCIAIS MANUAIS

- **Env**: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_DRIVE_REDIRECT_URI`, `DRIVE_ENABLED`
- **UI**: `/integracoes` → Conectar Google Drive
- **Docs**: [EPICO-B.md](./EPICO-B.md)
- **Redirect local**: `http://127.0.0.1:3010/api/drive/callback`
- Sem CLIENT_ID/SECRET o botão mostra instruções (CRM não trava)

## Próximos Passos (Opcional)

### Para escalar além do free tier:
1. **Neon Pro** (~$75/mês): 1TB storage, replicação, recursos dedicados
2. **YouTube Premium**: $100/mês → 1M unidades/dia
3. **Groq Pro**: Contato direto para volume enterprise
4. **GDELT Data**: Acesso a dataset histórico completo (~40 anos)

## Resumo de Segurança

✅ **Todas as chaves rotacionáveis** — regeneráveis em qualquer momento  
✅ **Nenhuma chave exposta no código** — todas via `process.env`  
✅ **Criptografia em repouso** — Vercel encripta vars  
✅ **Comunicação HTTPS** — TLS 1.3 forçado em produção  
✅ **Rate limiting** — Proteção contra abuso  
✅ **Autenticação obrigatória** — Limite de 2 usuários implementado  
✅ **Cron protegido** — Bearer token required  

**Status Final**: Produção. Ver PR de 30/07/2026 para o histórico de redação de credenciais deste arquivo.
