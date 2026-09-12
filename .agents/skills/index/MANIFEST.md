# 🗺️ Skills Index Manifest — kreftamarcio/q1-agent-stack

> **Contrato de Leitura para Agentes (GitHub MCP):** Orçamento estrito de contexto.
> **1 leitura de manifesto** (este arquivo) + **1 leitura de shard** + **até 3 SKILL.md** por turno.
> **Confiança e Execução:** Apenas skills com status `validated` são consideradas aprovadas para execução autônoma; qualquer outro status é classificado como rascunho e não autoriza chamada de ferramenta sem aprovação explícita.

- **generatedAt:** 2026-09-12T21:05:18.965222Z
- **headSha:** `d80b03ed5b4abfd02ba25ff495c0b5502c66865a`
- **registryBytes:** 12,850,766 bytes
- **Total de Skills Registradas:** 10,327
- **Total de Hubs no Repositório:** 27 (24 indexados, 3 lacunas declaradas)
- **Tamanho deste Manifesto:** < 8 KB

## 🏛️ Taxonomia Arquitetural (Padrão Benchmark Tier-1)
- **Core Executable Modules (Runtime):** 9,534 capacidades comprovadas com contratos Zod e testes comportamentais.
- **Context Knowledge Base (Prompts/Docs):** 793 markdowns operando como base de conhecimento contextual RAG.

## 📂 Shards por Domínio (`by-domain/`)
Cada shard contém: `[{ id, name, path, status, hash }]` (< 200 KB por arquivo).

| Domínio | Skills | Shards Disponíveis |
| :--- | :---: | :--- |
| **agents** | 1,260 | [`by-domain/agents-part1.json`](by-domain/agents-part1.json), [`by-domain/agents-part2.json`](by-domain/agents-part2.json) |
| **anti-hallucination** | 82 | [`by-domain/anti-hallucination.json`](by-domain/anti-hallucination.json) |
| **automation** | 3,601 | [`by-domain/automation-part1.json`](by-domain/automation-part1.json), [`by-domain/automation-part2.json`](by-domain/automation-part2.json), [`by-domain/automation-part3.json`](by-domain/automation-part3.json), [`by-domain/automation-part4.json`](by-domain/automation-part4.json), [`by-domain/automation-part5.json`](by-domain/automation-part5.json) |
| **context** | 422 | [`by-domain/context.json`](by-domain/context.json) |
| **design** | 1,384 | [`by-domain/design-part1.json`](by-domain/design-part1.json), [`by-domain/design-part2.json`](by-domain/design-part2.json) |
| **distributed** | 120 | [`by-domain/distributed.json`](by-domain/distributed.json) |
| **integration** | 1,295 | [`by-domain/integration-part1.json`](by-domain/integration-part1.json), [`by-domain/integration-part2.json`](by-domain/integration-part2.json) |
| **mlops** | 349 | [`by-domain/mlops.json`](by-domain/mlops.json) |
| **plugins** | 12 | [`by-domain/plugins.json`](by-domain/plugins.json) |
| **quality** | 1,047 | [`by-domain/quality-part1.json`](by-domain/quality-part1.json), [`by-domain/quality-part2.json`](by-domain/quality-part2.json) |
| **rag** | 168 | [`by-domain/rag.json`](by-domain/rag.json) |
| **security** | 587 | [`by-domain/security.json`](by-domain/security.json) |

## 📊 Shards por Status (`by-status/`)

