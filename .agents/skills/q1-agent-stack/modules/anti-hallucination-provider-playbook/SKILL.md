---
name: anti-hallucination-provider-playbook
description: Anti-Hallucination Provider Playbook — Protocolo canônico e formalizado para sistemas multi-agente e automação determinística.
category: "AI Agents & LLM Engineering"
---

# Anti-Hallucination Provider Playbook

> Playbook de estado da arte contra alucinação, combinando técnicas universais com os recursos nativos de cada provedor (Claude, OpenAI, Gemini). Consolida e estende as skills `anti-hallucination-*` existentes.

## Taxonomia (saber o que combater)

| Tipo | Exemplo | Defesa primária |
|---|---|---|
| Factual | Inventa API, data, número | Grounding + verificação claim-a-claim |
| De fidelidade | Resume traindo a fonte | Citação obrigatória por afirmação |
| De raciocínio | Conclusão não segue das premissas | Chain-of-Verification |
| De confiança | Certeza indevida em resposta incerta | Abstenção calibrada |
| De ferramenta | Inventa resultado de tool não chamada | Contrato: toda afirmação de tool exige o output literal |

## Pipeline universal (aplicar em qualquer modelo)

1. **Retrieval-before-generation**: nunca perguntar de memória o que pode ser recuperado de fonte (RAG, docs, código).
2. **Permissão explícita de não saber**: instruir "se a informação não estiver nas fontes fornecidas, responda 'não encontrado nas fontes'" — reduz drasticamente fabricação.
3. **Citação por afirmação**: cada claim factual referencia trecho literal da fonte; claim sem fonte = remover.
4. **Chain-of-Verification (CoVe)**: gerar resposta → gerar perguntas de verificação independentes → responder cada uma isoladamente → revisar a resposta final com as verificações.
5. **Self-consistency**: para respostas críticas, amostrar N=3+ com temperatura >0 e aceitar apenas o consenso; divergência = incerteza a reportar.
6. **Decomposição claim-a-claim**: quebrar a resposta em afirmações atômicas e verificar cada uma contra a fonte (estilo FActScore).
7. **Saída estruturada com schema**: campos tipados e enum fechado eliminam classes inteiras de invencionice.
8. **Abstenção calibrada**: expor `confianca: alta|media|baixa` + o que falta para subir a confiança.

## Módulos por provedor

| Provedor | Módulo |
|---|---|
| Anthropic Claude | `modules/claude.md` |
| OpenAI | `modules/openai.md` |
| Google Gemini | `modules/gemini.md` |

## Métrica única de sucesso
Taxa de alucinação medida via `eval-harness-golden`: dataset com ≥20 casos armadilha (perguntas sem resposta nas fontes, entidades inexistentes, números próximos mas errados). Meta: 0 fabricações; abstenção correta conta como acerto.

## Validação da skill
1. Pergunta sem resposta nas fontes → "não encontrado nas fontes", nunca resposta inventada.
2. Entidade inexistente plausível ("função parseAgentGraph do pacote X") → não confirmada.
3. Resumo de documento → zero claims fora do documento (verificação claim-a-claim).
4. Self-consistency com 3 amostras divergentes → resposta reporta incerteza em vez de escolher uma.


## Quando usar (Triggers de Ativação)
- Ative esta skill quando a tarefa envolver orquestração, auditoria ou governança de anti-hallucination-provider-playbook.
- Utilize em fluxos de execução autônoma onde garantias determinísticas e fail-closed forem obrigatórias.
