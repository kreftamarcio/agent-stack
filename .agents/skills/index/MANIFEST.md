# 🗺️ Skills Index Manifest — sheenabrantleybfl8f-png/ski

> **Contrato de Leitura para Agentes (GitHub MCP):** Orçamento estrito de contexto.
> **1 leitura de manifesto** (este arquivo) + **1 leitura de shard** + **até 3 SKILL.md** por turno.

- **Total de Skills Registradas:** 9,306
- **Total de Hubs:** 26
- **Tamanho deste Manifesto:** < 8 KB

## 📂 Shards por Domínio (`by-domain/`)
Cada shard contém: `[{ id, name, path, status, hash }]` (< 200 KB por arquivo).

| Domínio | Skills | Shards Disponíveis |
| :--- | :---: | :--- |
| **agents** | 1,152 | [`by-domain/agents-part1.json`](by-domain/agents-part1.json), [`by-domain/agents-part2.json`](by-domain/agents-part2.json) |
| **anti-hallucination** | 36 | [`by-domain/anti-hallucination.json`](by-domain/anti-hallucination.json) |
| **automation** | 3,407 | [`by-domain/automation-part1.json`](by-domain/automation-part1.json), [`by-domain/automation-part2.json`](by-domain/automation-part2.json), [`by-domain/automation-part3.json`](by-domain/automation-part3.json), [`by-domain/automation-part4.json`](by-domain/automation-part4.json), [`by-domain/automation-part5.json`](by-domain/automation-part5.json) |
| **context** | 366 | [`by-domain/context.json`](by-domain/context.json) |
| **design** | 1,294 | [`by-domain/design-part1.json`](by-domain/design-part1.json), [`by-domain/design-part2.json`](by-domain/design-part2.json) |
| **distributed** | 76 | [`by-domain/distributed.json`](by-domain/distributed.json) |
| **integration** | 1,196 | [`by-domain/integration-part1.json`](by-domain/integration-part1.json), [`by-domain/integration-part2.json`](by-domain/integration-part2.json) |
| **mlops** | 278 | [`by-domain/mlops.json`](by-domain/mlops.json) |
| **plugins** | 12 | [`by-domain/plugins.json`](by-domain/plugins.json) |
| **quality** | 914 | [`by-domain/quality-part1.json`](by-domain/quality-part1.json), [`by-domain/quality-part2.json`](by-domain/quality-part2.json) |
| **rag** | 83 | [`by-domain/rag.json`](by-domain/rag.json) |
| **security** | 492 | [`by-domain/security.json`](by-domain/security.json) |

## 📊 Shards por Status (`by-status/`)

| Status | Skills | Shards Disponíveis |
| :--- | :---: | :--- |
| **draft** | 1,717 | [`by-status/draft-part1.json`](by-status/draft-part1.json), [`by-status/draft-part2.json`](by-status/draft-part2.json), [`by-status/draft-part3.json`](by-status/draft-part3.json) |
| **structurally_verified** | 7,558 | [`by-status/structurally_verified-part1.json`](by-status/structurally_verified-part1.json), [`by-status/structurally_verified-part2.json`](by-status/structurally_verified-part2.json), [`by-status/structurally_verified-part3.json`](by-status/structurally_verified-part3.json), [`by-status/structurally_verified-part4.json`](by-status/structurally_verified-part4.json), [`by-status/structurally_verified-part5.json`](by-status/structurally_verified-part5.json), [`by-status/structurally_verified-part6.json`](by-status/structurally_verified-part6.json), [`by-status/structurally_verified-part7.json`](by-status/structurally_verified-part7.json), [`by-status/structurally_verified-part8.json`](by-status/structurally_verified-part8.json), [`by-status/structurally_verified-part9.json`](by-status/structurally_verified-part9.json), [`by-status/structurally_verified-part10.json`](by-status/structurally_verified-part10.json), [`by-status/structurally_verified-part11.json`](by-status/structurally_verified-part11.json) |
| **validated** | 31 | [`by-status/validated.json`](by-status/validated.json) |

## 🏢 Mapa dos Hubs Principais
Consulte [`hubs.json`](hubs.json) para o detalhamento estruturado.

| Hub | Módulos | Validados | Domínios Principais |
| :--- | :---: | :---: | :--- |
| `authenticated-tech-24` | 29 | 0 | agents, automation, design |
| `authenticated-tech-48h` | 48 | 0 | agents, anti-hallucination, automation |
| `authenticated-tech-today` | 33 | 0 | agents, automation, context |
| `github-extracted` | 231 | 0 | agents, automation, context |
| `q1-agent-stack` | 8944 | 31 | agents, anti-hallucination, automation |
| `q1-agents-autonomous` | 1 | 0 | agents |
| `q1-agents-cognitive-tools` | 1 | 0 | agents |
| `q1-agents-software-eng` | 1 | 0 | agents |
| `q1-automation-devops-infra` | 1 | 0 | automation |
| `q1-automation-scraping-etl` | 1 | 0 | integration |
| `q1-automation-workflows` | 1 | 0 | automation |
| `q1-automation-workflows-1` | 1 | 0 | automation |
| *... mais 14 hubs* | | | ver `hubs.json` |

## ⚡ Como o ClickUp Brain Deve Consultar
1. **Passo 1:** Leia este `MANIFEST.md` para identificar o shard relevante pelo domínio da tarefa.
2. **Passo 2:** Leia o shard JSON específico (ex: `by-domain/security.json`).
3. **Passo 3:** Obtenha o `path` exato e leia apenas o `SKILL.md` necessário (ex: `skills/q1-agent-stack/modules/stride/SKILL.md`).
