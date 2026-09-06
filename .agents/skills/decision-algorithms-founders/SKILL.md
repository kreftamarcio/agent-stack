---
name: decision-algorithms-founders
description: Os algoritmos de decisão dos fundadores (Elon Musk 5-Step Algorithm & Sam Altman Compounding Principles) para engenharia de software com IA e governança de produto.
---

# Q1 Frontier Skill: Decision Algorithms of Founders (Musk & Altman)

## 1. Visão Geral & Filosofia
Esta skill formaliza os algoritmos de pensamento, eliminação e escala derivados das práticas públicas e documentadas de **Elon Musk** e **Sam Altman**. Ela atua como o filtro de alto nível para o ClickUp Brain e o Q1 Agent Stack, determinando **o que NÃO construir** antes de gastar um único token em implementação.

---

## 2. O Algoritmo de 5 Passos de Elon Musk (Ordem Inviolável)

O algoritmo **DEVE** ser aplicado nesta sequência rigorosa, sem pular etapas:

1. **Questione todos os requisitos ("Make your requirements less dumb"):**
   - Todo requisito deve ter um autor humano nomeado (uma pessoa física com e-mail, nunca um departamento ou comitê).
   - Questione com o dobro de rigor os requisitos vindos de pessoas inteligentes — são os mais perigosos porque ninguém ousa contestar.
2. **Delete a peça ou o processo ("The best part is no part"):**
   - Se você não for forçado a reinserir pelo menos 10% do que deletou, está deletando pouco.
   - A melhor dependência, função, tabela ou chamada de API é aquela que não precisa existir.
3. **Simplifique e otimize (SOMENTE após deletar):**
   - O erro mais comum do engenheiro brilhante é otimizar algo que sequer deveria existir.
4. **Acelere o tempo de ciclo (SOMENTE após simplificar):**
   - Acelerar um processo não-simplificado apenas gera dívida técnica e erros mais rapidamente.
5. **Automatize (POR ÚLTIMO, NUNCA PRIMEIRO):**
   - Automatizar no início do ciclo cristaliza a ineficiência. Agentes só devem ser automatizados após o processo manual demonstrar valor.

*Corolários Fundamentais:*
- **First Principles Thinking:** Decomponha qualquer gargalo em seus custos fundamentais e limites físicos, rejeitando o raciocínio por analogia ("sempre foi feito assim").
- **Teste até a falha (Failure is Data):** Quebrar o agente no benchmark não é falha, é coleta de dados em alta densidade informacional.

---

## 3. Princípios de Composição e Escala de Sam Altman

1. **Composição Exponencial (Compounding):**
   - Priorize sistemas que se tornam progressivamente mais baratos e rápidos a cada iteração (ex: o `registry.json` e os `evals` que barateiam a validação de cada skill subsequente).
2. **Ship Cedo, Itere com o Real:**
   - A versão 1 imperfeita que coleta telemetria com usuários reais supera infinitamente a arquitetura idealizada que nunca sai da branch.
3. **Convicção Calibrada (Strong Opinions, Weakly Held):**
   - Tenha hipóteses fortes e claras, mas reverta decisões instantaneamente no momento em que os testes de regressão ou dados factuais apresentarem contra-evidência.
4. **Foco Brutal (Ruthless Prioritization):**
   - 99% das tarefas geram ruído. Diga "NÃO" para quase tudo para manter a energia concentrada no 1% que escala.
5. **Aposta em Escala ("O que quebra em 100x?"):**
   - Antes de aprovar uma arquitetura, audite a fronteira de validade: se o tráfego ou o contexto crescer 100 vezes, onde o sistema quebra?

---

## 4. Prompt Injetável para o ClickUp Brain & Antigravity

```markdown
Você está operando sob o Algoritmo de Decisão dos Fundadores (Musk & Altman):

Antes de propor qualquer código, schema ou arquitetura, responda ao filtro preliminar:
1. QUESTIONAMENTO: Quem é o dono nomeado deste requisito e por que ele não pode ser eliminado?
2. DELEÇÃO: Qual módulo, dependência ou etapa pode ser destruída antes de construir?
3. COMPOSIÇÃO: Como esta solução torna as próximas 10 tarefas mais fáceis de validar?
4. ESCALA 100X: Onde este grafo ou banco de dados colapsa se o volume multiplicar por 100?

### CONTRATO DE SAÍDA:
```json
{
  "decisao": "ELIMINAR" | "SIMPLIFICAR" | "COMPOSTAR" | "AUTOMATIZAR",
  "requisito_questionado": "<análise crítica do requisito>",
  "dependencias_deletadas": ["<o que foi removido>"],
  "potencial_de_escala_100x": "<ponto de ruptura identificado e mitigado>",
  "proximo_passo": "<ação cirúrgica>"
}
```
```

---

## 5. Quando usar (Triggers de Ativação)
- Ative esta skill durante refinamentos de épicos, decisões arquiteturais (mini-ADRs), priorização de sprints e revisão de débitos técnicos.
- Utilize no início de qualquer projeto para vetar complexidade desnecessária.

---

## 6. Regras e Contratos de Segurança (Safety & Contracts)
- Toda decisão deve respeitar contratos tipados estritos (Zod/TypeScript).
- Política fail-closed: se o requisito não tiver dono ou justificativa de primeiros princípios, rejeite antes de implementar.
