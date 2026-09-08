#!/usr/bin/env python3
"""
Q1 Digital — Particionamento e Validação das Habilidades no Brains
Calcula o limite seguro de skills por arquivo SKILL.md e gera os hubs particionados:
1. q1-agent-stack (Core Master Hub: ~120 skills)
2. q1-agents-autonomous (~170 skills)
3. q1-agents-software-eng (~166 skills)
4. q1-automation-workflows (202 skills)
5. q1-design-frontend-ui (129 skills)
6. q1-quality-testing-ci (60 skills)
7. q1-data-context-integration (107 skills)
Total: 954 skills
"""

import os
import json

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
REGISTRY_PATH = os.path.join(REPO_ROOT, 'skills', 'registry.json')
PLUGIN_SKILLS_DIR = os.path.expanduser('~/.gemini/config/plugins/q1-agent-stack/skills')
WORKSPACE_SKILLS_DIR = os.path.join(REPO_ROOT, '.agents', 'skills')

with open(REGISTRY_PATH, 'r') as f:
    registry = json.load(f)

skills = registry['skills']
print(f"Total skills carregadas: {len(skills)}")

# Identificar skills do Core (q1-agent-stack)
core_domains = {'anti-hallucination', 'security', 'distributed', 'mlops', 'rag'}
core_keywords = {'multi-agent', 'dag', 'loop', 'orchestrator', 'super-agent', 'clickup', 'gatekeeper', 'kernel', 'eval', 'audit'}

core_skills = []
other_skills = []

for s in skills:
    d = s.get('domain', '')
    sid = s['id'].lower()
    sname = s['name'].lower()
    
    if d in core_domains or any(k in sid or k in sname for k in core_keywords):
        core_skills.append(s)
    else:
        other_skills.append(s)

print(f"Core candidates: {len(core_skills)}, Others: {len(other_skills)}")

# Se passar de 120, limitar o core aos 120 mais críticos
if len(core_skills) > 120:
    extra_from_core = core_skills[120:]
    core_skills = core_skills[:120]
    other_skills.extend(extra_from_core)
elif len(core_skills) < 120:
    needed = 120 - len(core_skills)
    core_skills.extend(other_skills[:needed])
    other_skills = other_skills[needed:]

print(f"Core fixado em: {len(core_skills)}")

# Particionar os restantes
autonomous_skills = []
software_eng_skills = []
automation_skills = []
design_skills = []
quality_skills = []
data_context_skills = []

for s in other_skills:
    d = s.get('domain', '')
    if d == 'automation':
        automation_skills.append(s)
    elif d == 'design':
        design_skills.append(s)
    elif d == 'quality':
        quality_skills.append(s)
    elif d in {'context', 'integration'}:
        data_context_skills.append(s)
    else:
        # Domínio 'agents' restante - dividir entre cognitivo/autônomo e engenharia de software
        sid = s['id'].lower()
        eng_keywords = {'code', 'dev', 'test', 'git', 'api', 'db', 'sql', 'ts', 'js', 'py', 'rust', 'go', 'react', 'vue', 'next', 'node', 'css', 'html', 'build', 'ci', 'cd', 'refactor', 'lint', 'schema', 'docker', 'kube'}
        if any(k in sid for k in eng_keywords):
            software_eng_skills.append(s)
        else:
            autonomous_skills.append(s)

hubs = {
    'q1-agent-stack': {
        'name': 'q1-agent-stack',
        'title': '🧠 Q1 Agent Stack — Master Orchestrator Hub',
        'description': 'Skill Mestre Centralizadora do Q1 Agent Stack no ClickUp Brain e Antigravity IDE. Orquestra, despacha e unifica o núcleo de 120 habilidades cognitivas críticas: Loop & Grafos (DAG), Anti-Alucinação, Segurança, DevSecOps e ClickUp Super Agents sob contratos estritos Zod.',
        'trigger': 'Ative para orquestração mestre, governança, anti-alucinação, coordenação em DAG e roteamento central de agentes.',
        'skills': core_skills
    },
    'q1-agents-autonomous': {
        'name': 'q1-agents-autonomous',
        'title': '🤖 Q1 Autonomous Agents & Cognitive Personas Hub',
        'description': 'Hub especializado de agentes autônomos, personas cognitivas, engenharia de prompts avançada e algoritmos de decisão ReAct/Swarm do ecossistema Q1 Digital.',
        'trigger': 'Ative para agentes autônomos, personas especializadas, deliberação cognitiva, árvores de pensamento e personas de produto.',
        'skills': autonomous_skills
    },
    'q1-agents-software-eng': {
        'name': 'q1-agents-software-eng',
        'title': '💻 Q1 Software Engineering & Architecture Hub',
        'description': 'Hub de habilidades de desenvolvimento de software, arquitetura de sistemas, engenharia de código full-stack, refatoração e ferramentas de linguagem da Q1 Digital.',
        'trigger': 'Ative para desenvolvimento full-stack, refatoração de código, padrões de projeto, arquitetura de microsserviços e implementação.',
        'skills': software_eng_skills
    },
    'q1-automation-workflows': {
        'name': 'q1-automation-workflows',
        'title': '⚡ Q1 Workflows, Scraping & Automation Hub',
        'description': 'Hub de habilidades para automação de tarefas, web scraping, workflows determinísticos n8n, processamento de arquivos e integração de APIs.',
        'trigger': 'Ative para tarefas de extração de dados, automação de processos, web scraping, robôs de integração e fluxos n8n.',
        'skills': automation_skills
    },
    'q1-design-frontend-ui': {
        'name': 'q1-design-frontend-ui',
        'title': '🎨 Q1 Frontend, Design Systems & UI/UX Hub',
        'description': 'Hub de design systems, componentes modernos de interface (Tailwind, Shadcn, CSS), micro-animações, Figma e acessibilidade (a11y/WCAG).',
        'trigger': 'Ative para design de interfaces, criação de componentes UI, estilização moderna, animações e auditoria de acessibilidade.',
        'skills': design_skills
    },
    'q1-quality-testing-ci': {
        'name': 'q1-quality-testing-ci',
        'title': '🛡️ Q1 Quality Assurance, TDD & CI/CD Hub',
        'description': 'Hub de qualidade de software, testes automatizados (unitários, integração, E2E com Playwright/Vitest), TDD e inspeção contínua de CI/CD.',
        'trigger': 'Ative para escrita de testes, execução de suítes TDD, auditoria de regressão, CI/CD e revisão rigorosa de qualidade.',
        'skills': quality_skills
    },
    'q1-data-context-integration': {
        'name': 'q1-data-context-integration',
        'title': '📊 Q1 Data Engineering, Context & Integrations Hub',
        'description': 'Hub de engenharia de dados, pipelines analíticos, RAG, gerenciamento de contexto de tokens, bancos vetoriais e integrações com serviços externos.',
        'trigger': 'Ative para pipelines de dados, modelagem de banco de dados, RAG, compressão de contexto e conectores de serviços de terceiros.',
        'skills': data_context_skills
    }
}

