# skillscraper — Índice Global de Agent Skills para Engenheiros de IA

Scraper reprodutível que baixa os repositórios oficiais de **Agent Skills** (`SKILL.md`, padrão aberto
[agentskills.io](https://agentskills.io/specification)) das grandes empresas de IA e das fontes com mais
instalações no registro global [skills.sh](https://skills.sh), extrai **todas** as skills, valida cada uma
contra a especificação e gera um ranking com score 0–100.

Última execução: ver `out_final/summary.json` (campo `scraped_at`).

## Fontes cobertas

| Empresa | Repositórios oficiais varridos |
|---|---|
| Anthropic | anthropics/skills, anthropics/claude-plugins-official, anthropics/defending-code-reference-harness, anthropics/k12-teacher-skills, anthropics/launch-your-agent, anthropics/claude-code |
| OpenAI | openai/skills (Codex: `.curated` + `.system`), openai/codex |
| Google / Gemini | google-gemini/gemini-skills, google-gemini/gemini-cli (`.gemini/skills/`), google/agents-cli (ADK), google-labs-code/stitch-skills |
| xAI / Grok | xai-org/plugin-marketplace (formato SKILL.md adotado; `plugins/` próprio ainda vazio) |
| Z.ai / GLM | zai-org/GLM-skills |
| Moonshot / Kimi | MoonshotAI/kimi-cli, MoonshotAI/kimi-code (`.agents/skills/`) |
| Alibaba / Qwen | QwenLM/qwen-code (`.qwen/skills/`), QwenLM/qwen-code-examples |
| Registro global | 38 fontes GitHub com mais instalações no skills.sh (mattpocock, microsoft, huggingface, github/awesome-copilot, cloudflare, vercel-labs, …) |
| Comunidade | vercel-labs/agent-skills, obra/superpowers |
| Agregador | sickn33/agentic-awesome-skills (cópias detectadas por hash e rebaixadas) |

Sem SKILL.md oficial na data da varredura: DeepSeek (deepseek-ai), MiniMax (MiniMax-AI). xAI adotou o
formato mas ainda não publicou skills próprias.

## Como rodar

```bash
pip install pyyaml                       # opcional (há parser fallback)
python3 scrape.py --repos repos_final.json --out out_final \
    --registry registry/skills_sh_leaderboard.json --workers 6 --max-mb 250
python3 build_dashboard.py --out out_final --html dashboard.html
```

Opcional: `GITHUB_TOKEN=... python3 scrape.py ...` eleva o limite da API (sem token: 60 req/h; o script
cai automaticamente para `ungh.cc` e para o HTML do GitHub quando o limite acaba, e os tarballs vêm de
`codeload.github.com`, que não tem limite estrito). Tudo é cacheado em `out_final/cache/` — re-execuções
são rápidas e baratas.

## Saídas

- `out_final/skills.json` — uma linha por SKILL.md com frontmatter, validação, métricas, categoria, score.
- `out_final/skills.csv` — mesma base em CSV (colunas principais).
- `out_final/repos.json` — resumo por repositório (estrelas, push, licença, contagens, erros).
- `out_final/summary.json` — totais por empresa, tier, categoria e relevância.
- `dashboard.html` — dashboard interativo (busca, filtros, ordenação), auto-contido.

## Validação (por skill)

- `frontmatter_ok` — YAML entre `---` parseia como mapa.
- `name_ok` — 1–64 chars, kebab-case (`^[a-z0-9]+(-[a-z0-9]+)*$`).
- `name_matches_dir` — `name` igual ao nome da pasta (recomendação da spec).
- `description_ok` — 1–1024 chars.
- `repo_active_180d`, `repo_not_archived` — saúde do repositório.
- `valid` = frontmatter_ok ∧ name_ok ∧ description_ok ∧ repositório não arquivado.

## Score (0–100)

| Componente | Peso | Regra |
|---|---|---|
| Proveniência | 30 | oficial 30 · registry 18 · comunidade 10 · agregador 4 |
| Popularidade | 25 | `25 · min(1, log10(stars+1)/5.25)` |
| Manutenção | 15 | push ≤30d 15 · ≤90d 12 · ≤180d 8 · ≤365d 4 · desconhecido 6 |
| Conformidade | 10 | frontmatter 2 · name 3 · name=pasta 2 · description 3 |
| Riqueza | 10 | scripts/ 3 · references/ 3 · assets/ 1 · corpo até 3 |
| Adoção | 10 | `10 · min(1, log10(installs+1)/6)` (skills.sh) |
| Penalidades | — | cópia espelhada −15 · repo arquivado −20 |

## Estender

Adicione entradas em `repos_final.json` (`owner`, `repo`, `company`, `official`, `tier`, opcionalmente
`branch` e `include_prefixes`). Para um novo registro de instalações, exporte um JSON com
`{name, source (owner/repo), installs}` e passe em `--registry`.
