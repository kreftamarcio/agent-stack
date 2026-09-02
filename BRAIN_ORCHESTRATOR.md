# 🧠 Q1 Brain Orchestrator — O Cérebro Central do Q1 Agent Stack

O **Q1 Brain** é o motor central de orquestração cognitiva, governança e roteamento neural do **Q1 Agent Stack** (`@q1digital/q1-agent-stack`). 

Ele foi projetado para atuar como o **núcleo pensante** para todos os projetos satélites do ecossistema, unificando as 20 skills auditadas de IA sob contratos tipados e determinísticos em tempo de execução via **Zod** e **TypeScript 5.4+**.

---

## 🏛️ Arquitetura de Conexão Neural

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

    subgraph "Q1 BRAIN ENGINE (Cérebro Central)"
        Router["Neural Router & Circuit Breaker"]
        Bridge["Skills & Knowledge Bridge"]
        Trace["Hash de Rastreabilidade (SHA-256)"]
    end

    subgraph "20 Skills Auditadas de IA"
        Skill1["loop-graph-architecture"]
        Skill2["anti-hallucination-adversarial-11"]
        Skill3["multi-agent-swarm-orchestrator"]
        Skill4["mlops-feature-pipeline-guard"]
        Skill5["agent-supply-chain-security"]
        Skill6["instaantigravity-automation-engine"]
    end

    Clinic --> ClinicAdapter --> Router
    Law --> LawAdapter --> Router
    WhatsApp --> WhatsAppAdapter --> Router
    Custom --> Router

    Router --> Bridge
    Bridge --> Skill1
    Bridge --> Skill2
    Bridge --> Skill3
    Bridge --> Skill4
    Bridge --> Skill5
    Bridge --> Skill6

    Bridge --> Trace --> Router
```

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

// 2. Exemplo: Execução de triagem médica da Q1 Clinic
const request = Q1ClinicAdapter.createTriageRequest({
  patientId: "patient-12345",
  symptoms: ["febre alta", "dor torácica"],
  urgencyLevel: "high"
});

// 3. Execução orquestrada pelo cérebro
const result = await brain.execute(request);

console.log("Status:", result.status); // "success"
console.log("Hash de Auditoria SHA-256:", result.auditTraceHash);
console.log("Grounding Score:", result.groundingScore); // 0.98
console.log("Payload Enriquecido:", result.outputPayload);
```

---

## 🛡️ Invariantes e Proteções Garantidas pelo Cérebro

1. **Contratos Estritos de I/O:** Toda entrada e saída é validada em tempo de execução pelos schemas Zod (`BrainExecutionRequestSchema` e `BrainExecutionResultSchema`).
2. **Circuit Breakers Ativos:** Cada projeto satélite possui um limite de tolerância (default: 3 falhas consecutivas). Caso ultrapassado, o Cérebro ativa modo de contingência/fallback prevenindo saturação de recursos.
3. **Cadeia Criptográfica de Decisão:** Cada decisão do cérebro recebe uma assinatura hash SHA-256 imutável que vincula o ID da requisição, payload e status da execução.
4. **Resiliência Multi-Agente:** Se um nó falhar, o loop determinístico aciona a próxima heurística registrada pelas skills sem interrupção do sistema host.
