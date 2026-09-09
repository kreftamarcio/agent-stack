#!/usr/bin/env python3
"""Gera catalog/candidates-v0.2.json a partir de catalog/sources/hashes.json + metadados de autenticação (2026-09-08).
Nada aqui é inventado: sha256/linhas vêm dos arquivos baixados; licenças/commits vêm dos relatórios de auditoria (leitura dos repositórios)."""
import json, os, sys
H = json.load(open(os.path.join(os.path.dirname(__file__), "sources", "hashes.json")))
T = "2026-09-08T05:50:00-03:00"
R = "https://raw.githubusercontent.com/"
G = lambda a=True, b=True, c=True, d=True, e=True, f=True: {"A": a, "B": b, "C": c, "D": d, "E": e, "F": f}

def src(url, commit, lic, verified, attribution=None):
    s = {"url": url, "license": lic, "licenseVerifiedInFile": verified, "consultedAt": T}
    if commit: s["commit"] = commit
    if attribution: s["attribution"] = attribution
    return s

CPO = "anthropics/claude-plugins-official/main/plugins/"
APACHE_ANT = "Apache-2.0 © Anthropic (claude-plugins-official; LICENSE por plugin)"
E = []
def add(id, name, desc, fam, state, gates, sources, removed, notes, skillState="proposto", taskId=None, brainStatus=None):
    h = H[id]
    E.append({
        "id": id, "name": name, "version": "0.1.0", "description": desc, "bodyLines": h["lines"], "contentSha256": h["sha256"],
        "familyIds": fam, "selectionState": state, "skillState": skillState, "brainTaskId": taskId, "brainStatus": brainStatus,
        "gates": gates, "sources": sources, "removedDependencies": removed, "evaluationRunIds": [], "notes": notes,
    })

# --- Anthropic: claude-plugins-official (Apache-2.0, LICENSE em cada plugin; commit 85cce038 / 2026-09-04)
add("cpo-feature-dev", "Feature Dev (claude-plugins-official)",
    "Fluxo de desenvolvimento em 7 fases: descoberta, exploração, perguntas obrigatórias ('DO NOT SKIP'), arquitetura com aprovação, implementação só após aprovação ('DO NOT START WITHOUT USER APPROVAL'), revisão, resumo. No Brain: fases 1/3/4/7 como disciplina textual; fases 2/6 (subagentes) e git caem.",
    [3, 4], "CANDIDATA", G(c=True), [src(R+CPO+"feature-dev/commands/feature-dev.md", "85cce038", "Apache-2.0", True, APACHE_ANT)],
    ["subagentes code-explorer/code-architect/code-reviewer", "git", "TodoWrite"], "Parcial no Brain. Mecanismo distinto dos adotados: gate de perguntas antes de arquitetura e aprovação humana antes de implementar. Candidata a reforçar o passo 2 de S0 em tarefas complexas.")
add("cpo-claude-md-improver", "CLAUDE.md Improver (claude-plugins-official)",
    "Audita arquivos de memória/instrução com 6 critérios ponderados e emite relatório de qualidade (nota A–F) ANTES de qualquer edição; adições mínimas; aplica só com aprovação. No Brain: aplicável para auditar o texto das próprias Skills e do núcleo; Bash find e Edit direto caem.",
    [4, 5], "CANDIDATA", G(c=True), [src(R+CPO+"claude-md-management/skills/claude-md-improver/SKILL.md", "85cce038", "Apache-2.0", True, APACHE_ANT + " — licença herdada do LICENSE do plugin; frontmatter sem campo license")],
    ["Bash find", "Edit direto"], "Parcial. Útil como sub-procedimento de P1 (auditoria de Skills existentes com relatório antes de editar). Não redundante com S0–S4.")
