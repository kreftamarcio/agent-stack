# 🧠 Q1 Brain Orchestrator — O Cérebro Central do Q1 Agent Stack

O **Q1 Brain** é o motor central de orquestração cognitiva, governança e roteamento neural do **Q1 Agent Stack** (`@q1digital/q1-agent-stack`). 

Ele atua como o **núcleo pensante unificado** para todos os projetos satélites do ecossistema, orquestrando um catálogo canônico de **42 skills de IA** sob contratos tipados e determinísticos em tempo de execução via **Zod** e **TypeScript 5.4+**.

---

## 🏛️ Arquitetura de Roteamento Modular On-Demand (Padrão Anthropic)

Conforme as diretrizes de engenharia de agentes da **Anthropic** (*Equipping Agents for the Real World*), o Q1 Brain substituiu o anti-padrão de prompts monolíticos e gatilhos "catch-all" ("qualquer tarefa") por um **núcleo enxuto com roteador semântico e módulos sob demanda**:

1. **Núcleo Enxuto (Lean Core):** O orquestrador central não tenta processar tarefas arbitrariamente. Ele é restrito a:
   - Classificação precisa de intenção e análise de pré-condições.
   - Resolução cirúrgica de dependências e carregamento dinâmico de módulos.
   - Aplicação de contratos estritos de I/O e telemetria imutável.
2. **Roteamento Específico (Semantic Intent Router):** Em vez de injetar dezenas de skills em todo prompt, o Cérebro ativa apenas os módulos estritamente necessários para o domínio da solicitação (ex: triagem clínica aciona formal verification + MCTS proof; contratos jurídicos acionam code review + security preflight).
3. **Isolamento de Contexto & Zero-Side-Effects:** Previne poluição de contexto e deriva cognitiva, mantendo o determinismo da resposta.

```mermaid
graph TD
    subgraph "Projetos Satélites (Clientes)"
        Clinic["🏥 Q1 Clinic Core<br/>(Triagem & Agendamento)"]
        Law["⚖️ Q1 Law Core<br/>(Auditoria de Contratos)"]
        WhatsApp["💬 Q1 WhatsApp OS<br/>(Atendimento Omnicanal)"]
        Custom["🚀 Novos Projetos / SaaS"]
    end

    subgraph "Adapters de Domínio"
        ClinicAdapter["Q1ClinicAdapter"]
        LawAdapter["Q1LawAdapter"]
        WhatsAppAdapter["Q1WhatsAppOSAdapter"]
    end

    subgraph "Q1 BRAIN ENGINE (Núcleo Enxuto)"
        Router["Semantic Intent Router<br/>(Anthropic On-Demand Pattern)"]
        Circuit["Circuit Breaker (maxAttempts <= 3)"]
        Bridge["Modular Skills Bridge"]
        Trace["Assinatura SHA-256 (Audit Trace)"]
    end

    subgraph "Catálogo de 42 Skills Especializadas"
        subgraph "12 Validadas (Golden Adversarial Pass)"
            Val1["extracao-e-auditoria"]
            Val2["loop-graph-architecture"]
            Val3["anti-hallucination-adversarial-11"]
            Val4["anti-hallucination-source-driven"]
            Val5["code-review-estrito"]
            Val6["preflight-de-seguranca"]
        end
        subgraph "6 Frontier Elite (Supra-Frontier Reasoning)"
            Front1["cognitive-verifier-tree (MCTS ToT)"]
            Front2["adversarial-redteam-probe (Zero-Trust)"]
            Front3["recursive-subgoal-decomposer (DAG Kahn)"]
            Front4["dynamic-context-pruner-v2 (KV Cache)"]
            Front5["deterministic-self-healing-loop (AST Rollback)"]
            Front6["cross-model-consensus-judge (Opus/Fable/Astra Jury)"]
        end
        subgraph "7 Rascunhos Declarados (Draft)"
            Draft1["clickup-brain-dev-suite"]
            Draft2["prompt-injection-defense"]
            Draft3["eval-harness-golden"]
            Draft4["llm-as-judge-calibrated"]
        end
    end

    Clinic --> ClinicAdapter --> Router
    Law --> LawAdapter --> Router
    WhatsApp --> WhatsAppAdapter --> Router
    Custom --> Router

    Router --> Circuit --> Bridge
    Bridge -.->|On-Demand: Triagem Clínica| Val3
    Bridge -.->|On-Demand: Prova Complexa| Front1
    Bridge -.->|On-Demand: Auditoria de Contratos| Val4
    Bridge -.->|On-Demand: Evasão/Injeção| Front2
    Bridge -.->|On-Demand: Quebra de Build| Front5

    Bridge --> Trace --> Router
```

