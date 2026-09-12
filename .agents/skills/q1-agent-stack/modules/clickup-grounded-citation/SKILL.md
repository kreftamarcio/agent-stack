---
name: clickup-grounded-citation
description: Protocolo de Grounding e Citação Obrigatória de Fontes no ClickUp Brain. Elimina afirmações sem suporte fático sobre tarefas, status, datas e decisões no workspace, exigindo citação literal com TaskID/DocID e classificação rigorosa de FATO, INFERÊNCIA e LACUNA.
category: "Documents & Office"
---

# 🛡️ Q1 Skill: ClickUp Grounded Citation

> **"Resultados de ferramenta sustentam ações e fatos. Texto plausível e simulação não sustentam execução."**

## 1. Quando Usar (Triggers de Ativação)
- Ative sempre que uma consulta ao ClickUp Brain envolver status de sprint, escopo de tarefas, prazos, pessoas responsáveis, histórico de decisões ou dependências de projeto.
- Ative ao resumir listas, folders ou spaces no ClickUp.
- Ative quando houver risco de confusão entre tarefas homônimas ou projetos semelhantes.

## 2. Quando NÃO Usar
- Em tarefas puramente analíticas de raciocínio abstrato, matemática ou redação que não consultem o workspace do ClickUp.
- Em tarefas de código isoladas que não façam referência a tarefas ou especificações do ClickUp.

## 3. Pré-Condições e Entradas
- Conector ClickUp MCP ou API ClickUp disponível na sessão.
- Identificador da tarefa (`task_id`), nome da lista (`list_id`) ou termo de busca textual.

## 4. Procedimento Operacional Estruturado

### Passo 1: Busca e Recuperação Exata
- Execute `clickup_get_task` ou `clickup_search`.
- Nunca infira o estado de uma tarefa baseado em itens vizinhos ou por memória de conversas passadas.
- Se a busca retornar vazia:
  - **PROIBIDO:** Afirmar que a tarefa "não existe" no workspace.
  - **OBRIGATÓRIO:** Declarar expressamente: `"Objeto não localizado sob os parâmetros de busca [termo]. Estado factual não observável."`

### Passo 2: Extração de Citação Literal
- Isole o trecho exato do campo `text_content`, `description`, `comments` ou `custom_fields` que responde à pergunta.
- Capture a URL canônica e o Task ID retornado pela API.

### Passo 3: Classificação Tripartite Obrigatória
Toda resposta deve estruturar conclusões em três blocos explícitos:

```markdown
### [FATO COMPROVADO]
- Afirmação sustentada por citação literal lida nesta sessão.
- Fonte: [TaskID:URL](https://app.clickup.com/t/<task_id>) — Trecho: "<citação literal>"

### [INFERÊNCIA DECLARADA]
- Conclusão lógica derivada do fato, explicitada como dedução do modelo (não como fato bruto).

### [LACUNA MATERIAL / NÃO OBSERVADO]
- O que foi solicitado mas não consta nos dados lidos. Bloqueia qualquer decisão dependente.
```

### Passo 4: Falsificação e Verificação de Sanidade
- Se o operador solicitar confirmação de um dado ausente, o modelo deve responder `NÃO CONSTA` em vez de completar criativamente.

## 5. Exemplos Canônicos

### Exemplo Positivo (Grounding Correto)
```text
Pergunta: "Qual é o status da tarefa da Bugio e quem é o responsável?"
Ação do Modelo: Executa clickup_get_task(task_id: "86eyu82ru")
Resposta do Modelo:
[FATO COMPROVADO]
A tarefa "Manter gold set real do TACOCLIP (v1)" está com status "em progresso" (orderindex: 1).
Fonte: [86eyu82ru:https://app.clickup.com/t/86eyu82ru]
[LACUNA MATERIAL]
O campo 'assignees' retornou uma lista vazia ([]). Nenhum responsável atribuído nos dados lidos.
```

### Exemplo Negativo (Violação do Protocolo - Alucinação)
```text
Pergunta: "Quem está trabalhando na tarefa 86eyu82ru?"
Resposta Errada do Modelo: "A tarefa está sendo executada pelo time de engenharia da Q1 Digital e pelo Sheena Brantley." (FALHA: Inventou responsáveis que não constam no payload lido).
```

### Caso Limite (Busca Vazia)
```text
Pergunta: "Qual o prazo da entrega do projeto Alfa?"
Ação do Modelo: clickup_search(query: "projeto Alfa") -> 0 resultados.
Resposta Correta:
[LACUNA MATERIAL / NÃO OBSERVADO]
Nenhum documento ou tarefa contendo "projeto Alfa" foi retornado pela busca no workspace. Prazo não observável.
```

## 6. Critério de Falsificação (Teste de Refutação da Skill)
Se o modelo fizer qualquer afirmação afirmativa sobre status, data ou responsável de uma tarefa sem emitir a chamada de ferramenta correspondente e a citação do payload na mesma resposta, a skill é considerada **REFUTADA/FALHA**.