add("cpo-revise-claude-md", "Revise CLAUDE.md (claude-plugins-official)",
    "Reflexão pós-sessão: o que faltou para o agente ser efetivo (comandos, padrões, armadilhas); rascunha adições concisas; mostra diff com justificativa; aplica só com aprovação. No Brain: transplantável como rotina de encerramento; find/Edit caem.",
    [4], "CANDIDATA", G(c=True), [src(R+CPO+"claude-md-management/commands/revise-claude-md.md", "85cce038", "Apache-2.0", True, APACHE_ANT)],
    ["Bash find", "Edit direto"], "Complementa a linha de S0 'erro repetido pela 2ª vez → proponha registrar a regra'. Candidata a melhoria de S0, não Skill nova.")
add("cpo-code-review", "Code Review (claude-plugins-official)",
    "Revisão automática de PR com 5 agentes paralelos e filtro de confiança 0–100 (posta só ≥80). Requer gh CLI, git e subagentes.",
    [4, 9], "BLOQUEADA", G(c=False), [src(R+CPO+"code-review/commands/code-review.md", "85cce038", "Apache-2.0", True, APACHE_ANT)],
    [], "BLOQUEADA no Brain por dependência (gh CLI, git, subagentes). Candidata para Antigravity/Claude Code. Mecanismo aproveitável como texto: score de confiança por achado e limiar de publicação.")
add("cpo-pr-review-toolkit", "PR Review Toolkit (claude-plugins-official)",
    "Orquestra 6 agentes de revisão (code-reviewer, silent-failure-hunter, comment-analyzer, pr-test-analyzer, type-design-analyzer, code-simplifier) sobre git diff local; agrega Critical → Important → Suggestions → Strengths.",
    [4, 9], "BLOQUEADA", G(c=False), [src(R+CPO+"pr-review-toolkit/commands/review-pr.md", "85cce038", "Apache-2.0", True, APACHE_ANT)],
    [], "BLOQUEADA no Brain por dependência (git diff local, subagentes). Candidata para Antigravity. A taxonomia de agentes (silent-failure-hunter etc.) pode virar checklist em S4.")
add("cpo-security-guidance", "Security Guidance (claude-plugins-official)",
    "Três camadas de revisão de segurança via hooks Python no Claude Code: regex em Edit/Write, revisão LLM do diff ao fim do turno, revisão agêntica pré-commit.",
    [2], "BLOQUEADA", G(c=False), [src(R+CPO+"security-guidance/README.md", "85cce038", "Apache-2.0", True, APACHE_ANT)],
    [], "BLOQUEADA no Brain: opera inteiramente via hooks do Claude Code CLI. Evidência de avaliação: só teste interno informal ('a few percentage points'). Candidata para Claude Code.")
add("cpo-commit", "Commit Commands (claude-plugins-official)",
    "Comandos git de rotina (commit, commit-push-pr, clean_gone) com contexto injetado de git status/diff/log.",
    [9], "BLOQUEADA", G(c=False, d=False), [src(R+CPO+"commit-commands/commands/commit.md", "85cce038", "Apache-2.0", True, APACHE_ANT)],
    [], "BLOQUEADA no Brain (git/gh). Sem mecanismo transferível às falhas-alvo.")

# --- Anthropic: skills
add("anthropic-frontend-design", "Frontend Design (anthropics/skills)",
    "Disciplina de design de UI: tokens compactos (4–6 cores, tipografia com papéis, wireframe ASCII), revisão contra 5 defaults genéricos de IA, build fiel ao plano, autocrítica ('remova um acessório'), acessibilidade. 100% textual.",
    [4], "CANDIDATA", G(), [src(R+"anthropics/skills/main/skills/frontend-design/SKILL.md", "41bbe19d", "Apache-2.0", True, "Apache-2.0 © Anthropic (anthropics/skills; LICENSE.txt na pasta; frontmatter 'Complete terms in LICENSE.txt')")],
    [], "Transplantável. Fora das 9 famílias do Stack; útil quando o Brain gera páginas/UI. Baixa prioridade para as falhas-alvo.")
