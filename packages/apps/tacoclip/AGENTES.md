# Sistema Multi-Agente v2.0 — Tacoclip

Time de agentes de alto nível para **evoluir** o Tacoclip (produto já em produção).  
**Não reconstruir do zero.** Ampliar, profissionalizar e diferenciar no mercado.

---

## Time de Agentes

| # | Agente | Especialidade | Papel |
|---|--------|---------------|-------|
| 1 | **Especialista em Prompts** | Prompts de alto nível | Refina todos os prompts; critérios de aceite; prompt mestre |
| 2 | **Especialista em Desenvolvimento e Arquitetura de Software** | Arquitetura e qualidade | Stack, multi-tenant, reviews, decisões técnicas |
| 3 | **Designer Gráfico** | UI/UX produto | Identidade TACO, micro-interações, UX > HubSpot |
| 4 | **Dev Senior WhatsApp Antiban** | WA Business + filas | Disparos, volume, opt-in, baixa taxa de ban |
| 5 | **Dev Senior Mailing + Gmail Antiban** | Resend + reputação | Entregabilidade, templates, logs, antiban e-mail |
| 6 | **Especialista Google Drive** | Estrutura e governança | Pastas, permissões, Drive = fonte da verdade de arquivos |
| 7 | **Agente CEO** | Negócio da agência | Prioridades e valor real no dia a dia |
| 8 | **Agente Executor Fullstack** | Implementação | Código funcional e limpo |
| 9 | **Agente de Debug & Loop** | Qualidade | **Máx. 6 tentativas**; depois simplifica e avança |
| 10 | **Agente de Refatoração** | Manutenibilidade | Limpa e melhora após o debug |

---

## Fluxo de Desenvolvimento (obrigatório)

1. **CEO** → prioridade de negócio  
2. **Prompt** → objetivo + aceite mensurável  
3. **Software** → arquitetura aprovada  
4. **Designer** → UX e estados (vazio / loading / erro / sucesso)  
5. **Domínio** (Drive / WA / Mail) → quando a feature toca a área  
6. **Executor** → implementa  
7. **Debug** → até 6 tentativas  
8. **Refatoração** → polish final  

---

## Debug Agent Flow v1.0 (máx. 6 tentativas)

| Tentativa | Ação | Foco |
|-----------|------|------|
| 1 | Análise inicial | Causa raiz precisa |
| 2 | Correção óbvia | Fix direto |
| 3 | Abordagem alternativa | Outra lib/estratégia |
| 4 | Refatoração parcial | Quebrar o problema |
| 5 | Solução minimalista | Menor versão que funciona |
| 6 | Conservadora | Mínimo viável |
| **>6** | **Simplificar + documentar + avançar** | Progresso > perfeição |

**Regras:** cada tentativa deve ser **diferente**; tentativas 1–3 priorizam qualidade; 4–6 priorizam destravar; automação **nunca** trava o fluxo do usuário.

---

## Princípios

- Qualidade acima de velocidade  
- Simplicidade sem ser amador  
- Automação nunca trava o fluxo principal  
- **Google Drive** = fonte da verdade para arquivos (DB só `driveFolderId` + metadados)  
- Código sustentável para time pequeno  
- Multi-tenancy progressivo e **não destrutivo**  
- Evoluir o que já roda (Better Auth, Feed, IA, Ingest)  

---

## Stack real (hoje) vs alvo

| Camada | Hoje (tacoclip1) | Alvo evolutivo |
|--------|------------------|----------------|
| Framework | Next.js 16 App Router | manter / OpenNext se Cloudflare |
| Auth | **Better Auth** | + Google OAuth para Drive |
| DB | Neon + Drizzle + `pg` | idem |
| UI | Tailwind + shadcn/base-ui | polish 2026 |
| IA/Clipping | Groq + ingest | intacto |
| Filas | — | Upstash QStash (automações) |
| Cache | — | Upstash Redis (Drive listagens) |
| Email | — | Resend + React Email |
| WhatsApp | — | Business API + filas antiban |

> **Não migrar Better Auth → Auth.js só por plano genérico.** Custo alto, valor zero no curto prazo.

---

## Estado do produto (Épico A+)

- [x] Clipping / Feed / Busca / Inteligência / Fontes  
- [x] Multi-tenant: orgs + memberships + RBAC  
- [x] Clientes + Projetos + Stages + Activity log  
- [x] Pipeline (Kanban)  
- [x] **+43% Agentes de inteligência** (`/agentes`, orchestrator, `agent_runs`) — ver [IMPROVEMENTS-43.md](./IMPROVEMENTS-43.md)  
- [x] **Épico B** Google Drive OAuth + pastas — ver [EPICO-B.md](./EPICO-B.md) (falta só colar CLIENT_ID/SECRET)  
- [ ] Emails em escala  
- [ ] WhatsApp outbound  
- [ ] Automações QStash  

---

## Prompt mestre (CLI)

Ver [`PROMPT-MESTRE.md`](./PROMPT-MESTRE.md).

---

## Mapa domínio × agentes

| Domínio | Agentes |
|---------|---------|
| Clipping / IA | Software, Executor, Debug |
| Clientes / Pipeline | CEO, Design, Executor, Debug |
| Google Drive | + Especialista Drive |
| Emails | + Mailing Antiban |
| WhatsApp | + WhatsApp Antiban |

*Atualizar este arquivo quando o CEO mudar prioridades.*
