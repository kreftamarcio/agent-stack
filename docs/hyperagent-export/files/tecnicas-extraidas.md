# Técnicas extraídas das melhores skills públicas — para reimplementação nativa

Método: 688 SKILL.md públicos medidos; 14 com nota ≥6/8 tiveram estrutura inspecionada (frontmatter, seções, tabelas, blocos de código, regras duras). O que segue são **padrões estruturais**, reimplementáveis em texto próprio. Nenhum trecho foi copiado — por T5, licença permite reimplementar a técnica, não o texto.

Medição de contraste: quantos dos **58 módulos** do q1-agent-stack já usam cada técnica (07/09/2026, HEAD cc95acbc).

| # | Técnica | Origem observada (licença) | No seu catálogo |
|---|---|---|---|
| 1 | **Command Map**: tabela densa `comando → efeito → custo`, em vez de prosa | magnus919/agent-skills `linear` 31 linhas, `anydoc` 47 (MIT); utensils/nxv 69 (MIT); pcx-wave/vibe 80 (MIT) | **0/58** |
| 2 | **When Not To Use** como seção obrigatória | magnus919 `linear`/`anydoc` (MIT); O0000-code/paper-search-pro (Apache-2.0); BayramAnnakov "Never Do" (MIT) | 5/58 |
| 3 | **Choose the Smallest Read**: regra explícita de economia de contexto — sempre a consulta mais estreita que responde | magnus919/agent-skills `linear` (MIT) | 0/58 |
| 4 | **First-use decision gate**: portão no topo que roteia antes de qualquer execução | magnus919/agent-skills `anydoc` (MIT) | 0/58 |
| 5 | **Verification**: seção que diz como confirmar que a skill fez o que alegou | magnus919 `linear`/`anydoc` (MIT); tripleyak/SkillForge "Verification checklist" (MIT) | 0/58 |
| 6 | **Common stop conditions**: condições de aborto enumeradas | magnus919/agent-skills `anydoc` (MIT) | 0/58 |
| 7 | **Reference Routing**: SKILL.md fino + arquivos de referência carregados sob demanda | magnus919 `anydoc` (MIT); BayramAnnakov "Reference Files" (MIT) | 4/58 |
| 8 | **OUTPUT CONTRACT como LEIS lidas antes de emitir** | specstoryai/getspecstory `lore` (Apache-2.0) | 0/58 |
| 9 | **Teste negativo nomeado + Absolute bans**: um teste que a saída precisa passar, e lista de proibições | ninehills/skills `impeccable` "The AI slop test" (Apache-2.0, atribui à skill frontend-design da Anthropic) | 0/58 |
| 10 | **Limitations to Always Communicate**: limitações que a skill precisa DIZER ao usuário a cada execução, não só documentar | BayramAnnakov/synthetic-market-research (MIT) | **0/58** |
| 11 | **Execution discipline**: bloco "leia antes de rodar qualquer coisa" com as regras invioláveis | O0000-code/paper-search-pro (Apache-2.0); magnus919 "Errors And Recovery" (MIT) | 0/58 |
| 12 | **Seleção de tier antes de executar**: 3–4 níveis de profundidade/custo escolhidos no início | paper-search-pro "The 4 tiers — pick first" (Apache-2.0); BayramAnnakov "Operating Modes" (MIT) | 0/58 |
| 13 | **Verify against source (truth check)**: passo interno que confronta cada candidato com a fonte antes de emitir | specstoryai `lore` Step 2b (Apache-2.0) | 0/58 |
| 14 | **Anti-patterns**: seção que nomeia os erros típicos daquele domínio | tripleyak/SkillForge (MIT) | 0/58 |
| 15 | **Routing (Phase 0)**: primeira fase decide qual caminho seguir antes de agir | tripleyak/SkillForge; ninehills `impeccable` "Routing rules" | 0/58 |

## O achado estrutural

As técnicas que distinguem as melhores skills do mundo **não são ferramentas** — são disciplinas de texto: portão de decisão, mapa de comandos, teste negativo, contrato de saída, limitações faladas em voz alta. Nada disso exige MCP, CLI, servidor ou token. Todas passam em T1 e T2.

Isso inverte o diagnóstico anterior: as skills públicas foram reprovadas nos gates por causa da sua *tooling* (MCP, CLI, chave), mas a *estrutura* delas é justamente o que o q1-agent-stack não tem. O catálogo tem forma (100% com frontmatter e seções) e não tem disciplina (0% com verificação, contrato de saída, condições de parada ou limitações).

## Atribuição devida ao reimplementar

Quando qualquer uma destas técnicas virar seção de um SKILL.md do q1-agent-stack, o NOTICE deve registrar: técnica observada em `<repo>` sob `<licença>`, reimplementada com texto próprio. Isso satisfaz T5 sem depender de a licença permitir cópia — porque não há cópia.

Nota de cadeia: `ninehills/skills impeccable` já é ele próprio uma reimplementação declarada da skill frontend-design da Anthropic, com NOTICE.md de atribuição. É o modelo de conduta a seguir.
