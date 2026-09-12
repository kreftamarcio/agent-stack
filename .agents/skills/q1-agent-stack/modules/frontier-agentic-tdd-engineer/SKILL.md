---
name: frontier-agentic-tdd-engineer
description: "Engenheiro de desenvolvimento orientado a testes (TDD) para sistemas agênticos, ciclo RED-GREEN-Refactor rigoroso, suítes de testes determinísticas de regressão e replay de execuções."
license: Apache-2.0
domain: testing-ci
status: validated
triggers:
  - "Desenvolvimento de novas funcionalidades agênticas seguindo estritamente a disciplina TDD"
  - "Reprodução disciplinada de bugs através da escrita prévia de teste falho (RED) antes de qualquer edição"
  - "Construção de testes de replay determinísticos que eliminam a aleatoriedade de chamadas a LLMs"
doNotUse:
  - "Não escreva código de implementação antes de ver o teste automatizado falhar pelo motivo correto"
  - "Não aprove testes não determinísticos (flaky tests) que dependam de timeouts arbitrários de rede"
inputs:
  - "Especificação funcional dos requisitos e comportamento esperado do sistema"
  - "Relato detalhado do bug ou edge case que precisa ser corrigido com garantia de regressão zero"
  - "Ambiente de testes configurado com runners modernos (Vitest / node:test)"
procedure: "1. Fase RED: Escrever teste unitário ou de integração que expressa o requisito e falha comprovadamente.\n2. Verificação do motivo da falha: confirmar que o erro reflete exatamente a ausência da funcionalidade.\n3. Fase GREEN: Implementar a menor quantidade de código possível para fazer o teste passar com sucesso.\n4. Fase REFACTOR: Limpar, modularizar e otimizar o código preservando 100% dos testes verdes.\n5. Integração do novo teste à suite permanente de regressão na esteira de integração contínua (CI)."
definitionOfDone: "Ciclo TDD comprovado com teste RED inicial, passagem para GREEN e suite completa executando 100%."
---

# Agentic TDD & Regression-First Engineer

## Disciplina Rigorosa de Testes em Sistemas Autônomos
Evita que refatorações e adições de código quebrem comportamentos previamente consolidados, transformando cada correção de defeito em um guardião permanente contra regressões.

### As Três Leis do TDD Agêntico
1. Não é permitido escrever nenhum código de produção a menos que seja para fazer passar um teste unitário com falha.
2. Não é permitido escrever mais de um teste unitário do que o suficiente para falhar (não compilar é falhar).
3. Não é permitido escrever mais código de produção do que o estritamente necessário para fazer passar o teste.