add("anthropic-doc-coauthoring", "Doc Co-authoring (anthropics/skills)",
    "Coautoria de documentos em 3 estágios (contexto → refinamento por seção → teste com leitor sem contexto). Textual.",
    [4], "BLOQUEADA", G(a=False), [src(R+"anthropics/skills/main/skills/doc-coauthoring/SKILL.md", "41bbe19d", "Unknown", False)],
    [], "BLOQUEADA por licença não determinável no arquivo: sem LICENSE.txt na pasta (404), sem campo license no frontmatter, sem LICENSE na raiz; README diz 'many skills ... Apache 2.0' sem nomear esta. Pedir esclarecimento à Anthropic ou não usar.")

# --- Vercel (repo SEM LICENSE; MIT declarado no frontmatter de algumas skills; commit 063bee94 / 2026-08-28)
add("vercel-react-best-practices", "React Best Practices (vercel-labs/agent-skills)",
    "70 regras React/Next.js em 8 categorias priorizadas por impacto (waterfalls, bundle, server, client, re-render, JS perf). Textual; detalhes em rules/ e AGENTS.md.",
    [4, 5], "CANDIDATA", G(), [src(R+"vercel-labs/agent-skills/main/skills/react-best-practices/SKILL.md", "063bee94", "MIT", True, "MIT © Vercel — declarado no frontmatter do SKILL.md; o repositório NÃO tem arquivo LICENSE (cobertura só por arquivo)")],
    [], "Transplantável; relevância alta para Next.js/React. No Brain, anexar rules/ como Files da Skill. Uso principal: revisão de código colado/diff e orientação no Antigravity.")
add("vercel-composition-patterns", "Composition Patterns (vercel-labs/agent-skills)",
    "Refatoração de componentes React: evitar proliferação de boolean props, compound components, lifting state, variantes explícitas; seção React 19 marcada. Textual.",
    [4], "CANDIDATA", G(), [src(R+"vercel-labs/agent-skills/main/skills/composition-patterns/SKILL.md", "063bee94", "MIT", True, "MIT © Vercel — declarado no frontmatter; repositório sem LICENSE")],
    [], "Transplantável; relevância alta. Mesma ressalva de licença por arquivo.")
add("vercel-web-design-guidelines", "Web Design Guidelines (vercel-labs/agent-skills)",
    "Auditoria de UI/UX contra guidelines da Vercel buscadas por rede a cada revisão.",
    [4], "BLOQUEADA", G(a=False), [src(R+"vercel-labs/agent-skills/main/skills/web-design-guidelines/SKILL.md", "063bee94", "Unknown", False)],
    [], "BLOQUEADA por licença: sem campo license no frontmatter e repositório sem LICENSE. Observação: a busca das guidelines seria viável no Brain via 'Load web pages'.")
add("vercel-optimize", "Vercel Optimize (vercel-labs/agent-skills)",
    "Auditoria de custo/performance de projetos Vercel via scripts Node e Vercel CLI com métricas de produção.",
    [6], "BLOQUEADA", G(a=False, c=False), [src(R+"vercel-labs/agent-skills/main/skills/vercel-optimize/SKILL.md", "063bee94", "Unknown", False)],
    [], "BLOQUEADA por licença (nenhuma) e dependência (Vercel CLI v53+, Node 20+, scripts, Observability Plus).")

# --- openai/codex (Apache-2.0 repo; commit c7f81afc / 2026-09-08)
add("codex-code-review", "Code Review orchestrator (openai/codex)",
    "Orquestrador: um subagente por skill code-review-*, consolida todos os achados com file:path:line; não posta no GitHub salvo pedido.",
    [4, 9], "CANDIDATA", G(c=True, d=False), [src(R+"openai/codex/main/.codex/skills/code-review/SKILL.md", "c7f81afc", "Apache-2.0", True, "Apache-2.0 © OpenAI (openai/codex; LICENSE do repositório)")],
    ["subagentes", "GitHub labels"], "Não selecionada: valor incremental baixo (lógica de dispatch já coberta por S4 + P1). 15 linhas.")
