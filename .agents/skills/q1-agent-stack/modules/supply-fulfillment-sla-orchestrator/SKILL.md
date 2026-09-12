---
name: supply-fulfillment-sla-orchestrator
description: "Orquestrador logístico de roteirização de última milha (last mile), gestão de cumprimento de SLAs de expedição e transporte, e resolução proativa de exceções de entrega."
license: MIT
domain: automation-workflows
status: validated
triggers:
  - "Roteirização e otimização de frotas de entrega para múltiplos pontos com janelas de horário restritas"
  - "Monitoramento contínuo de status de despacho e identificação de risco de atraso de entrega (SLA breach)"
  - "Gestão automática de exceções de transporte (endereço não localizado, tentativa de entrega falha)"
doNotUse:
  - "Não despache cargas que excedam o limite legal de peso ou capacidade volumétrica dos veículos"
  - "Não prometa prazos de entrega inferiores ao tempo mínimo físico de trânsito em condições adversas"
inputs:
  - "Lista de pedidos com endereço de entrega geocodificado, peso, volume e janela de horário"
  - "Disponibilidade de veículos, capacidade de carga e restrições de tráfego urbano"
  - "Dados de rastreamento de transportadoras (tracking checkpoints) e alertas de tráfego em tempo real"
procedure: "1. Clusterização espacial dos pontos de entrega por região geográfica e janela de recebimento.\n2. Resolução do problema de roteirização de veículos com capacidade (CVRP) minimizando quilometragem.\n3. Despacho dos manifestos de carga e rotas para os motoristas via aplicativo de campo.\n4. Rastreamento contínuo da execução da rota contra os marcos temporais estimados de entrega.\n5. Notificação proativa ao cliente e acionamento de contingência em caso de imprevistos na rota."
definitionOfDone: "Rotas de entrega otimizadas geradas e monitoramento ativo com previsão de cumprimento de SLA."
---

# Logistics Route & Fulfillment SLA Orchestrator

## Eficiência Operacional na Última Milha
Garante que cada pedido chegue ao consumidor final dentro do prazo acordado e com o menor custo de combustível e emissão de carbono possível.

### Indicadores de Eficiência de Transporte
- **On-Time Delivery (OTD):** Porcentagem de pedidos entregues dentro do prazo prometido na compra. Meta >= 98%.
- **Taxa de Sucesso na 1ª Tentativa:** Meta >= 95%.
- **Ocupação Volumétrica da Frota:** Meta >= 85%.