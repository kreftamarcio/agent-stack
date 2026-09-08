# Comunicação 360 — Complementos extraídos do benchmarking

Este documento converte o benchmarking de plataformas como Comunique-se 360/Knewin em evolução incremental para o **Tacoclip já em produção**.

## Regra principal

Não migrar a stack ativa para Prisma/Nest/OpenSearch por padrão. A referência externa deve ser traduzida para:

- Next.js App Router
- Better Auth
- Neon/Postgres
- Drizzle
- Vercel Functions
- AI SDK/Groq
- Vercel Marketplace quando necessário

## Módulos de produto a completar

### 1. Dashboard executivo

Objetivo: visão de comando para agência.

Entregas:
- Total de notícias por período.
- Sentimento positivo/negativo/neutro.
- AVE estimado em BRL.
- Releases abertos/clicados/bounces.
- Atividade recente: clipping crítico, campanha enviada, relatório gerado.

Estado atual:
- `/dashboard` existe.
- `/comunicacao` adiciona KPIs de Comunicação 360.

Próximo incremento:
- Gráfico de menções por 7/30 dias usando `clipping_items`.
- Card de atividade combinando `dispatch_logs`, `clipping_items` e `communication_reports`.

### 2. Jornalistas & públicos

Objetivo: CRM de imprensa com base própria e global.

Entregas:
- Tabela de contatos de imprensa.
- Base global compartilhada (`organization_id` nulo) + contatos privados por organização.
- Tags: editoria, praça, tier, relacionamento.
- Listas segmentadas.
- Importação CSV com validação.

Estado atual:
- Tabelas `press_contacts`, `press_lists`, `press_list_contacts` adicionadas.

Próximo incremento:
- Tela `/jornalistas` com busca, filtros e importação CSV.

### 3. Campanhas de releases

Objetivo: envio e telemetria de releases.

Entregas:
- Campanhas com status: draft/scheduled/sending/completed/failed.
- HTML do release.
- Logs de disparo por contato.
- Pixel de abertura.
- Reescrita segura de links para clique.
- Métricas: abertura, clique, bounce.

Estado atual:
- Tabelas `campaigns` e `dispatch_logs` adicionadas.
- Helpers de tracking e rotas `/api/track/open/[id]` e `/api/track/click/[id]` adicionados.

Próximo incremento:
- Adapter de envio Resend/SMTP com fila e opt-out.
- Tela `/campanhas`.

### 4. Clipping e monitores

Objetivo: monitorar marcas, temas, crises e concorrentes.

Entregas:
- Query booleana: `("Cliente" OR "Produto") NOT "Ruído"`.
- Feed em tempo real com qualidade editorial.
- Alertas de crise por e-mail/WhatsApp.
- Sentimento e AVE por item.
- Retroativo via busca no banco atual e, futuramente, índice dedicado.

Estado atual:
- `parseBooleanQuery` e monitores em `/comunicacao`.
- `clipping_monitors` e `clipping_items` adicionados.
- Feed e busca já usam qualidade editorial.

Próximo incremento:
- Job que cruza `articles` com `clipping_monitors` e grava `clipping_items`.

### 5. Relatórios & BI

Objetivo: transformar clipping em entrega para cliente.

Entregas:
- Relatórios por período.
- PDF/Drive URL.
- Share of Voice.
- Sentimento por período.
- Top veículos, top temas, cidades e alertas.
- Exportação CSV/Excel.

Estado atual:
- Tabela `communication_reports` adicionada.

Próximo incremento:
- Gerador de relatório com métricas de `clipping_items` e arquivo no Google Drive.

### 6. Configurações e governança

Objetivo: operação segura e multi-tenant.

Entregas:
- RBAC por organização.
- Domínios SMTP e política de envio.
- Integrações: Drive, e-mail, WhatsApp, IA.
- Auditoria em `activity_log`.

Estado atual:
- Better Auth + `requireOrg`/`requireWrite` já protegem módulos.
- Drive já tem OAuth e sync.

