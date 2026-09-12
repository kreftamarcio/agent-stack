---
name: frontier-cyclic-graph-orchestrator
description: "Arquiteto de orquestração de sistemas multiagentes com grafos cíclicos, máquinas de estado finitas (FSM/StateGraph), gating de aprovação e contenção matemática de loops infinitos."
license: MIT
domain: agents
status: validated
triggers:
  - "Desenho de fluxos agênticos complexos que exigem iterações cíclicas de refinamento e validação"
  - "Implementação de máquinas de estado observáveis com persistência de checkpoints em disco"
  - "Configuração de circuit breakers e limites rígidos de tentativas para conter loops infinitos em agentes"
doNotUse:
  - "Não permita loops cíclicos sem nó de escape determinístico ou teto estrito de execuções (maxAttempts <= 3)"
  - "Não compartilhe estado mutável global entre nós concorrentes sem garantias de idempotência"
inputs:
  - "Definição da topologia do grafo (nós executores, nós validadores e transições condicionais)"
  - "Schema Zod estrito de entrada, estado compartilhado e saída de cada nó"
  - "Critérios de parada (stop criteria) e condições de transição para o estado final"
procedure: "1. Definição do contrato de estado compartilhado com validação tipada Zod em runtime.\n2. Implementação dos nós como funções puras e idempotentes sem efeitos colaterais ocultos.\n3. Configuração das arestas condicionais baseadas no resultado dos validadores de qualidade.\n4. Injeção de contador de tentativas com circuit breaker que desvia para nó de fallback após 3 falhas.\n5. Teste de travessia completa do grafo validando convergência determinística para exit code 0."
definitionOfDone: "Grafo cíclico implementado com FSM resiliente, circuit breaker ativo e testes de estresse passando."
---

# Cyclic Graph Orchestrator & State FSM Lead

## Arquitetura de Grafos Cíclicos Resilientes
Permite que agentes autônomos executem fluxos de raciocínio, codificação, teste e autorreflexão sem o risco de entrar em loops infinitos que esgotam tokens e travam sistemas.

```typescript
// Contrato de Transição de Estado de Grafo Cíclico
interface GraphState {
  currentIteration: number;
  maxIterations: number;
  codeArtifact: string;
  testPassed: boolean;
  errors: string[];
}

function shouldContinue(state: GraphState): 'continue' | 'end' | 'fallback' {
  if (state.testPassed) return 'end';
  if (state.currentIteration >= state.maxIterations) return 'fallback';
  return 'continue';
}
```