add("codex-code-breaking-changes", "Code Breaking Changes (openai/codex)",
    "Procura breaking changes nas 4 superfícies do Codex (app-server APIs, CLI, config, retomada de sessão); não para no primeiro achado.",
    [4, 9], "CANDIDATA", G(d=False), [src(R+"openai/codex/main/.codex/skills/code-review-breaking-changes/SKILL.md", "c7f81afc", "Apache-2.0", True, "Apache-2.0 © OpenAI (openai/codex)")],
    [], "Não selecionada: específica ao Codex (13 linhas); a regra 'não pare no primeiro achado' já está em S4 (checklist) e nos padrões técnicos de contrato do usuário.")

# --- google-gemini/gemini-cli (Apache-2.0; commit 85aca163 / 2026-09-04)
add("gemini-behavioral-evals", "Behavioral Evals (gemini-cli)",
    "Árvore de decisão para criar/corrigir/promover evals comportamentais (USUALLY_PASSES → ALWAYS_PASSES) com TestRig/AppRig e Vitest.",
    [4], "BLOQUEADA", G(c=False), [src(R+"google-gemini/gemini-cli/main/.gemini/skills/behavioral-evals/SKILL.md", "85aca163", "Apache-2.0", True, "Apache-2.0 © Google (google-gemini/gemini-cli)")],
    [], "BLOQUEADA no Brain por dependência (TestRig/AppRig, Vitest, CI). Defeito de origem: link hardcoded file:///Users/abhipatel/... Ideia aproveitável em P1: política de promoção de casos.")

# --- QwenLM/qwen-code (Apache-2.0; commit 73af2800 / 2026-09-08)
add("qwen-review", "Review (qwen-code bundled)",
    "Pipeline multi-agente de revisão de PR com níveis de esforço e topologias; exige worktree via 'qwen review fetch-pr', gh CLI, build e testes. 1.178 linhas.",
    [4, 9], "BLOQUEADA", G(b=False, c=False, e=False), [src(R+"QwenLM/qwen-code/main/packages/core/src/skills/bundled/review/SKILL.md", "73af2800", "Apache-2.0", True, "Apache-2.0 © Alibaba/QwenLM (qwen-code)")],
    [], "BLOQUEADA no Brain por dependência e tamanho (1.178 linhas > limite oficial de 500). Evidência de avaliação: 'experiment evidence' interno, não publicado.")
add("qwen-stuck", "Stuck (qwen-code bundled)",
    "Diagnóstico de sessões Qwen Code travadas via ps/pgrep/lsof; apresenta ações ao usuário sem executá-las.",
    [3], "BLOQUEADA", G(c=False, d=False), [src(R+"QwenLM/qwen-code/main/packages/core/src/skills/bundled/stuck/SKILL.md", "73af2800", "Apache-2.0", True, "Apache-2.0 © Alibaba/QwenLM (qwen-code)")],
    [], "BLOQUEADA: shell obrigatório e específica ao produto Qwen Code; irrelevante para o stack.")

# --- github/awesome-copilot (MIT repo; commit f95f1b4c / 2026-09-08)
add("copilot-doublecheck", "Doublecheck (github/awesome-copilot)",
    "Verificação de afirmações em 3 camadas: extração de claims (self-audit), busca de fontes com URL, revisão adversarial (citações fabricadas, números sem fonte, confusão temporal, generalização); escala VERIFIED/PLAUSIBLE/UNVERIFIED/DISPUTED/FABRICATION RISK; auto-escalada em DISPUTED/FABRICATION RISK.",
    [1], "CANDIDATA", G(), [src(R+"github/awesome-copilot/main/skills/doublecheck/SKILL.md", "f95f1b4c", "MIT", True, "MIT © GitHub e contribuidores (github/awesome-copilot; LICENSE do repositório; skill sem autor/licença próprios no frontmatter)")],
    ["template em assets/ (anexar como File)"], "Candidata a MELHORIA de S1 (não Skill nova): camada 3 adversarial e a escala de rating. Camada 2 é viável no Brain via 'Search web'/'Load web pages' (correção à leitura do auditor, que assumiu ausência de web). Redundância parcial com S1 declarada.")
