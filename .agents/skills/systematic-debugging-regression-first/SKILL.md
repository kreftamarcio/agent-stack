---
name: systematic-debugging-regression-first
description: Procedimento disciplinado de depuração em três fases (observação, teste RED que reproduz a falha antes da edição, e teste GREEN com regressão permanente).
license: Apache-2.0
---

## Quando Usar (Triggers de Ativação)
Ative esta habilidade quando houver:
- **Relato de erro em tempo de execução ou exceção não tratada em produção/staging**
- **Falha em teste unitário, de integração ou end-to-end (Playwright/Vitest)**
- **Comportamento observado divergente dos critérios de aceitação da especificação**
- **Necessidade de isolar causa raiz antes de qualquer mutação de código**

## Quando NÃO Usar
- Alterações puramente cosméticas em textos, markdown ou documentação.
- Ajustes mecânicos de formatação de código (lint, prettier, espaçamento).
- Refatorações de nomenclatura que já possuem cobertura de testes aprovada.

## Entradas Obrigatórias
1. Comportamento observado ou mensagem exata de erro com stack trace completo.
2. Comportamento esperado conforme a especificação ou contrato.
3. Arquivo(s) sob suspeita ou ponto de entrada da requisição.

## Procedimento Executável

### Fase 1: Isolamento e Observação Fática
- Reproduza mentalmente e no terminal o fluxo de dados que desencadeia o defeito.
- Não altere nenhum arquivo de código de produção nesta fase.

### Fase 2: Criação do Teste RED (Reprodução Prévia)
- Crie um teste automatizado (`node:test`, `vitest` ou `jest`) que isole as entradas problemáticas.
- Execute o teste e confirme formalmente que ele **FALHA** (status RED) com o erro exato reportado.
- *Invariante:* É expressamente proibido prosseguir para o código de produção sem a prova do teste RED.

### Fase 3: Formulação de Hipótese
- Formule uma hipótese de causa raiz mensurável (ex: mutação indevida de estado, coerção incorreta de tipos, race condition assíncrona).

### Fase 4: Correção Mínima GREEN
- Implemente o menor diff cirúrgico possível no código de produção para fazer o teste passar.
- Evite refatorações fora do escopo do defeito no mesmo patch.
- Execute o teste e confirme o status **VERDE** (status GREEN).

### Fase 5: Blindagem Permanente contra Regressão
- Execute toda a suíte de testes do componente.
- O teste criado na Fase 2 é preservado no repositório como patrimônio de regressão permanente.

## Evidências Exigidas
- Log do test runner evidenciando a falha no teste RED.
- Log do test runner confirmando 100% de aprovação após o patch mínimo.

## Critérios de Parada e Escalonamento
- Teto de no máximo 3 tentativas de hipótese.
- Se após 3 tentativas o bug não for reproduzido ou persistir, encerre a execução, liste as hipóteses descartadas e escale solicitando dados de telemetria ou fixtures adicionais.

## Origem e Licença
- Baseado no padrão de engenharia da Anthropic (`anthropics/skills` / `obra/superpower-skills`).
- Licença: Apache 2.0. Atribuição preservada.