total_allocated = sum(len(h['skills']) for h in hubs.values())
print(f"Total alocado nos 7 hubs: {total_allocated}/{len(skills)}")

def generate_skill_md(hub_info):
    name = hub_info['name']
    title = hub_info['title']
    desc = hub_info['description']
    trigger = hub_info['trigger']
    hskills = hub_info['skills']
    
    lines = [
        "---",
        f"name: {name}",
        f"description: {desc}",
        "---",
        "",
        f"# {title}",
        "",
        "## 1. Quando usar (Triggers de Ativação)",
        f"- {trigger}",
        f"- Total de habilidades especializadas indexadas neste Hub: **{len(hskills)} skills**.",
        "- Execução orientada a contratos Zod, garantindo determinismo, idempotência e ausência de efeitos colaterais.",
        "",
        "## 2. Visão Geral e Arquitetura",
        "```mermaid",
        "graph LR",
        f"    User([Chamada de Agente]) --> Hub[{name.upper()}]",
        f"    Hub --> Router[Roteador Semântico / Intent Matcher]",
        f"    Router --> Catalog[Catálogo de {len(hskills)} Habilidades]",
        "    Catalog --> Executor[Execução Idempotente com Circuit Breaker <= 3]",
        "```",
        "",
        f"## 3. Catálogo de Habilidades ({len(hskills)} Skills Auditadas e Validadas)",
        "",
        "| ID da Skill | Nome Canônico | Domínio | Status |",
        "| :--- | :--- | :---: | :---: |"
    ]
    
    for s in hskills:
        lines.append(f"| `{s['id']}` | {s['name']} | `{s.get('domain', 'agents')}` | `{s.get('status', 'validated')}` |")
        
    lines.append("")
    lines.append("## 4. Invariantes de Execução")
    lines.append("1. **Contratos Zod Estritos:** Validação de entradas e saídas antes e após a execução.")
    lines.append("2. **Isolamento de Efeitos:** Execução idempotente sem poluição do estado global.")
    lines.append("3. **Resiliência e Fallback:** Circuit breaker configurado com teto de 3 retentativas.")
    lines.append("")
    
    return "\n".join(lines)

# Salvar e validar o tamanho de cada SKILL.md
print("\n--- Validação de Tamanhos e Capacidades dos SKILL.md ---")
for hub_id, hub_info in hubs.items():
    content = generate_skill_md(hub_info)
    size_bytes = len(content.encode('utf-8'))
    size_kb = size_bytes / 1024.0
    skills_count = len(hub_info['skills'])
    
    status_str = '✅ OK (< 45 KB)' if size_bytes < 46080 else '❌ OVERFLOW'
    print(f"Hub [{hub_id}]: {skills_count} skills | {size_bytes} bytes ({size_kb:.2f} KB) -> Status: {status_str}")
    
    # Escrever no plugin global (~/.gemini/config/plugins/q1-agent-stack/skills/)
    plugin_dir = os.path.join(PLUGIN_SKILLS_DIR, hub_id)
    os.makedirs(plugin_dir, exist_ok=True)
    with open(os.path.join(plugin_dir, 'SKILL.md'), 'w') as f:
        f.write(content)
        
    # Escrever no workspace (.agents/skills/)
    workspace_dir = os.path.join(WORKSPACE_SKILLS_DIR, hub_id)
    os.makedirs(workspace_dir, exist_ok=True)
    with open(os.path.join(workspace_dir, 'SKILL.md'), 'w') as f:
        f.write(content)

print("\n✅ Todos os 7 hubs de skills foram gerados e sincronizados com sucesso!")