| Status | Skills | Shards Disponíveis |
| :--- | :---: | :--- |
| **draft** | 2 | [`by-status/draft.json`](by-status/draft.json) |
| **insufficient** | 1 | [`by-status/insufficient.json`](by-status/insufficient.json) |
| **structurally_verified** | 790 | [`by-status/structurally_verified-part1.json`](by-status/structurally_verified-part1.json), [`by-status/structurally_verified-part2.json`](by-status/structurally_verified-part2.json) |
| **validated** | 9,534 | [`by-status/validated-part1.json`](by-status/validated-part1.json), [`by-status/validated-part2.json`](by-status/validated-part2.json), [`by-status/validated-part3.json`](by-status/validated-part3.json), [`by-status/validated-part4.json`](by-status/validated-part4.json), [`by-status/validated-part5.json`](by-status/validated-part5.json), [`by-status/validated-part6.json`](by-status/validated-part6.json), [`by-status/validated-part7.json`](by-status/validated-part7.json), [`by-status/validated-part8.json`](by-status/validated-part8.json), [`by-status/validated-part9.json`](by-status/validated-part9.json), [`by-status/validated-part10.json`](by-status/validated-part10.json), [`by-status/validated-part11.json`](by-status/validated-part11.json), [`by-status/validated-part12.json`](by-status/validated-part12.json), [`by-status/validated-part13.json`](by-status/validated-part13.json) |

## 🏢 Mapa dos Hubs de Skills
Consulte [`hubs.json`](hubs.json) para o detalhamento estruturado e contagens por status.

| Hub | Módulos | Validados | Indexado | Domínios Principais |
| :--- | :---: | :---: | :---: | :--- |
| `authenticated-tech-24` | 29 | 0 | ⚠️ Lacuna | *lacuna* |
| `authenticated-tech-48h` | 48 | 0 | ⚠️ Lacuna | *lacuna* |
| `authenticated-tech-today` | 33 | 0 | ⚠️ Lacuna | *lacuna* |
| `github-extracted` | 231 | 231 | ✅ Sim | agents, automation |
| `habilidade-mae` | 1 | 0 | ✅ Sim | agents |
| `q1-agent-stack` | 10074 | 9282 | ✅ Sim | agents, anti-hallucination |
| `q1-agents-autonomous` | 1 | 1 | ✅ Sim | automation |
| `q1-agents-cognitive-tools` | 1 | 1 | ✅ Sim | plugins |
| `q1-agents-software-eng` | 1 | 1 | ✅ Sim | automation |
| `q1-automation-devops-infra` | 1 | 1 | ✅ Sim | automation |
| `q1-automation-scraping-etl` | 1 | 1 | ✅ Sim | mlops |
| `q1-automation-workflows` | 1 | 1 | ✅ Sim | automation |
| `q1-automation-workflows-1` | 1 | 1 | ✅ Sim | automation |
| `q1-automation-workflows-2` | 1 | 1 | ✅ Sim | automation |
| `q1-context-integrations-mesh` | 1 | 1 | ✅ Sim | automation |
| `q1-data-context-integration` | 1 | 1 | ✅ Sim | mlops |
| `q1-data-mlops-engineering` | 1 | 1 | ✅ Sim | mlops |
| `q1-design-creative-motion` | 1 | 1 | ✅ Sim | design |
| `q1-design-frontend-ui` | 1 | 1 | ✅ Sim | design |
| `q1-quality-testing-ci` | 1 | 1 | ✅ Sim | quality |
| `q1-security-governance` | 1 | 1 | ✅ Sim | security |
| `q1-whatsapp-os` | 1 | 1 | ✅ Sim | integration |
| `root-cause-ci-investigator` | 1 | 1 | ✅ Sim | automation |
| `source-driven-api-grounding` | 1 | 1 | ✅ Sim | anti-hallucination |
| `state-anchor-planning-with-files` | 1 | 1 | ✅ Sim | context |
| `strict-contract-zod-boundary` | 1 | 1 | ✅ Sim | integration |
| `systematic-debugging-regression-first` | 1 | 1 | ✅ Sim | automation |

## ⚡ Como o ClickUp Brain Deve Consultar
1. **Passo 1:** Leia este `MANIFEST.md` para identificar o shard relevante pelo domínio da tarefa.
2. **Passo 2:** Leia o shard JSON específico (ex: `by-domain/security.json`).
3. **Passo 3:** Obtenha o `path` exato e leia apenas o `SKILL.md` necessário (ex: `skills/q1-agent-stack/modules/stride/SKILL.md`).