Próximo incremento:
- Settings de envio e reputação de domínio.

## Agente de implementação contínua

Fluxo recomendado:

1. Coder Agent implementa menor fatia vertical.
2. Auditor Agent valida: multi-tenancy, RBAC, build, ausência de mock como verdade, dados pt-BR.
3. Debug Agent faz até 6 tentativas distintas.
4. Refactor Agent remove dívida local.

Critério de pronto: PR pequeno, validável, com migração quando houver tabela nova e sem trocar a stack ativa.

## Estratégia free-tier para fase investidor

Enquanto o SaaS é usado por 2 pessoas, o Tacoclip deve operar em modo **free-tier first**:

- Usar o que já está autenticado: Neon/Postgres, Groq, AI Gateway, RapidAPI, YouTube, Google Drive e Upstash Vector.
- Manter Resend, WhatsApp Cloud API e QStash como módulos **scale-ready**, visíveis na arquitetura e no health center, mas não bloqueadores da demo.
- Evitar provisionar serviços pagos antes de haver piloto, investidor ou volume real.
- Demonstrar a estrutura completa com dados reais do banco e estados vazios acionáveis, sem mock como verdade.

### Free-tier agora

1. Coleta e análise de notícias com fontes já autenticadas.
2. Monitores booleanos e materialização manual/cron de clippings.
3. CRM de jornalistas e campanhas como estrutura de operação.
4. Relatórios snapshot a partir de `clipping_items`.
5. Drive para arquivos e entregáveis.

### Upgrade quando escalar

1. Resend: envio real de releases com domínio autenticado.
2. QStash/Workflow: filas e retries de ingestão, campanhas e relatórios.
3. WhatsApp Cloud API: alertas opt-in e crise.
4. Upstash Search/OpenSearch: busca booleana dedicada se Postgres não bastar.

## Estratégia Vercel Pro-first

Para a fase de demonstração e captação, o Tacoclip deve priorizar recursos nativos da Vercel Pro antes de contratar serviços externos avulsos.

### Recursos Vercel Pro úteis agora

1. **Vercel AI Gateway** — camada principal para chamadas de IA, fallback entre modelos e observabilidade de consumo.
2. **Vercel Cron Jobs** — agenda de ingestão, análise e materialização de monitores sem manter servidor próprio.
3. **Vercel Web Analytics** — medir uso real das telas, busca, comunicação 360 e funil de investidores/demo.
4. **Vercel Speed Insights** — provar performance da demo e detectar gargalos de UX.
5. **Vercel Observability / Logs** — investigar erros de ingestão, auth, rotas protegidas e performance.
6. **Vercel Marketplace** — conectar Neon, Upstash, Resend e serviços de busca quando houver plano/free tier adequado.
7. **Vercel Blob** — armazenamento futuro de relatórios PDF, anexos de releases e exports. Vercel Blob é first-party.
8. **Edge Config** — flags e configuração mutável em runtime para módulos de demo, limites de coleta e feature flags.
9. **Deployment Protection + Preview URLs** — demos seguras para investidores sem expor ambiente de produção.
10. **Environment Variables** — autenticação centralizada de APIs sem expor secrets no código.

### Uso recomendado no MVP

- **Clipagem:** Postgres + RapidAPI/YouTube + Cron + AI Gateway/Groq.
- **Conversões:** CRM/listas/campanhas estruturadas; envio real só quando Resend/domínio estiver autenticado.
- **Relatórios:** snapshots no banco agora; Vercel Blob/Drive para PDFs quando gerar arquivos.
- **Investidores:** Web Analytics + Speed Insights + Preview protegido para mostrar tração, performance e jornada.

### Upgrade por tração

- Ativar Resend quando houver disparo real de releases.
- Ativar QStash quando a ingestão precisar de filas/retries dedicados.
- Ativar Upstash Search/OpenSearch quando Postgres full-text não atender volume/latência.
- Ativar WhatsApp Cloud API quando houver opt-in e uso real de alertas de crise.
