#!/usr/bin/env python3
"""
create_clickup_hubs.py
Cria os 13 Hubs Particionados como AI Skills na lista do ClickUp (901819647177).
Cada Hub recebe:
- Nome formal canônico
- Category index mapeada
- Summary detalhado
- Markdown description extraído do respectivo SKILL.md
- Status: active
"""

import urllib.request
import urllib.error
import json
import os
import time

def get_token():
    token = os.environ.get('CLICKUP_API_KEY')
    if not token:
        env_path = os.path.join(os.path.dirname(__file__), '..', '.env')
        if os.path.exists(env_path):
            with open(env_path) as f:
                for line in f:
                    if line.startswith('CLICKUP_API_KEY='):
                        token = line.strip().split('=', 1)[1].strip('\"\'')
                        break
    if not token:
        raise ValueError("CLICKUP_API_KEY não encontrada.")
    return token

TOKEN = get_token()
FIELD_CAT = "e91c4cb7-202d-4b73-8381-ed33b3f17374"
FIELD_SUM = "b9c2cbb9-69c7-4335-b632-0eea55391f9b"
LIST_ID = "901819647177"
REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))

HUBS = [
    {
        "id": "q1-agents-autonomous",
        "name": "Q1 Hub: Agentes Autônomos, Swarms & ReAct",
        "cat": 15,  # 🗺️ Planning & Strategy
        "summary": "Hub de agentes autônomos, personas cognitivas, engenharia de prompts avançada e algoritmos de decisão ReAct/Swarm. Cobre 280 skills especializadas sob contratos Zod."
    },
    {
        "id": "q1-agents-software-eng",
        "name": "Q1 Hub: Engenharia de Software, Arquitetura & Full-Stack",
        "cat": 7,   # 💻 Code & Development
        "summary": "Hub de habilidades de desenvolvimento de software, arquitetura de sistemas, engenharia de código full-stack e refatoração. Cobre 280 skills especializadas sob contratos Zod."
    },
    {
        "id": "q1-agents-cognitive-tools",
        "name": "Q1 Hub: Ferramentas Cognitivas & Resolução Complexa",
        "cat": 17,  # 🔬 Research & Intelligence
        "summary": "Hub de ferramentas cognitivas, resolução de problemas complexos, árvores de pensamento e personas de produto. Cobre 276 skills especializadas sob contratos Zod."
    },
    {
        "id": "q1-automation-workflows-1",
        "name": "Q1 Hub: Automações Orientadas a Eventos, Filas & Schedulers",
        "cat": 3,   # ⚙️ Workflow & Automation
        "summary": "Hub de automações orientadas a eventos, agendadores, cron jobs, filas de execução e background workers. Cobre 310 skills especializadas sob contratos Zod."
    },
    {
        "id": "q1-automation-workflows-2",
        "name": "Q1 Hub: Integrações de APIs, Webhooks & Pontes MCP",
        "cat": 3,   # ⚙️ Workflow & Automation
        "summary": "Hub de automações de integração via API, conectores de terceiros, webhooks determinísticos e pontes MCP. Cobre 310 skills especializadas sob contratos Zod."
    },
    {
        "id": "q1-automation-scraping-etl",
        "name": "Q1 Hub: Web Scraping, Crawlers & Pipelines ETL",
        "cat": 9,   # 📊 Data & Analytics
        "summary": "Hub de extração de dados da web, crawlers resilientes, parsing de documentos (PDF, DOCX, HTML) e pipelines de extração. Cobre 310 skills especializadas sob contratos Zod."
    },
    {
        "id": "q1-automation-devops-infra",
        "name": "Q1 Hub: CI/CD, Cloud Deploy & Automação DevOps",
        "cat": 3,   # ⚙️ Workflow & Automation
        "summary": "Hub de automações para pipelines de CI/CD, scripts bash/powershell, deploy em nuvem e automação operacional. Cobre 294 skills especializadas sob contratos Zod."
    },
    {
        "id": "q1-design-frontend-ui",
        "name": "Q1 Hub: Design Systems, Tailwind, UI & Frontend",
        "cat": 10,  # 🖼️ Design & Prototyping
        "summary": "Hub de design systems, componentes modernos de interface (Tailwind, Shadcn, CSS), responsividade e acessibilidade (a11y). Cobre 290 skills especializadas sob contratos Zod."
    },
    {
        "id": "q1-design-creative-motion",
        "name": "Q1 Hub: Animações, Motion, SVG & Gráficos Interativos",
        "cat": 10,  # 🖼️ Design & Prototyping
        "summary": "Hub de animações, micro-interações, gráficos vetoriais (SVG), canvas, design visual e multimídia. Cobre 290 skills especializadas sob contratos Zod."
    },
    {
        "id": "q1-quality-testing-ci",
        "name": "Q1 Hub: Testes Automatizados, TDD & Quality Gates",
        "cat": 7,   # 💻 Code & Development
        "summary": "Hub de testes automatizados (unitários, integração, E2E com Playwright/Vitest), TDD, code review e quality gates. Cobre 296 skills especializadas sob contratos Zod."
    },
    {
        "id": "q1-security-governance",
        "name": "Q1 Hub: DevSecOps, STRIDE, Auditoria & LGPD/GDPR",
        "cat": 7,   # 💻 Code & Development
        "summary": "Hub de segurança de aplicações, modelagem de ameaças STRIDE, conformidade LGPD/GDPR, firewall de supply-chain e auditoria. Cobre 176 skills especializadas sob contratos Zod."
    },
    {
        "id": "q1-data-mlops-engineering",
        "name": "Q1 Hub: Engenharia de Dados, SQL & Pipelines MLOps",
        "cat": 9,   # 📊 Data & Analytics
        "summary": "Hub de engenharia de dados, otimização de consultas SQL, modelagem de banco de dados, Delta Lake e pipelines MLOps. Cobre 248 skills especializadas sob contratos Zod."
    },
    {
        "id": "q1-context-integrations-mesh",
        "name": "Q1 Hub: Knowledge Graphs & Malha de Contexto",
        "cat": 13,  # 📚 Knowledge & Memory
        "summary": "Hub de ancoragem de memória de contexto, Knowledge Graphs, conectores de comunicação corporativa (Slack, ClickUp, GitLab). Cobre 283 skills especializadas sob contratos Zod."
    }
]

