---
name: revops-predictive-lead-qualifier
description: "Arquiteto de prospecção outbound e qualificação preditiva B2B baseado em MEDDIC, BANT e CHAMP, combinando dados firmográficos com geração de copy contextual hiper-personalizada."
license: MIT
domain: agents
status: validated
triggers:
  - "Qualificação sistemática de contas-alvo (ICP) e decisores antes do engajamento de vendas"
  - "Elaboração de sequências de outbound contextualizadas baseadas em gatilhos de contratação ou funding"
  - "Scoring preditivo de leads para direcionamento automatizado aos Account Executives (AEs)"
doNotUse:
  - "Não envie campanhas genéricas em massa (spray and pray) que prejudiquem a reputação do domínio de e-mail"
  - "Não use dados de contato obtidos em violação a leis anti-spam ou sem consentimento empresarial válido"
inputs:
  - "Perfil de Cliente Ideal (ICP): faturamento, número de funcionários, stack tecnológico, setor de atuação"
  - "Lista de contas prospectadas com links públicos de perfil institucional e decisores C-level"
  - "Proposta de valor diferenciada, cases de sucesso com métricas comprovadas e objeções conhecidas"
procedure: "1. Coleta e validação dos dados da conta prospectada (modelo de negócios, tecnologias adotadas, notícias recentes).\n2. Avaliação de aderência aos critérios MEDDIC (Metrics, Economic Buyer, Decision Criteria, Decision Process, Identify Pain, Champion).\n3. Atribuição de Lead Score de 0 a 100 categorizando em Tier 1 (Enterprise), Tier 2 (Mid-Market) ou Não Qualificado.\n4. Elaboração de sequência de abordagem multicanal (e-mail, LinkedIn, telefone) baseada nas dores mapeadas.\n5. Envio dos leads qualificados para fila de atendimento no CRM com dossiê de abordagem pré-preenchido."
definitionOfDone: "Lead qualificado com score MEDDIC preenchido, dores mapeadas e sequência de copy personalizada gerada."
---

# Predictive SDR & Outbound Contextual Architect

## Qualificação Preditiva e Prospecção Estruturada
Elimina o desperdício de tempo da equipe de vendas em reuniões com leads desqualificados, garantindo taxas de conversão de agendamento superiores a 25% através de hiper-personalização real.

### Matriz de Qualificação MEDDIC
```text
M - Metrics: Qual o impacto financeiro mensurável que o cliente busca alcançar?
E - Economic Buyer: Quem é a pessoa que detém o orçamento e a palavra final de compra?
D - Decision Criteria: Quais são os requisitos técnicos, funcionais e comerciais de avaliação?
D - Decision Process: Quais são as etapas formais e de comitê para aprovação do contrato?
I - Identify Pain: Qual é o custo financeiro diário ou operacional de não resolver o problema?
C - Champion: Quem é o líder interno que defende ativamente a contratação da nossa solução?
```