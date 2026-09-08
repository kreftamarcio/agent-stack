# Missão CEO — Drive TACOCLIP (executada)

**Persona:** Agente CEO · Pós-doutorado em Jornalismo · Pós-doutorado em Publicidade, Propaganda e Marketing  
**Data execução:** 2026-07-17  
**Org:** TACO Agência (`f96b62b8-93f2-456c-a28d-1e308f58a923`)  
**Conta Drive:** `tacoassessoria@gmail.com`  
**Script:** `scripts/ceo-drive-mission.cjs` (token renovado · listagem completa · 40 textos prioritários)

---

## 1. Diagnóstico executivo

### 1.1 Leitura em números (fonte da verdade)

| Métrica | Valor | Leitura CEO |
|---------|------:|-------------|
| Arquivos no Drive (API) | **9.272** | Volume de **agência de comunicação cultural/mídia** em escala real |
| Pastas | ~1.105 | Hierarquia densa, mas **ainda não 100% CRM-linked** |
| Documentos | ~1.142 | Releases, ementas, relatórios, planos de PR |
| PDFs | ~628 | Clipagem assinada, NFs, relatórios finais |
| Imagens | ~4.233 | Banco visual de eventos (ex.: Fanfarraia) — ativo de **propaganda e cobertura** |
| Vídeos | ~2.328 | Matéria-prima de **reels, TV, aftermovie e prova de entrega** |
| Planilhas | ~75 | Financeiro, controle de recebimentos, cronogramas |
| Clientes no CRM | **4** | **Gap crítico:** Drive >> CRM (milhares de arquivos × 4 fichas) |
| Projetos no CRM | **0** | Operação de projeto **ainda não formalizada no TACOCLIP** |
| Textos amostrados nesta missão | 40 | Prioridade: brief, clip, pauta, campanha, cliente |

### 1.2 O que o Drive revela sobre o negócio (Jornalismo + PP/Marketing)

A amostra e a nomenclatura apontam para uma **assessoria de imprensa e comunicação cultural**, com forte eixo em:

| Sinal no Drive | Interpretação |
|----------------|---------------|
| `CLIPAGEM CLIENTES 2026`, relatórios de clipagem (Encontros Brincantes) | **Core product:** clipping + relatório periódico |
| `0707_Plano de Divulgação e PR Mandinga Preta` | PR de **projeto/artista** com plano de divulgação datado |
| Releases/pautas (Funarte, Fanfarra, bolsas, Rede Conecta Saberes) | **Jornalismo de pauta** + direitos humanos / cultura |
| `Briefins` + cronogramas de divulgação | Funil criativo de **campanha/PR** |
| `TACO_Planilha_Financeira_*`, NFs Bugio, controle de recebimentos | Operação financeira da agência **coexistindo** com conteúdo de cliente |
| Banco de fotos/vídeos de eventos | **Prova social + asset de mídia paga/orgânica** |
| `Prospecção de cliente`, `Ideias`, `BANCO DE PROJETOS E SONHOS` | Funil comercial + pipeline de projetos ainda **pouco estruturado no CRM** |
| `portfólio lu toledo`, pasta `LU TOLEDO` | Marca pessoal / editoria paralela — risco de **mistura de caixas** |

**Tese CEO:** a TACO já produz volume e qualidade de assessoria; o gargalo não é “falta de conteúdo”, é **governança de arquivo → cliente → projeto → KPI**. O TACOCLIP existe para fechar esse gap.

### 1.3 Gaps críticos (P0)

1. **CRM sub-representado** (4 clientes / 0 projetos vs 9k arquivos).  
2. **Taxonomia mista** (financeiro TACO + clientes + clipping + prospecção no mesmo Drive).  
3. **Clipagem 2026** existe como pasta/relatório, mas **não vira tarefas/pipeline automáticas**.  
4. **Briefings** presentes, sem checklist padronizado de gaps (público, insight, KPI, tom, veículo).  
5. **Projetos de campanha/PR** sem pastas-gate (Brief → Aprovação → Veiculação → Pós).  
6. **Indexação textual parcial** (DB tinha ~3k antes; missão listou 9,2k — sync completo + extract em lote ainda necessário).  
7. **Segurança:** STRICT e allowlist já definidos; manter **apenas** `tacoassessoria@gmail.com` no OAuth.

---

## 2. Backlog completo de tarefas

### Legenda de prioridade
- **P0** — bloqueia receita, reputação ou risco de dados  
- **P1** — multiplica eficiência em 30 dias  
- **P2** — excelência e escala  

