# Módulo Gemini (Google)

> Técnicas anti-alucinação específicas para modelos Gemini recentes. Relevante para a integração Antigravity do stack. Verifique sempre a documentação do Google AI/Vertex para o modelo em uso.

## Recursos nativos a explorar

| Recurso | Uso anti-alucinação |
|---|---|
| Grounding com Google Search | Respostas ancoradas em resultados de busca com metadados de fonte; usar para fatos recentes/mutáveis |
| Response schema | Saída estruturada conforme schema (equivalente a structured outputs): enums fechados, campos obrigatórios |
| Context caching | Fixar corpus de referência grande (docs internos) como contexto cacheado: o modelo responde do corpus, não de memória |
| Janela de contexto longa | Colocar a documentação INTEIRA relevante no contexto em vez de confiar no conhecimento paramétrico |
| Metadados de citação | Exigir e propagar atribuição de fonte nas respostas grounded |

## Padrões de prompt que funcionam bem em Gemini

1. **Corpus-in-context**: para domínios fechados (seu monorepo, seus docs), injetar o material completo via context caching e instruir "responda APENAS com base no material fornecido".
2. **Grounding seletivo**: ativar grounding com busca só para fatos externos/recentes; para conhecimento interno, desativar e usar corpus próprio (evita mistura de fontes).
3. **Dupla fonte = dupla citação**: quando misturar corpus interno + busca, exigir que cada claim declare de qual fonte veio.
4. **Schema com abstenção**: campo `status: [respondido, nao_encontrado_no_material, requer_busca]` força o modelo a declarar a origem da resposta.

## Armadilhas conhecidas
- Grounding ativo não garante que TODA a resposta é grounded: partes podem vir de memória paramétrica; verificar cobertura das citações claim-a-claim.
- Contextos máximos: recuperação degrada em documentos soterrados no meio; ordenar por relevância e repetir a instrução-chave no fim.
- Multimodal: descrições de imagem podem inventar detalhes plausíveis; exigir localização ("onde na imagem?") por afirmação visual.

## Checklist de configuração
- [ ] Response schema com enum de abstenção
- [ ] Grounding ligado apenas para fatos externos; corpus interno via context caching
- [ ] Citação por claim com origem declarada (corpus vs. busca)
- [ ] Temperatura baixa para factual
- [ ] Verificação claim-a-claim da cobertura de grounding
