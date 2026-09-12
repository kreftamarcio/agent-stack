# 📋 Inventário e Plano de Limpeza dos Repositórios GitHub — `sheenabrantleybfl8f-png`

**Auditoria Executada:** 2026-09-10  
**Conta GitHub:** `sheenabrantleybfl8f-png`  
**Total de Repositórios Mapeados:** 174 repositórios  
**Token de Acesso:** PAT com escopo total (incluindo `delete_repo`)  
**Política de Segurança:** Conforme a skill `accidental-data-loss-prevention`, nenhuma exclusão irreversível é executada sem autorização explícita e aprovação do escopo.

---

## 1. Classificação Estratégica em 4 Categorias

| Categoria | Quantidade | Risco | Ação Recomendada |
|---|---|---|---|
| **🛡️ 1. Core Ativos & Blindados** | **13 repos** | **Crítico** | **NUNCA EXCLUIR** (Sistemas em produção, vitrine ou integração ativa) |
| **🏢 2. Projetos de Clientes e Pessoais** | **14 repos** | **Alto** | **PRESERVAR** (Sites de clientes, portfólio, negócios reais) |
| **📦 3. Módulos e Bibliotecas Intermediárias** | **23 repos** | **Médio** | **AVALIAR CASO A CASO** (Aplicações funcionais com código maior) |
| **🗑️ 4. Micro-Scaffolds em Lote (≤ 15 KB)** | **124 repos** | **Baixo** | **CANDIDATOS À EXCLUSÃO** (Stubs com testes vazios gerados em lote) |

---

## 2. Detalhamento dos Repositórios

### 🛡️ Grupo 1: Core Ativos & Blindados (13 Repositórios) — PROTEGER
Estes repositórios contêm sistemas em produção, agentes mestres, sites ou são a vitrine pública da conta:
1. `q1-agent-stack`: Stack mestre de agentes autônomos, skills e MCP servers (Vercel production).
2. `q1-whatsapp-os`: Sistema Operacional de Agentes para WhatsApp com governança forense.
3. `multi-agent-orchestrator`: Vitrine pública com ADRs e Strict Quorum.
4. `prompt-forge`: Vitrine pública de prompt engineering com CI seguro.
5. `rag-engine`: Vitrine pública de RAG com matriz Node 20/22.
6. `eval-harness`: Vitrine pública de avaliação automatizada.
7. `felabration`: Repositório do festival Felabration Floripa 2026 (site em produção).
8. `tacoclip`: Ferramenta canônica de clipping e monitoramento.
9. `q1-digital`: Landing page da agência Q1 Digital (Next.js / TypeScript).
10. `q1b2b`: Plataforma B2B de inteligência comercial.
11. `test`: Projeto ativo conectado à Vercel (`test11-01eb/stacktest`).
12. `clickup`: Conector e integração ClickUp.
13. `vercel-hobby-pipeline`: Pipeline de suporte Vercel.

---

### 🏢 Grupo 2: Projetos de Clientes & Pessoais (14 Repositórios) — PRESERVAR
1. `davidmoveis`: Site / e-commerce de móveis.
2. `ferreiradesentupidora`: Landing page comercial Ferreira Desentupidora.
3. `sitealessandro`: Site comercial Alessandro.
4. `floripaprime`: Plataforma de imóveis Floripa Prime.
5. `reservas`: Sistema de reservas e disponibilidade.
6. `radio`: Sistema de rádio online.
7. `bruxo-da-luz-`: Projeto temático Bruxo da Luz.
8. `vagas-radar`: Coletor e radar de vagas.
9. `jornada-interior`: Projeto de conteúdo pessoal / editorial.
10. `instaantigravity`: Automação Instagram para Google Antigravity.
11. `botz`: Automação de bots.
12. `q1ads`: Gestão de anúncios e campanhas.
13. `sheenabrantleybfl8f-png.github.io`: GitHub Pages pessoal.
14. `Projeto`: Repositório histórico pessoal.

---

### 🗑️ Grupo 4: Micro-Scaffolds em Lote (124 Repositórios ≤ 15 KB) — CANDIDATOS À EXCLUSÃO
Criados em lote em agosto/2026 como stubs modulares com `package.json` contendo `"test": "echo \"Error: no test specified\" && exit 1"`. São a causa do inchaço da conta de 174 repositórios:
- `llm-cache-layer` (11 KB)
- `agent-supply-chain-firewall` (15 KB)
- `self-improving-agent-runtime` (15 KB)
- `autonomous-verification-lab` (15 KB)
- `git-native-agent-state` (14 KB)
- `job-scheduler` (11 KB)
- `service-mesh-lite` (9 KB)
- `config-vault` (11 KB)
- `gpu-scheduler` (11 KB)
- `backpressure-controller` (9 KB)
- `data-quality-engine` (11 KB)
- `leader-election` (11 KB)
- `health-monitor` (9 KB)
- `artifact-store` (11 KB)
- `drift-detector` (9 KB)
- `dataset-profiler` (11 KB)
- `connection-pool` (11 KB)
- `model-compressor` (9 KB)
- `data-contracts` (11 KB)
- `data-catalog` (11 KB)
- `idempotency-layer` (11 KB)
- `etl-framework` (11 KB)
- `bulkhead-pattern` (11 KB)
- `write-ahead-log` (11 KB)
- `schema-registry` (11 KB)
- `partition-manager` (11 KB)
- `consensus-engine` (11 KB)
- `query-optimizer` (11 KB)
- `gossip-protocol` (11 KB)
- `batch-scheduler` (11 KB)
- *(+94 outros micro-scaffolds idênticos de 8 a 15 KB)*

---

## 3. Procedimento Operacional de Exclusão Segura

O script automatizado [`scripts/github-cleanup-batch.mjs`](file:///home/marcio/.gemini/antigravity-ide/scratch/q1-agent-stack/scripts/github-cleanup-batch.mjs) está configurado com:
1. **Trava de Segurança:** Requer a flag explícita `--execute` para realizar qualquer chamada de exclusão `DELETE /repos/sheenabrantleybfl8f-png/:repo`.
2. **Rate Limiting Defensivo:** Intervalo de 800ms entre requisições para evitar throttle da API do GitHub.
3. **Lista Branca Automática:** Bloqueio incondicional contra exclusão dos 13 repositórios do Grupo 1 e dos 14 do Grupo 2.