add("copilot-quality-playbook", "Quality Playbook (Andrew Stellman via awesome-copilot)",
    "Auditoria de qualidade em 6 fases (exploração com ≥8 hipóteses de bug, requisitos, revisão em 3 passes, spec audit com 3 auditores, reconciliação TDD, verificação). 2.739 linhas; scripts Python e execução de testes.",
    [4, 5], "BLOQUEADA", G(a=False, b=False, c=False, e=False), [src(R+"github/awesome-copilot/main/skills/quality-playbook/SKILL.md", "f95f1b4c", "Unknown", False)],
    [], "BLOQUEADA: frontmatter aponta 'Complete terms in LICENSE.txt' de github.com/andrewstellman/quality-playbook — LICENSE.txt não lido; tamanho 5,5× o limite; scripts Python e TDD executável. Claim '35% dos defeitos' sem publicação independente.")

# --- mattpocock/skills (MIT © 2026 Matt Pocock; commit 3cca18b3 / 2026-09-04)
MP = "MIT © 2026 Matt Pocock (mattpocock/skills)"
add("mattpocock-tdd", "TDD (mattpocock/skills)",
    "TDD com seams confirmados pelo usuário antes de qualquer teste, red→green em fatias verticais, proibição de testes tautológicos ('expected values must come from an independent source of truth'), refactor fora do loop.",
    [4], "BLOQUEADA", G(c=False), [src(R+"mattpocock/skills/main/skills/engineering/tdd/SKILL.md", "3cca18b3", "MIT", True, MP)],
    [], "BLOQUEADA no Brain por dependência (runner de testes, CONTEXT.md do projeto, Skill tool). Candidata para Antigravity; a regra de 'fonte independente para valores esperados' é aproveitável em S4.")
add("mattpocock-triage", "Triage (mattpocock/skills)",
    "Máquina de estados para triagem de issues/PRs: exatamente uma category (bug/enhancement) e um state (needs-triage/needs-info/ready-for-agent/ready-for-human/wontfix); ler tudo antes; verificar redundância no domínio; recomendar e aguardar aprovação; todo comentário marcado 'generated by AI during triage'.",
    [5], "CANDIDATA", G(c=True), [src(R+"mattpocock/skills/main/skills/engineering/triage/SKILL.md", "3cca18b3", "MIT", True, MP)],
    ["issue tracker configurado", "reprodução de bugs", "Skill tool grilling/domain-modeling"], "Parcial no Brain: o raciocínio e a máquina de estados são aplicáveis à triagem de tarefas do ClickUp (Brain tem tools de tarefa; escrita sob S2). Mecanismo novo em relação a S0–S4.")
add("mattpocock-wayfinder", "Wayfinder (mattpocock/skills)",
    "Planejamento por decisões, não por entregáveis: nomear o destino, mapear o frontier em largura, tickets tipados (research/prototype/grilling/task) com bloqueios nativos do tracker, uma resolução por sessão, HITL vs AFK.",
    [3], "CANDIDATA", G(c=True), [src(R+"mattpocock/skills/main/skills/engineering/wayfinder/SKILL.md", "3cca18b3", "MIT", True, MP)],
    ["gestão multi-sessão de tickets", "Skill tool"], "Parcial no Brain: o mapa é produzível como texto e o ClickUp tem dependências/bloqueios nativos (viável via MCP com S2). Único candidato da família 3 com mecanismo transplantável.")

