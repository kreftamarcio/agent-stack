# 🧠 Q1 Brain Orchestrator — Núcleo de Orquestração do Q1 Agent Stack

O **Q1 Brain** é o motor de orquestração e roteamento do **Q1 Agent Stack** (`@q1digital/q1-agent-stack`).

Ele roteia, por intenção, o catálogo de skills registradas em `skills/registry.json` sob contratos tipados em tempo de execução com **Zod** e **TypeScript 5.4+**.

> **Escopo declarado:** este motor é um projeto deste repositório. Ele não descreve nem altera o funcionamento interno do ClickUp Brain. O número de skills e o status de cada uma vêm de `skills/registry.json`; não replique contagens neste documento sem conferir o arquivo.

---

## 🏛️ Roteamento modular sob demanda

Seguindo as diretrizes públicas da Anthropic sobre Agent Skills (*Equipping agents for the real world*), o núcleo evita o gatilho "catch-all" e carrega apenas o módulo pertinente:

1. **Núcleo enxuto:** classificação de intenção, avaliação de pré-condição, resolução de dependência e aplicação de contrato de I/O.
2. **Roteador por intenção:** em vez de injetar dezenas de skills em todo prompt, ativa os módulos do domínio da solicitação (triagem clínica aciona verificação de estado; contrato jurídico aciona revisão e preflight).
3. **Isolamento de contexto:** evita poluição de contexto entre domínios distintos.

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
        Router["Roteador por Intenção"]
        Circuit["Circuit Breaker (maxAttempts <= 3)"]
        Bridge["Skills Bridge (marcadores de política)"]
        Trace["Trilha SHA-256 (Audit Trace)"]
    end

    subgraph "Catálogo de Skills (fonte: skills/registry.json)"
        Reg1["extracao-e-auditoria"]
        Reg2["loop-graph-architecture"]
        Reg3["anti-hallucination-adversarial-11"]
        Reg4["anti-hallucination-source-driven"]
        Reg5["code-review-estrito"]
        Reg6["preflight-de-seguranca"]
        Reg7["cognitive-verifier-tree"]
        Reg8["adversarial-redteam-probe"]
        Reg9["deterministic-self-healing-loop"]
    end

    Clinic --> ClinicAdapter --> Router
    Law --> LawAdapter --> Router
    WhatsApp --> WhatsAppAdapter --> Router
    Custom --> Router

    Router --> Circuit --> Bridge
    Bridge -.->|Triagem clínica| Reg3
    Bridge -.->|Prova complexa| Reg7
    Bridge -.->|Auditoria de contratos| Reg4
    Bridge -.->|Payload não confiável| Reg8
    Bridge -.->|Quebra de build| Reg9

    Bridge --> Trace --> Router
```

---

## 📊 Governança e ciclo de vida do catálogo

`skills/registry.json` é a fonte do status. Os estados são gravados por `scripts/execute_skill_validation_battery.ts` e significam exatamente isto:

| Status | Significado | O que NÃO significa |
|---|---|---|
| `structurally-verified` | Manifest conforme o schema, `SKILL.md` presente e não vazio, hook registrado e política com efeito observável no payload, trilha de auditoria emitida. | Não significa que o comportamento descrito no `SKILL.md` foi provado. |
| `failing` | Algum caso do escopo estrutural reprovou. Corrigir antes de usar em produção. | — |
| `behaviorProven: false` | Nenhuma execução provou o comportamento da skill. É o valor padrão e permanece assim até existir evidência citável. | Não é sinônimo de defeito: é ausência de prova. |

Cada entrada registra `pendingBehaviorChecks`, com os comportamentos prometidos que nenhum teste executa ainda. Ausência de achado significa apenas que os critérios aplicados nada encontraram no escopo declarado.

---

## 📦 Como importar e usar

```typescript
import {
  Q1Brain,
  Q1ClinicAdapter,
  Q1LawAdapter,
  Q1WhatsAppOSAdapter
} from "@q1digital/q1-agent-stack";

// 1. Instância única do orquestrador
const brain = Q1Brain.getInstance();

// 2. Exemplo: triagem médica de alta urgência
const request = Q1ClinicAdapter.createTriageRequest({
  patientId: "patient-12345",
  symptoms: ["dor torácica aguda", "dispneia"],
  urgencyLevel: "high"
});

// 3. Execução orquestrada
const result = await brain.execute(request);

console.log("Status:", result.status);
console.log("Hash de auditoria SHA-256:", result.auditTraceHash);
// groundingScore é 0 e _groundingMeasured é false: o motor NÃO mede grounding.
// Quem executar a verificação preenche esses campos com o valor medido.
console.log("Grounding:", result.groundingScore, result.outputPayload._groundingMeasured);
console.log("Módulos roteados:", result.outputPayload._semanticRouting);
```

---

## 🛡️ O que o motor garante (e o que não garante)

**Garante:**

1. **Contratos de I/O:** entrada e saída validadas em runtime por `BrainExecutionRequestSchema` e `BrainExecutionResultSchema`.
2. **Circuit breaker:** limite de 3 falhas consecutivas por projeto satélite, com fallback ao ultrapassar.
3. **Trilha de auditoria:** hash SHA-256 vinculando ID da requisição, payload e status.
4. **Roteamento declarado:** nenhum módulo entra na execução sem constar na rota do domínio.

**Não garante (lacunas declaradas):**

1. **Grounding medido:** nenhuma verificação de grounding roda no motor.
2. **Sanitização comprovada:** os marcadores de política declaram que a checagem é exigida (`*Required`) e permanecem em `not_evaluated` até um verificador real rodar. Marcador não é prova.
3. **Consenso entre modelos:** `_consensusScore` é `null` enquanto nenhum júri real executar.
4. **Certificação de skill:** estar no registry é registro, não certificação.
