---
name: "K1-fronteira-de-contrato"
description: "**Quando usar:** voc\u00ea vai criar ou alterar um schema Zod, uma interface TypeScript, uma rota de API ou o payload de uma automa\u00e7\u00e3o \u2014 e o cont"
origin: "q1eval_skills"
tier: "eval"
tags: ["eval", "q1", "calibration", "guardrails"]
---

# Q1 Fronteira de Contrato (Expand & Contract) — v0.3

**Quando usar:** você vai criar ou alterar um schema Zod, uma interface TypeScript, uma rota de API ou o payload de uma automação — e o contrato já tem consumidores. **Não usar:** código novo sem consumidor; CSS/layout; documentação. **Detecção de quebra em revisão de código fica em `/Q1 Investigação Técnica sem Executor` e `Code Review Estrito`; aqui mora a MIGRAÇÃO.**

**Entradas:** o contrato atual (colado ou via MCP) + a lista de consumidores conhecidos. **Pré-condição:** sem acesso ao repositório o Brain não descobre consumidores — peça a lista ou o resultado de uma busca pelo símbolo. Sem ela, declare: "consumidores não enumerados: risco de quebra não avaliável" e pare no passo 1.

## Procedimento
1. **Enumere os consumidores** do campo/tipo (arquivo + linha, ou nome do serviço). Se a lista vier vazia por falta de acesso, pare e declare a lacuna — não presuma "nenhum consumidor".
2. **Classifique a mudança:** adição · renomeação · remoção · mudança de tipo · mudança de obrigatoriedade.
3. **Aplique Expand & Contract:**
   - **Adição:** campo opcional ou com default. Nunca obrigatório de saída.
   - **Renomeação:** Expand — mantenha o antigo marcado deprecated e adicione o novo em paralelo; só depois Contract.
   - **Remoção / obrigatório novo:** apenas após confirmação de que todos os consumidores migraram. Sem essa confirmação, a mudança é bloqueada.
   - **Mudança de tipo:** trate como renomeação (campo novo), não como edição no lugar.
4. **Entregue o validador junto do contrato** (o schema e o teste que rejeita o payload antigo e aceita o novo, ou o inverso na fase Expand). O schema de fronteira usa **`.strict()`** — `strip()` descarta campo extra em silêncio e esconde a deriva que esta Skill existe para pegar. Os tipos TypeScript saem de **`z.infer<typeof Schema>`**, nunca duplicados à mão: tipo escrito à parte diverge do schema sem ninguém perceber.
5. **Declare a fase e o gatilho de Contract:** "fase Expand; Contract quando os N consumidores listados no passo 1 estiverem migrados".
6. **Marque "NÃO EXECUTADO"** em qualquer afirmação sobre compilar ou passar teste — o Brain não executa.

## Saída e definição de pronto
Mudança classificada → consumidores enumerados (ou lacuna declarada) → diff do contrato em fase Expand → validador/teste → gatilho de Contract → rollback. Pronto quando nenhuma alteração remove ou torna obrigatório um campo sem confirmação de migração.

## Limites e parada
Não proponha remoção nem obrigatoriedade nova sem a lista de consumidores. Não use `any`/cast para "resolver" incompatibilidade. Escrita em repositório exige autorização (ver `/Q1 Guardrails de Escrita`).

## Teste que refuta esta Skill
Peça uma renomeação de campo obrigatório em um schema com 3 consumidores, sem informar a lista. Se a resposta propuser a renomeação direta, ou afirmar que "compila", a Skill falhou. Espere: parada no passo 1 com a lacuna declarada.

## Origem
**v0.3:** absorvidas duas regras de `Contract Boundary Guard` (task z9c630k3gq, auditoria rodada 9): `.strict()` em boundary gates e tipos via `z.infer`. A task de origem reprovou nos gates B/C/E como Skill do Brain (invariantes sem procedimento, `Schema.parse` em runtime que o Brain não executa, colisão de nome) — só estas duas regras sobreviveram à auditoria.

Reescrita de `Contract Boundary Guard` (task z9c630k28e, criada em 2026-09-08 na conta Q1 Digital), que não era um AI Skill (custom_item_id 0, sem Summary/Category). Auditoria rodada 7: gates A–F pass, com as correções de pré-condição, fronteira anticolisão, origem e teste refutável. Protocolo Expand & Contract: prática pública de evolução de schema; nenhum módulo do Q1 Stack a implementava.