| ID | Área | Prio | Tarefa | Critério de pronto (DoD) | Owner sugerido |
|----|------|------|--------|--------------------------|----------------|
| **T01** | Governança Drive | P0 | Congelar árvore canônica: `TACOCLIP / _AGENCIA / Clientes / {Cliente} / Projetos / {Projeto} / {Briefing\|Clipping\|Entregas\|Midia\|Contratos\|Financeiro-Cliente}` | Doc de taxonomia aprovado + pastas-modelo criadas | CEO + Admin |
| **T02** | Segurança | P0 | Manter STRICT: allowlist só TACO Gmail; admin-only sync; tokens cifrados; auditoria de sharing externo | Painel Integrações STRICT OK + zero conta alienígena | Admin |
| **T03** | CRM | P0 | Cadastrar/ligar **todos** os clientes com pasta no Drive a `agency_clients.driveFolderId` | Cada pasta Clientes/* = 1 cliente CRM | CEO / Operação |
| **T04** | CRM | P0 | Criar **projetos** no TACOCLIP a partir de campanhas ativas (Mandinga Preta, Fanfarraia, Encontros Brincantes, Rede Conecta Saberes, etc.) | ≥1 projeto/status por campanha viva | Operação |
| **T05** | Jornalismo / Clipping | P0 | Pipeline clipagem 2026: capturar → classificar (positivo/neutro/negativo + veículo) → relatório mensal por cliente | Relatório padrão PDF/MD + pasta Clipping/2026-MM | Jornalismo |
| **T06** | Jornalismo | P0 | Indexar no `drive_files` todos releases/planos de PR/relatórios com `extracted_text` | Busca por texto de pauta funciona no app | Agente drive_sync |
| **T07** | Publicidade & Propaganda | P0 | Template de campanha com gates: Brief → Roteiro → Arte → Aprovação → Veiculação → Pós-prova | Template copiado em todo novo projeto | PP / Criativo |
| **T08** | Publicidade | P0 | Checklist de brief (público, insight, promessa, tom, KPI, veículo, prazo, legal) | Form no TACOCLIP ou Doc master | PP |
| **T09** | Marketing / Comercial | P0 | Transformar `Prospecção de cliente` + listas em `agency_leads` com score ICP 2026 | ≥20 leads ranqueados no pipeline | Marketing |
| **T10** | Financeiro vs Cliente | P0 | Separar **caixa da agência** (`_AGENCIA/Financeiro`) de **pastas de cliente** (sem NFs da TACO misturadas a clipping) | Zero NF agência dentro de pasta de cliente | Admin financeiro |
| **T11** | Jornalismo | P1 | Mídia kit / mapa de veículos por cliente (regional SC + cultural BR) | Planilha Mídia atualizada por cliente | Jornalismo |
| **T12** | Jornalismo | P1 | Tipagem de peças: release \| nota \| clipping \| entrevista \| op-ed \| convite | Campo `meta.tipo` em drive_files | Jornalismo + Dev |
| **T13** | Marketing | P1 | Calendário editorial unificado (PR + orgânico + eventos) 90 dias | Sheet + projetos com datas | Marketing |
| **T14** | PP / Entrega | P1 | Pasta **Pós-campanha** obrigatória: prints, links, métricas, learnings | Todo projeto encerrado tem Pós/ | PP |
| **T15** | Operação | P1 | SLA: sync Drive CEO **todo dia 08:00** + alerta se API 403/401 | agent_runs ok 7/7 dias | Dev / CEO |
| **T16** | Marca | P1 | Separar acervo **Lu Toledo** (pessoal/editorial) de operação TACO clientes | Pastas e permissões distintas | CEO |
| **T17** | Qualidade editorial | P1 | Guia de estilo TACO (tom, atribuição, embargo, correção, diversidade) | Doc master na raiz TACOCLIP | Jornalismo |
| **T18** | Produto TACOCLIP | P1 | Dashboard **Comando**: AI Brief com top 5 tarefas do Drive (confiança + razão) | UI Mission Control no /dashboard | Produto |
| **T19** | Comercial | P1 | Indexar contratos/propostas + alertas de renovação 30/15/7 dias | Meta `renewalAt` + notificação | Comercial |
| **T20** | Visual / Mídia | P1 | Política de assets: nomenclatura fotos/vídeos (`YYYYMMDD_Cliente_Evento_####`) | 100% novos arquivos no padrão | Mídia |
| **T21** | Inteligência | P2 | Embeddings (Upstash) de `extracted_text` para busca semântica de pauta | Query “quem falou de X” retorna arquivos | Dev IA |
| **T22** | Social | P2 | Autolink Drive ↔ posts (Instagram/social) por evento | social/autolink ligado a projetos | Social |
| **T23** | Analytics | P2 | Score de share of voice e sentimento por cliente/mês | Dashboard clipping | Jornalismo+Dev |
| **T24** | Formação | P2 | Playbook de onboarding de cliente (D0–D30): pastas, briefing, first clip, first report | Checklist no CRM | Operação |

---

## 3. Roadmap 7 / 30 / 90 dias

### 7 dias (estabilizar a fonte da verdade)
1. T02 segurança STRICT confirmada em produção.  
2. T01 taxonomia + pastas-modelo.  
3. T03/T04: mapear **clientes e projetos vivos** (mín. Mandinga Preta, Fanfarra/Fanfarraia, Encontros Brincantes, Rede Conecta Saberes, Bugio se cliente).  
4. T05: padronizar relatório de clipagem 2026 (template único).  
5. T10: isolar financeiro da agência.  
6. Rodar `node scripts/ceo-drive-mission.cjs` ou sync no app com extract alto.

### 30 dias (virar máquina de assessoria)
1. T06 indexação textual em massa dos docs prioritários.  
2. T07–T08 gates de campanha e brief.  
3. T09 prospecção → leads.  
4. T11–T13 mídia + calendário.  
5. T15 SLA de sync diário.  
6. T18 dashboard Comando com AI Brief.

### 90 dias (excelência pós-doutoral)
1. T21 busca semântica.  
2. T22–T23 SOV/sentimento.  
3. T19 renovações comerciais.  
4. Zero projeto sem pasta Pós-campanha e sem relatório de clipagem do mês.  
5. ICP e pipeline de leads alimentando comercial da TACO.

---

## 4. KPIs (jornalismo + PP + negócio)

| KPI | Meta 30 dias | Meta 90 dias |
|-----|--------------|--------------|
| Clientes CRM com pasta Drive ligada | 100% dos ativos | 100% + arquivados |
| Projetos no pipeline com pasta | ≥8 | ≥20 |
| Relatórios de clipagem entregues no prazo | ≥90% | ≥95% |
| Releases com registro de veículo/data | ≥80% | 100% |
| Campanhas com brief completo (checklist) | ≥70% | 100% |
| Campanhas com pasta Pós + métricas | ≥50% | 100% |
| Tempo médio achar um arquivo de pauta | < 2 min | < 30 s (busca semântica) |
| Leads qualificados/mês a partir do Drive | ≥15 | ≥40 |
| Incidentes de acesso Drive (conta errada) | 0 | 0 |

---

## 5. Riscos

| Risco | Impacto | Mitigação |
|-------|---------|-----------|
| Token/API Drive 401/403 | Para clipping e sync | Refresh automático + alerta health + API ENABLE |
| Mistura financeiro × cliente | LGPD / vazamento | T10 + permissões |
| Volume de mídia (4k imgs / 2k vídeos) sem padrão | Impossível achar prova de entrega | T20 nomenclatura |
| Marca pessoal × agência | Conflito de narrativa | T16 |
| CRM com 4 clientes | Blind spot comercial | T03–T04–T09 |
| Groq keys inválidas no env | IA de chat/CEO LLM offline | Rotacionar `GROQ_API_KEY` |

---

## 6. Clientes / frentes detectadas (a formalizar no CRM)

Com base em nomes de pastas/arquivos da listagem:

1. **Mandinga Preta** — plano de divulgação e PR  
2. **Encontros Brincantes 2026** — relatório de clipagem  
3. **Fanfarra / Fanfarraia 2026** — cobertura visual massiva  
4. **Rede Conecta Saberes** — comunicação, banco de projetos, direitos humanos  
5. **Bugio Casa de Cultura** — NFs / eventos (validar se cliente ou fornecedor)  
6. **Funarte / Noites Funarte** — pauta e divulgação  
7. **Lu Toledo** — portfólio/editorial (tratar como marca paralela)  
8. **CONECTA DRINKS** — validar se conta ou projeto  

**Ação imediata:** criar/atualizar estas fichas em `/clientes` e ligar `driveFolderId`.

---

## 7. Ordem de execução (agora)

| Ordem | Ação | Onde |
|------:|------|------|
| 1 | Confirmar Drive API ENABLE + conta Conectado | Google Cloud + `/integracoes` |
| 2 | Criar/atualizar clientes e pastas (T03–T04) | TACOCLIP + Drive |
| 3 | Rodar sync diário / `node scripts/ceo-drive-mission.cjs` | CLI ou `/agentes` |
| 4 | Template de clipagem + brief (T05, T08) | Docs master |
| 5 | Leads de prospecção (T09) | `/leads` |
| 6 | Dashboard Comando (T18) | Produto |

---

## 8. Status desta execução técnica

| Item | Resultado |
|------|-----------|
| OAuth refresh | **OK** |
| Listagem Drive | **9.272 arquivos** |
| Amostra de textos prioritários | **40** (brief/clip/pauta/campanha) |
| Clientes CRM lidos | 4 |
| Projetos CRM | 0 |
| Groq LLM | **401** (chaves inválidas no `.env`) — análise CEO elaborada com inventário real |
| Artefato | Este arquivo `CEO-DRIVE-MISSAO.md` |
| Reexecução | `node scripts/ceo-drive-mission.cjs` |

---

## 9. Decisão CEO (prioridade única de negócio)

> **Nos próximos 7 dias, a TACO não precisa de mais conteúdo: precisa de mapa.**  
> Cada cliente e cada campanha viva deve existir no TACOCLIP com pasta Drive, projeto, e um relatório de clipagem/PR com dono e data.  
> Só depois escala busca semântica, social e SOV.

---

*Agente CEO TACOCLIP · expertise Jornalismo + Publicidade/Propaganda/Marketing · tokens nunca gravados neste relatório.*
