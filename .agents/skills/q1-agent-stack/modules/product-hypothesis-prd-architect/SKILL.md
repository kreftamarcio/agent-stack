---
name: product-hypothesis-prd-architect
description: "Arquiteto de especificação de produto, redação de Product Requirement Documents (PRDs) orientados a hipóteses falseáveis, mapeamento de jornadas de usuário e critérios de aceitação BDD."
license: Apache-2.0
domain: agents
status: validated
triggers:
  - "Redação formal de especificação de produto (PRD) para novas funcionalidades ou produtos digitais"
  - "Mapeamento detalhado da jornada do usuário com identificação de pontos de atrito e estados vazios"
  - "Definição de critérios de aceitação no padrão BDD (Behavior-Driven Development: Dado, Quando, Então)"
doNotUse:
  - "Não escreva PRDs que especifiquem implementação técnica de banco de dados no lugar de regras de negócio"
  - "Não entregue PRDs sem critérios explícitos de sucesso e sem caminhos de erro mapeados"
inputs:
  - "Visão da oportunidade aprovada e personas de usuário atendidas"
  - "Requisitos funcionais e restrições não funcionais de segurança e latência"
  - "Fluxos de tela preliminares ou wireframes de interação"
procedure: "1. Redação da tese de produto com declaração de hipótese: \"Acreditamos que [ação] para [persona] gerará [resultado]\".\n2. Mapeamento da jornada do usuário em passos granulares cobrindo fluxo feliz, estados de erro e borda.\n3. Estruturação dos requisitos funcionais detalhados com escopo dentro/fora (in/out of scope).\n4. Escrita dos critérios de aceitação em formato BDD para orientar diretamente a esteira de QA.\n5. Definição do plano de lançamento (rollout faseado, feature flags e telemetria de acompanhamento)."
definitionOfDone: "PRD estruturado aprovado contendo hipóteses, critérios de aceitação BDD e métricas de sucesso."
---

# Hypothesis-Driven PRD & User Journey Architect

## Especificação de Alta Fidelidade para Engenharia
Pontes sólidas entre o time de produto e a equipe de engenharia, eliminando ambiguidades e retrabalho através de especificações detalhadas orientadas a resultados de negócio.

### Estrutura Canônica de Hipótese
```text
Nós acreditamos que [desenvolver esta funcionalidade]
Para [este grupo de usuários]
Irá resultar em [esta mudança observável de comportamento]
Nós saberemos que tivemos sucesso quando virmos [esta métrica mensurável mudar em X%].
```