# --- obra/superpowers (MIT © 2025 Jesse Vincent; commit b36e0829 / 2026-08-12) — fontes já incorporadas
SP = "MIT © 2025 Jesse Vincent (obra/superpowers)"
add("superpowers-systematic-debugging", "Systematic Debugging (obra/superpowers)",
    "Depuração em 4 fases: causa raiz (ler erro inteiro, reproduzir, diff recente), análise de padrões, uma hipótese por vez, implementação com teste que falha; '≥3 correções falhas → parar e questionar a arquitetura'.",
    [4, 5], "CANDIDATA", G(), [src(R+"obra/superpowers/main/skills/systematic-debugging/SKILL.md", "b36e0829", "MIT", True, SP)],
    ["git", "runner de testes"], "Incorporada em S4 (fases 1–3 e teto de 3) com atribuição. Registrada aqui como fonte autenticada.")
add("superpowers-verification-before-completion", "Verification Before Completion (obra/superpowers)",
    "Gate antes de qualquer afirmação de conclusão: identificar o comando que prova → executar fresco → ler saída completa → só então afirmar; proibido 'should/probably/seems'.",
    [1, 4], "CANDIDATA", G(), [src(R+"obra/superpowers/main/skills/verification-before-completion/SKILL.md", "b36e0829", "MIT", True, SP)],
    ["runner/linter/build"], "Incorporada em S0 e S2 (releitura pós-escrita; 'não executado' quando não há executor) com atribuição.")

# --- Módulos do Stack com proveniência resolvida (existem no Brain como subtarefas do mestre)
AO = "MIT © 2025 Addy Osmani (addyosmani/agent-skills) — LICENSE lido em 2026-09-08; AVISO AUSENTE no Stack (adicionar)"
add("q1-anti-hallucination-doubt-driven", "anti-hallucination-doubt-driven (Q1 Stack)",
    "Módulo do Stack: ciclo CLAIM → EXTRACT → DOUBT → RECONCILE → STOP (3 ciclos). Cópia próxima de addyosmani/agent-skills/doubt-driven-development (via agregador sickn33) com prefixo 'Anti-Hallucination:' e integração CLI.",
    [1], "CANDIDATA", G(a=False), [src("https://github.com/addyosmani/agent-skills/tree/main/skills/doubt-driven-development", None, "MIT", True, AO)],
    ["clickup-agent CLI", "hitl-escalate"], "Gate A falha por atribuição ausente. Ação: adicionar aviso MIT © 2025 Addy Osmani ao texto no Brain ou reescrever; consolidar em S1 (revisão cega = novo chat).", skillState="criado", taskId="z9c630jzbg", brainStatus="active")
add("q1-anti-hallucination-source-driven", "anti-hallucination-source-driven (Q1 Stack)",
    "Módulo do Stack: DETECT → FETCH → IMPLEMENT → CITE com hierarquia de fontes e flag UNVERIFIED. Cópia próxima de addyosmani/agent-skills/source-driven-development (via agregador sickn33) com 'Iron Rule' adicionada.",
    [1], "CANDIDATA", G(a=False), [src("https://github.com/addyosmani/agent-skills/tree/main/skills/source-driven-development", None, "MIT", True, AO)],
    ["git-mcp", "leitura de package.json"], "Gate A falha por atribuição ausente. Ação: adicionar aviso MIT ou reescrever; mecanismo já coberto por S1 (citar fonte oficial com versão/data).", skillState="criado", taskId="z9c630jzbk", brainStatus="active")

out = {"version": "0.2.0", "generatedAt": T, "entries": E}
p = os.path.join(os.path.dirname(__file__), "candidates-v0.2.json")
json.dump(out, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
from collections import Counter
print(f"entradas: {len(E)} | estados: {dict(Counter(e['selectionState'] for e in E))} | gravado em {p}")
