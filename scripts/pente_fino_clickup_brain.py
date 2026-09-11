#!/usr/bin/env python3
"""
pente_fino_clickup_brain.py
Executa a varredura e calibração cirúrgica de todas as skills no ClickUp Brain:
1. Mapeia e atualiza o Category de todas as 64 subtasks de z9c630jzba.
2. Atualiza a descrição de z9c630jzba com o Master Calibration Protocol para Claude Opus 5.
3. Cria/sincroniza os 13 Hubs restantes na lista 901819647177 com Category e Summary.
4. Sincroniza o Doc Mestre 2kzn1z2c-2938 / 2kzn1z2c-1698.
"""

import urllib.request
import urllib.error
import json
import os
import sys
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

# Mapeamento semântico cirúrgico das 64 subtasks
SUBTASK_CATEGORY_MAP = {
    # GitHub Suite
    "z9c630jzda": 4,   # GitHub Triage -> 📥 Triage & Routing
    "z9c630jzd9": 7,   # GitHub Supply Chain -> 💻 Code & Development
    "z9c630jzd8": 3,   # GitHub Release Readiness -> ⚙️ Workflow & Automation
    "z9c630jzd7": 7,   # GitHub Repository Security -> 💻 Code & Development
    "z9c630jzd6": 7,   # GitHub PR Investigation -> 💻 Code & Development
    "z9c630jzd5": 7,   # GitHub Management -> 💻 Code & Development
    "z9c630jzd4": 2,   # GitHub Governance Portfolio -> 📋 Reporting & Updates
    "z9c630jzd3": 3,   # GitHub Actions Diagnostics -> ⚙️ Workflow & Automation
    # TACOCLIP & Media Intelligence
    "z9c630jzd1": 17,  # TACOCLIP Territorio -> 🔬 Research & Intelligence
    "z9c630jzcz": 17,  # Tacoclip -> 🔬 Research & Intelligence
    "z9c630jzcy": 17,  # TACOCLIP Eval -> 🔬 Research & Intelligence
    "z9c630jzcu": 17,  # TACOCLIP Apuracao -> 🔬 Research & Intelligence
    "z9c630jzcv": 0,   # TACOCLIP Editor -> ✍️ Writing & Copy
    # Security & DevSecOps
    "z9c630jzd0": 3,   # Tool Use Guardrails -> ⚙️ Workflow & Automation
    "z9c630jzcq": 7,   # Prompt Injection Defense -> 💻 Code & Development
    "z9c630jzcn": 17,  # PII Guard LGPD -> 🔬 Research & Intelligence
    "z9c630jzcp": 7,   # Preflight de Seguranca -> 💻 Code & Development
    "z9c630jzc2": 7,   # Formal Verification State Guard -> 💻 Code & Development
    "z9c630jzbd": 7,   # Adversarial Redteam Probe -> 💻 Code & Development
    "z9c630jzbc": 7,   # Agent Supply Chain Security -> 💻 Code & Development
    # Workflows, CI & Automation
    "z9c630jzcx": 3,   # Self Healing CI Remediation -> ⚙️ Workflow & Automation
    "z9c630jzcm": 3,   # N8N MCP Agentic Bridge -> ⚙️ Workflow & Automation
    "z9c630jzck": 3,   # N8N Deterministic Workflow Guard -> ⚙️ Workflow & Automation
    "z9c630jzbv": 3,   # Deterministic Self Healing Loop -> ⚙️ Workflow & Automation
    "z9c630jzbu": 3,   # Distributed Saga Resilience -> ⚙️ Workflow & Automation
    "z9c630jzbr": 3,   # DAG Orchestrator Loop Gating -> ⚙️ Workflow & Automation
    # Instagram Automation Engine
    "z9c630jzcc": 20,  # Instagram Moderation Sentinel -> 🛟 Support & Success
    "z9c630jzcb": 8,   # Instagram Messaging Handler -> 💬 Communication & Email
    "z9c630jzca": 14,  # InstaAntigravity Automation Engine -> 📢 Marketing & Growth
    "z9c630jzc9": 0,   # Instagram Creator Assistant -> ✍️ Writing & Copy
    "z9c630jzc8": 9,   # Instagram Analytics Advisor -> 📊 Data & Analytics
    # Data, MLOps, Memory & Context
    "z9c630jzcw": 13,  # Semantic Memory Router -> 📚 Knowledge & Memory
    "z9c630jzch": 9,   # MLOps Feature Pipeline Guard -> 📊 Data & Analytics
    "z9c630jzcg": 9,   # LLM Observability Tracing -> 📊 Data & Analytics
    "z9c630jzce": 11,  # LLM Cost Engineering -> 🏦 Finance & Operations
    "z9c630jzc7": 9,   # Extracao e Auditoria -> 📊 Data & Analytics
    "z9c630jzc6": 13,  # Graph RAG Knowledge Mesh -> 📚 Knowledge & Memory
    "z9c630jzc0": 13,  # Dynamic Context Pruner V2 -> 📚 Knowledge & Memory
    "z9c630jzbx": 13,  # Context Window Engineering -> 📚 Knowledge & Memory
    "z9c630jzbw": 3,   # Distributed Rate Mesh -> ⚙️ Workflow & Automation
    "z9c630jzbj": 13,  # Anti-Hallucination Memory Anchor -> 📚 Knowledge & Memory
    # Frontier Agents & Reasoning
    "z9c630jzct": 7,   # Review de Arquitetura -> 💻 Code & Development
    "z9c630jzcr": 15,  # Recursive Subgoal Decomposer -> 🗺️ Planning & Strategy
    "z9c630jzcj": 15,  # Multi Agent Swarm Orchestrator -> 🗺️ Planning & Strategy
    "z9c630jzcf": 7,   # Loop Graph Architecture -> 💻 Code & Development
    "z9c630jzc4": 7,   # Global Engineering Canon -> 💻 Code & Development
    "z9c630jzc3": 15,  # Frontier Agent Operating Principles -> 🗺️ Planning & Strategy
    "z9c630jzbz": 15,  # Cognitive Verifier Tree -> 🗺️ Planning & Strategy
    "z9c630jzby": 15,  # Decision Algorithms Founders -> 🗺️ Planning & Strategy
    "z9c630jzbn": 15,  # Brain Ensemble Maximizer -> 🗺️ Planning & Strategy
    "z9c630jzbq": 7,   # Code Review Estrito -> 💻 Code & Development
    "z9c630jzbe": 7,   # Agentic Coding Workflow -> 💻 Code & Development
    # Quality & Evals
    "z9c630jzd2": 7,   # Authenticated Eval Preflight -> 💻 Code & Development
    "z9c630jzcd": 17,  # LLM as Judge Calibrated -> 🔬 Research & Intelligence
    "z9c630jzc5": 17,  # Evals de Prompt e RAG -> 🔬 Research & Intelligence
    "z9c630jzc1": 7,   # Eval Harness Golden -> 💻 Code & Development
    "z9c630jzbt": 17,  # Cross Model Consensus Judge -> 🔬 Research & Intelligence
    # Anti-Hallucination & Grounding
    "z9c630jzbp": 3,   # ClickUp Brain Dev Suite -> ⚙️ Workflow & Automation
    "z9c630jzbm": 17,  # Anti-Hallucination Provider Playbook -> 🔬 Research & Intelligence
    "z9c630jzbk": 7,   # Anti-Hallucination Source Driven -> 💻 Code & Development
    "z9c630jzbh": 17,  # Anti-Hallucination Adversarial 11 -> 🔬 Research & Intelligence
    "z9c630jzbg": 17,  # Anti-Hallucination Doubt Driven -> 🔬 Research & Intelligence
    "z9c630jzbf": 7,   # Anti-Hallucination Structured Output -> 💻 Code & Development
    "z9c630jzbb": 17,  # Anti-Hallucination ClickUp Brain -> 🔬 Research & Intelligence
}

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
        print(f"Erro ao atualizar campo {field_id} na tarefa {task_id}: {e}")
        return False

def update_subtasks():
    print(f"=== ATUALIZANDO CATEGORIA DAS {len(SUBTASK_CATEGORY_MAP)} SUBTASKS NO CLICKUP ===")
    success_count = 0
    for task_id, cat_idx in SUBTASK_CATEGORY_MAP.items():
        if set_field(task_id, FIELD_CAT, cat_idx):
            success_count += 1
            print(f"  [OK] Task {task_id} -> Category index {cat_idx}")
        else:
            print(f"  [FAIL] Task {task_id}")
        time.sleep(0.1)
    print(f"Sucesso: {success_count}/{len(SUBTASK_CATEGORY_MAP)} subtasks categorizadas.")

if __name__ == "__main__":
    update_subtasks()