def get_existing_tasks():
    url = f"https://api.clickup.com/api/v2/list/{LIST_ID}/task?include_closed=true&subtasks=true"
    req = urllib.request.Request(url, headers={"Authorization": TOKEN})
    with urllib.request.urlopen(req) as resp:
        data = json.load(resp)
    return {t.get("name"): t.get("id") for t in data.get("tasks", [])}

def set_field(task_id, field_id, value):
    url = f"https://api.clickup.com/api/v2/task/{task_id}/field/{field_id}"
    payload = json.dumps({"value": value}).encode("utf-8")
    req = urllib.request.Request(url, data=payload, headers={
        "Authorization": TOKEN,
        "Content-Type": "application/json"
    }, method="POST")
    try:
        with urllib.request.urlopen(req) as resp:
            return resp.status == 200
    except Exception as e:
        print(f"  [ERRO FIELD] {task_id} {field_id}: {e}")
        return False

def create_or_update_hub(hub, existing_tasks):
    skill_md_path = os.path.join(REPO_ROOT, ".agents", "skills", hub["id"], "SKILL.md")
    desc = ""
    if os.path.exists(skill_md_path):
        with open(skill_md_path, "r", encoding="utf-8") as f:
            desc = f.read()

    name = hub["name"]
    task_id = existing_tasks.get(name)

    if task_id:
        print(f"-> Atualizando Hub existente: {name} (ID: {task_id})")
        url = f"https://api.clickup.com/api/v2/task/{task_id}"
        payload = json.dumps({
            "markdown_description": desc,
            "status": "active"
        }).encode("utf-8")
        req = urllib.request.Request(url, data=payload, headers={
            "Authorization": TOKEN,
            "Content-Type": "application/json"
        }, method="PUT")
        with urllib.request.urlopen(req) as resp:
            pass
    else:
        print(f"-> Criando novo Hub: {name}")
        url = f"https://api.clickup.com/api/v2/list/{LIST_ID}/task"
        payload = json.dumps({
            "name": name,
            "markdown_description": desc,
            "status": "active"
        }).encode("utf-8")
        req = urllib.request.Request(url, data=payload, headers={
            "Authorization": TOKEN,
            "Content-Type": "application/json"
        }, method="POST")
        with urllib.request.urlopen(req) as resp:
            res_data = json.load(resp)
            task_id = res_data.get("id")

    # Set Category and Summary
    if task_id:
        set_field(task_id, FIELD_CAT, hub["cat"])
        set_field(task_id, FIELD_SUM, hub["summary"])
        print(f"  [OK] {name} configurado com sucesso (ID: {task_id}, Cat: {hub['cat']})")
    time.sleep(0.2)

def main():
    print("=== SINCRONIZANDO OS 13 HUBS DO Q1 AGENT STACK NO CLICKUP BRAIN ===")
    existing = get_existing_tasks()
    for hub in HUBS:
        create_or_update_hub(hub, existing)
    print("=== TODOS OS 13 HUBS CRIADOS E CONFIGURADOS COM SUCESSO! ===")

if __name__ == "__main__":
    main()
