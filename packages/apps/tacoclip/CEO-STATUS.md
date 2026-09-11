# Agente CEO — Status operacional TACOCLIP

**Atualizado:** 2026-07-16  
**Produção:** https://tacoclip1.vercel.app

## Prioridade absoluta (agora)

1. **Autorizar Google Drive** com `tacoassessoria@gmail.com`  
   → https://tacoclip1.vercel.app/sign-in  
   → https://tacoclip1.vercel.app/api/drive/auth  
2. Após OAuth, o sistema **extrai automaticamente** (pastas → clientes, arquivos → `drive_files`, textos Docs/Sheets).
3. Em **Integrações**, se precisar: **Sincronizar & extrair tudo** de novo.

## Saúde do stack

| Sistema | Status | Nota |
|---------|--------|------|
| Vercel prod | ✅ | `tacoclip1.vercel.app` |
| Neon | ✅ | ~16.7k articles, org TACO |
| Better Auth | ✅ | login e-mail/senha |
| RapidAPI | ✅ | 11/13 (LinkedIn discontinued no provedor) |
| Upstash Vector | ✅ | namespace `tacoclip` |
| Google OAuth client | ✅ | CLIENT_ID/SECRET na Vercel |
| Google conta conectada | ❌ | **0** rows em `google_accounts` — falta 1 clique humano |
| Drive files index | ⏳ | 0 até OAuth |
| Clientes CRM | ⏳ | 0 até sync Drive |
| Groq | ⚠️ | chaves no env retornam 401 — chat degraded (não bloqueia Drive) |

## Decisão CEO

- **Não bloquear** o SaaS por Groq 401 — clipping + CRM + leads + Drive seguem.
- **Fonte da verdade de arquivos** = Google Drive; DB só IDs + texto indexado.
- Extrair **máximo** em cada sync (até 40 páginas × 100 arquivos, 200 textos/ciclo).
- LinkedIn RapidAPI descontinuado → skip; Maps/Local/WA/News/IG ativos.

## Após conectar Drive (automático)

- Cria/atualiza árvore `TACOCLIP / Clientes`
- Indexa metadados em `drive_files`
- Cria clientes a partir de pastas em `Clientes/`
- Exporta texto de Google Docs/Sheets/TXT
- Activity log + revalidate UI

## Ação humana restante

Única ação que o agente não pode forjar: **consentimento OAuth no navegador** da conta Google da TACO.
