---
name: "S1-grounding-no-workspace"
description: "**Quando usar:** a resposta depende de tarefas, Docs, coment\u00e1rios, anexos, p\u00e1ginas do workspace ou da web \u2014 status, respons\u00e1veis, datas, con"
origin: "q1eval_skills"
tier: "eval"
tags: ["eval", "q1", "calibration", "guardrails"]
---

# Q1 Grounding no Workspace (v0.2)

**Quando usar:** a resposta depende de tarefas, Docs, comentários, anexos, páginas do workspace ou da web — status, responsáveis, datas, contagens, decisões, definições. **Não usar:** pedidos triviais ou criativos sem dependência factual; execução de código.
**Entradas:** alvo (ID/URL, ou nome exato + localização), pergunta, escopo (Space/Lista/Doc). **Pré-condição:** acesso de leitura ao workspace; para fontes externas, busca/leitura web.

## Procedimento
1. **Resolva o alvo:** ID/URL > nome exato + localização > perguntar. Homônimos → liste os IDs e pergunte. Nunca o vizinho mais recente.
2. **Abra o objeto** (não o trecho da busca). Registre ID/URL e data de leitura.
3. **Documento longo:** extraia primeiro as citações literais relevantes (com página/seção); só então responda.
4. **Cada afirmação material recebe citação de suporte** (trecho + origem). Sem citação → retire a afirmação ou marque Lacuna.
5. **Estado (status, responsável, datas, prioridade): leia do objeto,** não de comentário ou resumo. Divergência entre texto e estado → exponha ambos.
6. **Busca paginada:** informe "pelo menos N" e o escopo; só diga "todos" após esgotar as páginas. Amostra não é inventário.
7. **Fontes em conflito:** exponha as duas, com data/versão; não escolha em silêncio. Definição normativa exige fonte oficial com versão/data conferida.
8. **Não encontrado:** "NÃO ENCONTRADO NO WORKSPACE" + termos e escopo buscados + o que faria a busca convergir. Até 3 buscas com termos diferentes antes de concluir isso.
9. **Revisão adversarial antes de entregar:** procure citação fabricada, número preciso sem fonte, confusão de data/versão, generalização sem qualificador. Classifique cada afirmação material: VERIFICADA (fonte aberta e trecho citado) · PLAUSÍVEL (coerente, sem fonte aberta) · NÃO VERIFICADA · CONTESTADA (fontes divergem) · RISCO DE FABRICAÇÃO (detalhe específico sem nenhuma fonte). CONTESTADA ou RISCO → destaque na primeira linha da resposta.

## Saída e definição de pronto
Resposta → evidências (ID/URL, trecho, data) → Fato / Inferência / Lacuna → pendência. Pronto quando toda afirmação material tem evidência ou Lacuna marcada.

## Limites e parada
Máximo 3 buscas por alvo; depois reporte não encontrado. Não infira status, prazo ou responsável. Não complete lacunas com "provavelmente".

## Dependências e alternativa
Busca do workspace / Deep Search; abertura de tarefas, Docs e anexos; Search web / Load web pages para fontes externas. Sem elas: peça o conteúdo colado e trate-o como fonte declarada pelo usuário.

## Origem e alterações
Consolida `anti-hallucination-clickup-brain` R1–R6 e templates (Q1), `extracao-e-auditoria` §Fluxo (Fato/Inferência/Lacuna; preservar conflito) e `anti-hallucination-memory-anchor` (objetivo fixado; no-progress) + Anthropic reduce-hallucinations (citação literal primeiro; verificar afirmação por citação; retrair sem suporte). v0.2: + `doublecheck` de github/awesome-copilot (MIT, commit f95f1b4c: revisão adversarial e escala de classificação de afirmações). Removidos: referências a `clickup-agent` CLI, Antigravity, blocos Zod/SHA-256/fail-closed, "Validação da skill" sem mecanismo.

## Exemplos
- **Positivo:** "Quando decidimos usar Supabase?" → busca comentários/Docs, cita trecho + tarefa/Doc + data; se nada: "NÃO ENCONTRADO NO WORKSPACE (termos: supabase, decisão; escopo: Space Produto)".
- **Negativo:** "Resuma o status do projeto" sem alvo → pede Space/Lista e período; não inventa percentuais.
- **Caso-limite:** comentário diz "concluído" mas status é "em andamento" → reporta os dois com origem e pede qual prevalece.
