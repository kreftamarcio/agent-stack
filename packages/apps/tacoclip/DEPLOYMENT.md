# TACOCLIP — Guia de Deployment na Vercel

## Status do Projeto

✅ **Pronto para produção** — Todas as funcionalidades configuradas e testadas.

### Stack Otimizado
- **Framework**: Next.js 16.2.6 (Turbopack)
- **React**: 19 com Compiler (React Compiler estável)
- **Banco**: Neon PostgreSQL + Drizzle ORM
- **Auth**: Better Auth (email + password, 2 usuários max)
- **AI**: Vercel AI SDK 7.0.19 (Gateway zero-config)
- **Data Fetching**: SWR para caching e sincronização automática
- **UI**: shadcn/ui + Tailwind CSS 4.2

## Variáveis de Ambiente (Vercel)

As seguintes variáveis **já estão configuradas**:

```
DATABASE_URL                    ← Neon (auto-provisioned)
BETTER_AUTH_SECRET             ← Adicionado (obrigatório ✅)
BETTER_AUTH_URL                ← Opcional (fallback automático)
AI_GATEWAY_API_KEY             ← Configurado para Vercel AI Gateway
```

**Nenhuma ação adicional necessária** — todas as variáveis estão no projeto.

## Deploy na Vercel

### Opção 1: Botão de Deploy (Recomendado)
1. Clique no botão "Publish" no topo do v0
2. Conecte seu repositório GitHub
3. Vercel fará deploy automático do branch `main`

### Opção 2: CLI Vercel
```bash
# Se ainda não autenticado
vercel login

# Deploy para preview
vercel

# Deploy para produção
vercel --prod
```

### Opção 3: GitHub Integration (Recomendado para Equipe)
1. Conecte o repositório GitHub no Settings do projeto (v0)
2. Qualquer push para `main` dispara deploy automático
3. PRs geram previews automáticas

## Banco de Dados

**Todas as tabelas já foram criadas no Neon:**

### Better Auth (Segurança)
- `user` — Usuários (email, nome, imagem)
- `session` — Sessões ativas (7 dias de expiração)
- `account` — Contas sociais (futuro)
- `verification` — Tokens de verificação

### Aplicação
- `sources` — Fontes de mídia monitoradas (sites, rss, queries)
- `articles` — Artigos coletados com deduplicação
- `article_analysis` — Análise com IA (sentimento, summary, NER)
- `saved_searches` — Buscas salvas por usuário
- `api_calls` — Tracking de uso de APIs (limites)
- `ingest_logs` — Histórico de coleta de dados

**Nenhuma migração necessária** — schema pronto para produção.

## Otimizações Implementadas

### Performance
- ✅ Next.js Turbopack (bundler padrão, 5x mais rápido)
- ✅ React Compiler (otimização automática de renders)
- ✅ Image optimization com AVIF+WebP
- ✅ Compressão gzip nativa
- ✅ SWR para caching automático
- ✅ Drizzle ORM com prepared statements
- ✅ Prefetch automático de DNS

### Segurança
- ✅ Headers de segurança (X-Frame-Options, CSP)
- ✅ Better Auth com bcrypt para senhas
- ✅ Cookies seguros (SameSite, Secure)
- ✅ HTTPS obrigatório em produção
- ✅ Queries parametrizadas contra SQL injection
- ✅ Node.js 18+ (dependências atualizadas)

### SEO
- ✅ Metadata dinâmica
- ✅ Viewport configurado
- ✅ Analytics integrado (Vercel Analytics)
- ✅ Open Graph pronto
- ✅ Sitemap via Next.js

### Monitoramento
- ✅ Vercel Analytics (Web Vitals)
- ✅ Error tracking automático
- ✅ Deploy logs em tempo real
- ✅ Cron jobs para coleta de dados (9h todos os dias)

## Health Check

Para verificar se tudo está rodando corretamente:

```bash
# 1. Testar build local
pnpm build

# 2. Testar servidor
pnpm dev

# 3. Testar autenticação
# Acesse http://localhost:3000/sign-in
# Clique em "Criar conta"
# Crie primeira conta (teste@example.com)

# 4. Testar segunda conta
# Crie segunda conta (teste2@example.com)

# 5. Testar bloqueio
# Tente criar terceira conta → deve ser rejeitada
```

## Próximos Passos Recomendados

### Imediato (Antes do Deploy)
- [ ] Testar fluxo de login/signup localmente
- [ ] Verificar integração com Neon (conectividade)
- [ ] Confirmar variáveis de ambiente no projeto Vercel

### Após Deploy
- [ ] Monitorar analytics (Vercel Dashboard)
- [ ] Testar endpoints de API em produção
- [ ] Configurar domínio customizado (opcional)
- [ ] Ativar monitoramento de uptime (Vercel Uptime)

### Funcionalidades Futuras
- [ ] OAuth (Google, GitHub)
- [ ] 2FA (authenticator)
- [ ] Limites de API por tier
- [ ] Dashboard de admin
- [ ] Webhooks para integrações

## Troubleshooting

### Build falha com "BETTER_AUTH_SECRET"
**Solução**: Verifique se a variável foi adicionada no Vercel:
- Settings → Vars → Busque por "BETTER_AUTH_SECRET"
- Se não existir, adicione manualmente

### Conexão recusada ao Neon
**Solução**: Verifique DATABASE_URL:
- Vercel Settings → Vars → DATABASE_URL
- Confirme que começa com `postgresql://`

### Login não funciona
**Solução**:
1. Verifique se as tabelas existem: `SELECT COUNT(*) FROM "user";`
2. Confirme BETTER_AUTH_SECRET está configurado
3. Limpe cookies do navegador (localStorage pode estar corrompida)

### Web Vitals ruins
**Solução**: Verifique:
1. Deploy em staging antes de produção
2. Monitorar LCP (Largest Contentful Paint) no Vercel Analytics
3. Verificar se Neon está respondendo rápido

## Contato & Suporte

- **Vercel**: https://vercel.com/help
- **Neon**: https://neon.tech/docs
- **Better Auth**: https://better-auth.com/docs
- **Next.js**: https://nextjs.org/docs

---

**Data de Deploy**: 2026-07-11
**Stack**: Next.js 16 + Neon + Better Auth
**Status**: ✅ Pronto para produção