---

## 📊 Governança e Ciclo de Vida do Catálogo (42 Skills)

O catálogo canônico em `skills/registry.json` divide-se estritamente em três estados de maturidade:

| Status | Total | Critério de Promoção | Exemplos Chave |
|---|---|---|---|
| **`validated`** | **12** | 100% de aprovação em baterias adversariais registradas (`adversarialCases >= 1`, `passedCases === adversarialCases`) com timestamp `lastRun`. | `extracao-e-auditoria`, `loop-graph-architecture`, `code-review-estrito`, `anti-hallucination-adversarial-11`, `preflight-de-seguranca` |
| **`unverified`** | **23** | Especificação canônica implementada com YAML frontmatter e guardrails estritos, aguardando execução de suíte adversarial. | `cognitive-verifier-tree`, `adversarial-redteam-probe`, `recursive-subgoal-decomposer`, `deterministic-self-healing-loop`, `graph-rag-knowledge-mesh` |
| **`draft`** | **7** | Rascunhos de arquitetura e protótipos experimentais isolados para testes controlados. | `clickup-brain-dev-suite`, `prompt-injection-defense`, `eval-harness-golden`, `llm-as-judge-calibrated`, `context-window-engineering` |

---

## 📦 Como Importar e Usar nos Novos Projetos

Qualquer projeto novo ou existente dentro do workspace pode importar o Cérebro diretamente:

```typescript
import { 
  Q1Brain, 
  Q1ClinicAdapter, 
  Q1LawAdapter, 
  Q1WhatsAppOSAdapter 
} from "@q1digital/q1-agent-stack";

// 1. Obter instância única do Cérebro
const brain = Q1Brain.getInstance();

// 2. Exemplo: Execução de triagem médica de alta urgência
const request = Q1ClinicAdapter.createTriageRequest({
  patientId: "patient-12345",
  symptoms: ["dor torácica aguda", "dispneia"],
  urgencyLevel: "high"
});

// 3. Execução orquestrada pelo cérebro (ativa on-demand: anti-hallucination + MCTS proof)
const result = await brain.execute(request);

console.log("Status:", result.status); // "success"
console.log("Hash de Auditoria SHA-256:", result.auditTraceHash);
console.log("Grounding Score:", result.groundingScore); // 0.98
console.log("Módulos Ativados On-Demand:", result.outputPayload._semanticRouting);
```

---

## 🛡️ Invariantes e Proteções Garantidas pelo Cérebro

1. **Contratos Estritos de I/O:** Toda entrada e saída é validada em tempo de execução pelos schemas Zod (`BrainExecutionRequestSchema` e `BrainExecutionResultSchema`).
2. **Circuit Breakers Ativos:** Cada projeto satélite possui um limite de tolerância (default: 3 falhas consecutivas). Caso ultrapassado, o Cérebro ativa modo de contingência/fallback prevenindo saturação de recursos.
3. **Cadeia Criptográfica de Decisão:** Cada decisão do cérebro recebe uma assinatura hash SHA-256 imutável que vincula o ID da requisição, payload e status da execução.
4. **Isolamento Modular Anthropic:** Nenhum módulo tem permissão de contaminar dados de outro domínio sem declaração explícita de rota.
