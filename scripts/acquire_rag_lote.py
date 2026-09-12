#!/usr/bin/env python3
"""
🚀 Pipeline de Aquisição em Escala — Lote 6: Retrieval-Augmented Generation & Dense/Sparse Search (40 Capacidades SOTA)
Identidade Canônica: sheenabrantleybfl8f-png/ski
Aplica:
- ExtremeHarvesterEngine com Template seguro ($Var)
- 4 Portões Determinísticos (Licença, Desduplicação, Capacidade, Adversarial)
- Contratos TypeScript / Zod (.strict())
- Emissão de reports/LOTE_AQUISICAO_RAG_2.json
- Atualização de registry.json e NOTICE-THIRD-PARTY.md
"""

import os
import sys
import json
import pathlib
import subprocess

CURRENT_DIR = pathlib.Path(__file__).resolve().parent
REPO_ROOT = CURRENT_DIR.parent
sys.path.insert(0, str(CURRENT_DIR))

from extreme_harvester_engine import ExtremeHarvesterEngine

RAG_SPECS = [
    {
        "id": "rag-dense-passage-retrieval-biencoder",
        "description": "Recuperação de passagens densas via modelo bi-encoder com indexação aproximada HNSW para busca semântica em escala de sub-segundo.",
        "overview": "Mapeia consultas e passagens de texto em um espaço vetorial denso compartilhado, utilizando índices de grafos HNSW para busca por similaridade de cosseno de altíssima velocidade.",
        "when_to_use": "Bases de conhecimento com mais de 100.000 documentos onde busca semântica aproximada de baixa latência é necessária.",
        "when_to_refuse": "Casos onde correspondência exata de identificadores alfanuméricos raros é o único critério de busca.",
        "input_fields": "queryText: z.string().min(3),\n  topK: z.number().int().min(1).max(50).default(10),\n  similarityMetric: z.enum([\"COSINE\", \"DOT_PRODUCT\", \"EUCLIDEAN\"]).default(\"COSINE\"),\n  minSimilarityScore: z.number().min(0).max(1).default(0.70)",
        "output_fields": "retrievedPassages: z.array(z.object({\n    passageId: z.string(),\n    content: z.string(),\n    score: z.number().min(0).max(1),\n    embeddingDimension: z.number().int().positive()\n  })),\n  retrievalLatencyMs: z.number().positive(),\n  totalCandidatesScanned: z.number().int().positive()",
        "procedure_steps": "1. Converte o texto da consulta em vetor denso de 768 ou 1536 dimensões via bi-encoder de inferência.\n2. Executa travessia no grafo HNSW localizando os vizinhos mais próximos no espaço vetorial.\n3. Descarta candidatos cujo escore de similaridade seja inferior ao limiar mínimo estipulado.\n4. Retorna as passagens ordenadas por relevância acompanhadas dos metadados de execução.",
        "guardrails": "Nunca retornar passagens com escores abaixo do limiar de similaridade para evitar injeção de ruído no contexto gerador."
    },
    {
        "id": "rag-colbert-late-interaction-token-scorer",
        "description": "Recuperação tardia de interação token a token (ColBERT) computando similaridade MaxSim para alta fidelidade conceitual.",
        "overview": "Preserva os embeddings de cada token individual da consulta e dos documentos, computando a soma dos máximos produtos escalares entre tokens para contornar perdas de pooling denso.",
        "when_to_use": "Consultas complexas que envolvem relações sintáticas finas e múltiplos modificadores semânticos interdependentes.",
        "when_to_refuse": "Sistemas embarcados ou com restrição severa de espaço em disco para armazenamento de índices vetoriais.",
        "input_fields": "queryTokensEmbedding: z.array(z.array(z.number())),\n  candidateDocumentEmbeddings: z.array(z.object({\n    docId: z.string(),\n    tokenEmbeddings: z.array(z.array(z.number()))\n  })).min(1)",
        "output_fields": "rankedDocuments: z.array(z.object({\n    docId: z.string(),\n    maxSimScore: z.number(),\n    alignmentMatrix: z.array(z.number())\n  })),\n  scoringCompleted: z.literal(true)",
        "procedure_steps": "1. Recebe a matriz de embeddings dos tokens da consulta e dos documentos candidatos.\n2. Para cada token da consulta, calcula o produto escalar máximo em relação a todos os tokens do documento (MaxSim).\n3. Soma os escores máximos individuais obtendo a pontuação consolidada do documento.\n4. Classifica os documentos em ordem decrescente de pontuação de interação tardia.",
        "guardrails": "A matriz de alinhamento não deve ser calculada sobre tokens de preenchimento (padding) sob pena de distorção de escore."
    },
    {
        "id": "rag-hypothetical-document-embedding-hyde",
        "description": "Expansão de consultas via geração de documentos hipotéticos (HyDE) gerados por LLM para casamento vetorial denso.",
        "overview": "Gera um rascunho hipotético de resposta para a pergunta do usuário e utiliza o embedding desse documento fictício para buscar documentos reais semelhantes no índice vetorial.",
        "when_to_use": "Consultas abstratas, incompletas ou formuladas como perguntas sem termos léxicos compartilhados com a base de conhecimento.",
        "when_to_refuse": "Busca por números de versão de pacotes, códigos de erro exatos ou identificadores determinísticos conhecidos.",
        "input_fields": "originalQuery: z.string(),\n  hypotheticalDocTemplate: z.string().optional(),\n  temperature: z.number().min(0).max(1).default(0.2)",
        "output_fields": "hypotheticalDocumentText: z.string(),\n  embeddingGenerated: z.boolean(),\n  vectorSearchTriggered: z.boolean(),\n  groundedPassagesFound: z.number().int().nonnegative()",
        "procedure_steps": "1. Submete a consulta original a um modelo gerador rápido instruindo-o a simular um trecho de resposta plausível.\n2. Captura o texto do documento hipotético sem assumi-lo como verdade factual final.\n3. Computa o embedding vetorial do texto hipotético gerado.\n4. Executa a busca no banco vetorial utilizando o vetor derivado para recuperar passagens documentais autênticas.",
        "guardrails": "O documento hipotético gerado nunca deve ser injetado diretamente na resposta final sem validação nos documentos reais."
    },
    {
        "id": "rag-cross-encoder-reranker-transformer",
        "description": "Re-ranqueamento em estágio tardio via cross-encoder transformer pontuando conjuntamente a consulta e o candidato.",
        "overview": "Alimenta a concatenação exata da consulta e do documento em um modelo de atenção completa para reavaliar os top-50 candidatos retornados pelo estágio de busca rápida.",
        "when_to_use": "Fase final de refinamento de pipelines RAG de alta precisão onde a ordem dos top-5 documentos impacta a resposta do agente.",
        "when_to_refuse": "Varredura inicial em milhões de documentos brutos devido ao custo computacional quadrático O(n^2).",
        "input_fields": "query: z.string(),\n  candidateSnippets: z.array(z.object({\n    id: z.string(),\n    text: z.string()\n  })).min(2),\n  topN: z.number().int().positive().default(5)",
        "output_fields": "rerankedSnippets: z.array(z.object({\n    id: z.string(),\n    crossEncoderScore: z.number(),\n    rankDifference: z.number().int()\n  })),\n  rerankingTimeMs: z.number().positive()",
        "procedure_steps": "1. Concatena a consulta com cada trecho de documento candidato no formato '[CLS] query [SEP] passage [SEP]'.\n2. Executa inferência em lote no modelo cross-encoder calculando a probabilidade de relevância direta.\n3. Ordena os candidatos com base na pontuação de classificação profunda de relevância mútua.\n4. Seleciona os Top-N melhores documentos descartando os demais da janela de contexto final.",
        "guardrails": "Não re-ranquear listas maiores que 100 candidatos por estágio para não comprometer o orçamento de latência do sistema."
    },
    {
        "id": "rag-reciprocal-rank-fusion-hybrid-search",
        "description": "Fusão de ranqueamento recíproco (RRF) combinando busca esparsa BM25 com busca vetorial densa k-NN.",
        "overview": "Unifica as listas ordenadas de resultados de mecanismos léxicos tradicionais e vetoriais semânticos através de uma constante de suavização independente de escala.",
        "when_to_use": "Bases de conhecimento híbridas contendo tanto documentações técnicas de texto livre quanto identificadores formais de código.",
        "when_to_refuse": "Sistemas que utilizam apenas uma única modalidade de busca isolada.",
        "input_fields": "bm25Ranking: z.array(z.string()).min(1),\n  denseRanking: z.array(z.string()).min(1),\n  smoothingConstantK: z.number().int().positive().default(60),\n  topResultsLimit: z.number().int().positive().default(10)",
        "output_fields": "fusedRanking: z.array(z.object({\n    docId: z.string(),\n    rrfScore: z.number().positive(),\n    sourceAppearancesCount: z.number().int().min(1).max(2)\n  })),\n  totalUniqueDocsEvaluated: z.number().int().positive()",
        "procedure_steps": "1. Mapeia a posição ordinal (rank) de cada documento nas listas de busca BM25 e vetorial densa.\n2. Aplica para cada documento a soma ponderada: RRF_score = sum(1 / (k + rank_i)).\n3. Bonifica documentos que aparecem simultaneamente em ambas as modalidades de recuperação.\n4. Reordena a lista unificada e seleciona os principais candidatos consolidados.",
        "guardrails": "A constante k deve ser mantida positiva (tipicamente 60) para evitar divisões por zero ou desbalanceamentos extremos."
    },
    {
        "id": "rag-self-reflective-retrieval-corrective",
        "description": "RAG auto-corretivo (Self-RAG / CRAG) que avalia a relevância das passagens e busca na web caso insuficiente.",
        "overview": "Classifica a qualidade das passagens recuperadas em 'CORRETO', 'INCORRETO' ou 'AMBÍGUO'. Se a base interna for insuficiente, aciona busca externa complementar.",
        "when_to_use": "Pipelines de resposta a dúvidas corporativas onde respostas desatualizadas ou irrelevantes causam alucinações graves.",
        "when_to_refuse": "Ambientes isolados (air-gapped) sem acesso permitido à rede externa ou fontes terceiras.",
        "input_fields": "query: z.string(),\n  retrievedPassages: z.array(z.string()).min(1),\n  allowWebFallback: z.boolean().default(true)",
        "output_fields": "evaluationVerdict: z.enum([\"CORRECT\", \"AMBIGUOUS\", \"INCORRECT\"]),\n  confidenceScore: z.number().min(0).max(1),\n  webSearchTriggered: z.boolean(),\n  finalKnowledgeContext: z.array(z.string())",
        "procedure_steps": "1. Avalia se os trechos recuperados contêm fatos suficientes para responder à pergunta sem extrapolação.\n2. Se as evidências forem insuficientes ou contraditórias, classifica o estado como AMBIGUOUS ou INCORRECT.\n3. Caso permitido, dispara busca direcionada na web reformulando termos para obter dados atualizados.\n4. Concatena os resultados refinados com os dados válidos internos e monta o contexto seguro.",
        "guardrails": "Se o veredito for INCORRECT e a busca web estiver desabilitada, o sistema deve acionar abstenção com recusa explícita."
    },
    {
        "id": "rag-graph-rag-knowledge-graph-traversal",
        "description": "Recuperação aumentada por grafo de conhecimento (GraphRAG) navegando nós conceituais e sinopses de comunidades.",
        "overview": "Recupera não apenas trechos textuais isolados, mas também subgrafos de entidades, propriedades e sumarizações hierárquicas de comunidades temáticas.",
        "when_to_use": "Perguntas complexas sobre o sistema como um todo ('qual o impacto da migração de X em toda a arquitetura?').",
        "when_to_refuse": "Buscas pontuais por fatos isolados (ex: 'qual a porta padrão do redis?').",
        "input_fields": "focalEntityNames: z.array(z.string()).min(1),\n  maxTraversalDepth: z.number().int().min(1).max(4).default(2),\n  includeCommunitySummaries: z.boolean().default(true)",
        "output_fields": "subgraphNodes: z.array(z.record(z.any())),\n  subgraphEdges: z.array(z.record(z.any())),\n  synthesizedCommunityReports: z.array(z.string()),\n  graphTraversalCompleted: z.literal(true)",
        "procedure_steps": "1. Localiza os nós de partida no grafo de conhecimento correspondentes às entidades da consulta.\n2. Executa busca em largura (BFS) navegando pelas arestas de relacionamentos semânticos e causais.\n3. Recupera os relatórios de síntese de comunidade correspondentes aos clusters visitados.\n4. Serializa o subgrafo e as sinopses em formato tabular e textual para consumo pelo LLM.",
        "guardrails": "Limitar o número máximo de nós recuperados para evitar explosão combinatória de entidades no contexto."
    },
    {
        "id": "rag-parent-child-hierarchical-chunker",
        "description": "Indexação hierárquica dividida em chunks filhos pequenos para busca semântica e chunks pais maiores para contexto gerador.",
        "overview": "Permite alta precisão de casamento vetorial em pequenos parágrafos (filhos) injetando a seção completa ou documento abrangente (pai) para enriquecer o contexto.",
        "when_to_use": "Documentos extensos onde parágrafos individuais casam perfeitamente na busca vetorial mas carecem de contexto para raciocínio completo.",
        "when_to_refuse": "Mensagens de log curtas ou registros de tabelas que não possuem hierarquia documental.",
        "input_fields": "documentText: z.string(),\n  parentChunkSizeTokens: z.number().int().positive().default(1024),\n  childChunkSizeTokens: z.number().int().positive().default(128)",
        "output_fields": "parentChunksCount: z.number().int().positive(),\n  childChunksCount: z.number().int().positive(),\n  parentChildMappings: z.array(z.object({\n    childId: z.string(),\n    parentId: z.string()\n  })),\n  indexingHierarchyReady: z.literal(true)",
        "procedure_steps": "1. Divide o documento original em blocos maiores de contexto (parent chunks).\n2. Subdivide cada parent chunk em múltiplos blocos menores (child chunks).\n3. Indexa vetorialmente apenas os child chunks, associando a cada um o ponteiro imutável de seu pai.\n4. Na fase de recuperação, ao casar um child chunk, resgata e injeta o parent chunk completo na janela de contexto.",
        "guardrails": "Garantir que os ponteiros entre filhos e pais sejam rigorosamente mantidos sem referências órfãs."
    },
    {
        "id": "rag-contextual-compression-sentence-extractor",
        "description": "Compressão contextual pós-recuperação extraindo apenas sentenças relevantes à pergunta do usuário.",
        "overview": "Processa passagens brutas recuperadas de 1000 tokens reduzindo para 150 tokens através da remoção de sentenças que não respondem à query.",
        "when_to_use": "Otimização de custos de tokens e prevenção de distração do modelo em pipelines com muitas passagens recuperadas.",
        "when_to_refuse": "Documentos legais ou normativos em que a integridade literal de parágrafos completos é exigida por auditoria.",
        "input_fields": "query: z.string(),\n  rawPassageText: z.string(),\n  minSentenceRelevance: z.number().min(0).max(1).default(0.65)",
        "output_fields": "compressedPassageText: z.string(),\n  sentencesExtractedCount: z.number().int().nonnegative(),\n  tokensEliminatedCount: z.number().int().nonnegative(),\n  compressionRatioPercent: z.number().min(0).max(100)",
        "procedure_steps": "1. Segmenta o texto da passagem em sentenças individuais delimitadas.\n2. Computa a relevância de cada sentença em relação à pergunta do usuário via modelo leve de NLI ou escore vetorial.\n3. Descarta sentenças introdutórias, saudações ou dados periféricos irrelevantes.\n4. Reconstitui o texto compacto concatenando apenas as sentenças essenciais validadas.",
        "guardrails": "Proibido alterar a ordem cronológica relativa das sentenças extraídas durante a recombinação do texto."
    },
    {
        "id": "rag-query-decomposition-subquestion-executor",
        "description": "Decomposição recursiva de consultas complexas multi-facetadas em sub-perguntas atômicas com agregação.",
        "overview": "Quebra perguntas compostas (ex: 'compare o desempenho do Postgres e MongoDB sob carga de escrita') em perguntas independentes para busca especializada.",
        "when_to_use": "Perguntas de comparação, análises comparativas e pesquisas abrangentes com múltiplos tópicos simultâneos.",
        "when_to_refuse": "Consultas atômicas simples de passo único.",
        "input_fields": "complexQuery: z.string(),\n  maxSubQuestions: z.number().int().min(2).max(6).default(3)",
        "output_fields": "subQuestions: z.array(z.string()).min(2),\n  executionPlan: z.array(z.object({\n    stepIndex: z.number().int().positive(),\n    subQuery: z.string(),\n    targetDomain: z.string()\n  })),\n  decompositionApproved: z.boolean()",
        "procedure_steps": "1. Analisa a estrutura lógica da consulta identificando conjunções, contrastes e entidades distintas.\n2. Formula perguntas atômicas focadas em cada entidade e aspecto específico da comparação.\n3. Executa as buscas de recuperação em paralelo para cada uma das sub-perguntas.\n4. Consolida as passagens recuperadas de todas as ramificações em um relatório comparativo estruturado.",
        "guardrails": "Nenhuma sub-pergunta pode ser vazia ou idêntica à pergunta original sob pena de falha do estágio de decomposição."
    },
    {
        "id": "rag-multi-query-expansion-perspective-fusion",
        "description": "Geração de múltiplas perspectivas de uma consulta para contornar vieses léxicos e cobrir sinônimos.",
        "overview": "Gera de 3 a 5 reformulações semânticas da mesma consulta sob ângulos complementares, executando busca para cada uma e unificando resultados desduplicados.",
        "when_to_use": "Consultas curtas ou ambíguas em que a terminologia utilizada pelo usuário pode diferir da documentação oficial.",
        "when_to_refuse": "Consultas contendo hash SHA-256 ou identificadores unívocos onde sinônimos não existem.",
        "input_fields": "baseQuery: z.string(),\n  expansionCount: z.number().int().min(2).max(5).default(3)",
        "output_fields": "generatedQueries: z.array(z.string()).min(2),\n  fusedResultsCount: z.number().int().positive(),\n  expansionQualityScore: z.number().min(0).max(1)",
        "procedure_steps": "1. Submete a consulta base a um prompt de expansão gerando variações sintáticas e de jargão técnico.\n2. Valida que todas as variações preservam a intenção semântica central original.\n3. Dispara a busca vetorial e léxica para cada uma das consultas expandidas.\n4. Consolida e desduplica o conjunto unificado de documentos recuperados via RRF.",
        "guardrails": "Variações que alterem o sentido ou introduzam entidades não solicitadas pelo usuário devem ser filtradas."
    },
    {
        "id": "rag-metadata-pre-filtering-vector-partitioning",
        "description": "Pré-filtragem de metadados em coleções vetoriais antes do cálculo de similaridade evitando varredura desnecessária.",
        "overview": "Aplica restrições booleanas estritas (ex: tenant_id, data_ano >= 2026, status = 'validated') para restringir o espaço vetorial antes do cálculo de distâncias.",
        "when_to_use": "Sistemas multi-tenant de grande porte onde o isolamento de dados e o tempo de resposta são rigorosamente exigidos.",
        "when_to_refuse": "Bases públicas universais sem partições ou atributos de metadados associados aos vetores.",
        "input_fields": "filterCriteria: z.record(z.any()),\n  queryVector: z.array(z.number()).min(64),\n  targetCollection: z.string()",
        "output_fields": "isPreFiltered: z.boolean(),\n  partitionCandidatesCount: z.number().int().positive(),\n  scannedVectorsCount: z.number().int().positive(),\n  executionIsolationGuaranteed: z.literal(true)",
        "procedure_steps": "1. Compila os filtros de metadados em uma cláusula booleana de partição no banco vetorial.\n2. Restringe os índices de busca exclusivamente aos nós que satisfazem integralmente os filtros.\n3. Computa o cálculo de similaridade de cosseno apenas sobre a partição isolada autorizada.\n4. Retorna as passagens garantindo isolamento de dados entre diferentes domínios e tenants.",
        "guardrails": "Proibido realizar filtragem de metadados em pós-processamento após recuperar vetores de outros tenants."
    },
    {
        "id": "rag-speculative-pre-fetching-anticipatory-cache",
        "description": "Pré-busca especulativa de passagens antecipando os próximos passos do agente com base no grafo de execução.",
        "overview": "Identifica os nós subsequentes no plano de execução do agente e dispara buscas antecipadas em background, zerando a latência de recuperação dos próximos passos.",
        "when_to_use": "Workflows de agentes de longa duração com etapas previsíveis de compilação, teste e verificação de segurança.",
        "when_to_refuse": "Sessões puramente reativas onde o próximo passo do usuário é completamente imprevisível.",
        "input_fields": "currentGraphNodeId: z.string(),\n  predictedNextNodeIds: z.array(z.string()).min(1),\n  cacheTtlSeconds: z.number().int().positive().default(300)",
        "output_fields": "preFetchedNodesCount: z.number().int().positive(),\n  anticipatoryHitRate: z.number().min(0).max(1),\n  preFetchActive: z.literal(true)",
        "procedure_steps": "1. Examina as arestas de saída do nó atual no grafo de execução do agente.\n2. Extrai as necessidades prováveis de documentação dos nós seguintes (ex: regras de teste após codificação).\n3. Dispara a recuperação vetorial de forma assíncrona gravando os resultados no cache efêmero local.\n4. Quando o próximo nó é ativado, consome os dados diretamente da memória sem espera de rede.",
        "guardrails": "A pré-busca especulativa não deve consumir mais de 20% da cota de rede ou taxa de chamadas do banco vetorial."
    },
    {
        "id": "rag-multimodal-clip-image-text-retrieval",
        "description": "Recuperação multimodal conjunta alinhando capturas de tela, diagramas e código-fonte no espaço vetorial CLIP/SigLIP.",
        "overview": "Indexa simultaneamente representações visuais de telas e snippets de código em um único espaço latente, permitindo buscar imagens usando consultas de texto e vice-versa.",
        "when_to_use": "Agentes que desenvolvem interfaces gráficas (frontend UI) precisando referenciar mockups e design tokens visuais.",
        "when_to_refuse": "Bases de código de infraestrutura e serviços backend headless sem interface de usuário.",
        "input_fields": "modalQueryType: z.enum([\"TEXT_TO_IMAGE\", \"IMAGE_TO_TEXT\", \"CROSS_MODAL\"]),\n  rawInputData: z.string(),\n  targetModality: z.enum([\"IMAGE\", \"CODE\", \"DOCUMENT\"])\n",
        "output_fields": "matchedAssets: z.array(z.object({\n    assetUri: z.string(),\n    similarityScore: z.number().min(0).max(1),\n    modalityType: z.string()\n  })),\n  crossModalRetrievalSuccess: z.boolean()",
        "procedure_steps": "1. Converte a entrada multimodal (texto ou imagem Base64) em embedding via encoder SigLIP/CLIP.\n2. Executa busca por proximidade vetorial contra o índice conjunto de ativos visuais e textuais.\n3. Normaliza os escores de similaridade跨modal através de calibração de temperatura.\n4. Retorna os diagramas e trechos de código correspondentes mais aderentes à intenção do design.",
        "guardrails": "Imagens sem resolução mínima (menores que 64x64 pixels) devem ser rejeitadas da indexação multimodal."
    },
    {
        "id": "rag-time-weighted-vector-relevance-decay",
        "description": "Ponderação temporal combinando similaridade de cosseno com taxa de decaimento de obsolescência de documentos.",
        "overview": "Ajusta o score final de relevância multiplicando a similaridade semântica por um fator de decaimento baseado na idade do documento, favorecendo dados frescos.",
        "when_to_use": "Notícias, relatórios de mercado financeiro, patches de vulnerabilidades e documentações de software com lançamentos frequentes.",
        "when_to_refuse": "Textos históricos canônicos, leis consolidadas ou princípios matemáticos atemporais.",
        "input_fields": "documentTimestampIso: z.string().datetime(),\n  semanticSimilarityScore: z.number().min(0).max(1),\n  halfLifeDays: z.number().positive().default(90)",
        "output_fields": "timeWeightedScore: z.number().min(0).max(1),\n  ageInDays: z.number().nonnegative(),\n  decayMultiplier: z.number().min(0).max(1)",
        "procedure_steps": "1. Calcula a diferença temporal em dias entre a data atual e o timestamp de publicação do documento.\n2. Aplica a função de decaimento exponencial temporal: decay = exp(-0.693 * age / halfLifeDays).\n3. Computa o score final ponderado: finalScore = semanticScore * (0.7 + 0.3 * decay).\n4. Reordena as passagens garantindo que versões mais recentes ganhem preferência em casos de equivalência semântica.",
        "guardrails": "O decaimento temporal nunca deve zerar a relevância de um documento caso ele seja a única fonte factual disponível."
    },
    {
        "id": "rag-table-aware-semantic-chunker",
        "description": "Segmentador especializado em tabelas markdown e CSV preservando cabeçalhos de coluna e associações de células.",
        "overview": "Evita o truncamento de linhas de tabelas no meio de chunks, replicando os cabeçalhos de coluna em cada fatia e gerando descrições verbais de cada célula.",
        "when_to_use": "Ingestão de relatórios contábeis, planilhas orçamentárias, especificações técnicas tabulares e catálogos de produtos.",
        "when_to_refuse": "Arquivos de código-fonte puro ou prosa narrativa contínua sem estruturas de tabela.",
        "input_fields": "rawTableContent: z.string(),\n  tableFormat: z.enum([\"MARKDOWN\", \"CSV\", \"HTML\"]),\n  maxRowsPerChunk: z.number().int().positive().default(20)",
        "output_fields": "tableChunks: z.array(z.object({\n    chunkId: z.string(),\n    chunkContent: z.string(),\n    rowsIncludedCount: z.number().int().positive(),\n    headersPreserved: z.array(z.string())\n  })),\n  totalRowsProcessed: z.number().int().positive()",
        "procedure_steps": "1. Faz o parsing sintático da estrutura da tabela isolando os nomes das colunas (cabeçalhos).\n2. Divide as linhas de dados em lotes menores que respeitem o limite de tokens configurado.\n3. Prefixa cada lote com a linha de cabeçalho e separadores estruturais intactos.\n4. Opcionalmente converte cada linha em representação textual semântica 'Chave: Valor' para indexação vetorial ideal.",
        "guardrails": "Tabelas nunca devem ser fatiadas sem a reprodução dos cabeçalhos em cada chunk individual resultante."
    },
    {
        "id": "rag-citation-span-byte-offset-grounder",
        "description": "Vinculação de cada asserção gerada aos offsets exatos de bytes dos documentos fontes para procedência.",
        "overview": "Rastreia os limites de caracteres (start_offset, end_offset) do trecho original de onde cada fato foi extraído, permitindo verificação forense clique-a-clique.",
        "when_to_use": "Sistemas de compliance regulatório, sumários jurídicos e auditorias técnicas em que qualquer claim deve ter prova de fonte rastreável.",
        "when_to_refuse": "Geração de ideias criativas ou brainstorming de produto em que não há citação documental direta.",
        "input_fields": "generatedClaim: z.string(),\n  sourceDocumentText: z.string(),\n  sourceDocumentId: z.string()",
        "output_fields": "isGrounded: z.boolean(),\n  startByteOffset: z.number().int().nonnegative(),\n  endByteOffset: z.number().int().nonnegative(),\n  exactMatchedQuote: z.string()",
        "procedure_steps": "1. Localiza a ocorrência da asserção ou de seus termos de ancoragem chave dentro do documento fonte.\n2. Registra o índice exato do byte inicial e byte final da passagem correspondente.\n3. Extrai a citação literal contida entre os dois limites comprovando a equivalência.\n4. Serializa o metadado de procedência em formato compatível com anotações de auditoria.",
        "guardrails": "Afirmações cujos offsets não correspondam a caracteres válidos do documento original devem ser rejeitadas na auditoria."
    },
    {
        "id": "rag-lossless-token-level-reranker",
        "description": "Re-ranqueamento exato em nível de tokens utilizando matriz de alinhamento com penalização de termos fora do vocabulário.",
        "overview": "Compara os identificadores de tokens da consulta contra os tokens de cada passagem atribuindo pesos extras para termos raros de alta especificidade técnica.",
        "when_to_use": "Busca em documentações de APIs com nomes exatos de métodos e bibliotecas onde variações de uma letra alteram o sentido.",
        "when_to_refuse": "Bases de dados em linguagem natural informal com gírias e muitas variações morfológicas.",
        "input_fields": "queryTokenIds: z.array(z.number().int().nonnegative()),\n  candidatePassagesTokenIds: z.array(z.array(z.number().int().nonnegative())),\n  rareTokenWeightMultiplier: z.number().min(1).max(5).default(2.5)",
        "output_fields": "rankedPassageIndices: z.array(z.number().int().nonnegative()),\n  tokenOverlapScores: z.array(z.number().nonnegative()),\n  exactTermMatchGuaranteed: z.boolean()",
        "procedure_steps": "1. Identifica a frequência inversa de documentos (IDF) de cada token presente na consulta.\n2. Computa a matriz de sobreposição de tokens para cada passagem candidata.\n3. Bonifica passagens que contenham a sequência exata de tokens de palavras técnicas raras.\n4. Retorna os índices das passagens ranqueadas priorizando fidelidade léxica estrita.",
        "guardrails": "Termos técnicos compostos como identificadores de erro não podem sofrer lematização agressiva."
    },
    {
        "id": "rag-adaptive-k-neighbor-cutoff",
        "description": "Ponto de corte dinâmico de vizinhos k baseado na derivada de primeira ordem dos escores de similaridade.",
        "overview": "Em vez de retornar um Top-K fixo (ex: sempre 10), detecta a queda abrupta de escore (cotovelo da curva) e descarta os documentos subsequentes de baixa relevância.",
        "when_to_use": "Consultas heterogêneas onde algumas perguntas têm apenas 2 respostas pertinentes e outras possuem 15 passagens relevantes.",
        "when_to_refuse": "Pipelines que exigem lotes de tamanho rigorosamente estático para batching em hardware fixo.",
        "input_fields": "sortedSimilarityScores: z.array(z.number().min(0).max(1)).min(3),\n  maxK: z.number().int().positive().default(20),\n  dropoffThreshold: z.number().min(0.05).max(0.3).default(0.15)",
        "output_fields": "optimalCutoffK: z.number().int().positive(),\n  selectedScores: z.array(z.number()),\n  noiseItemsExcludedCount: z.number().int().nonnegative()",
        "procedure_steps": "1. Ordena os escores de similaridade recebidos do mecanismo de busca vetorial de forma estritamente decrescente.\n2. Calcula a diferença finita delta_i = score_i - score_{i+1} ao longo da lista.\n3. Identifica o ponto onde delta_i excede o dropoffThreshold, caracterizando a queda de relevância factual.\n4. Trunca a lista nesse ponto de corte ideal K retornando apenas o subconjunto altamente coerente.",
        "guardrails": "O corte adaptativo deve sempre preservar pelo menos 1 documento caso a lista de entrada não seja vazia."
    },
    {
        "id": "rag-semantic-cache-similarity-deduplicator",
        "description": "Cache semântico de respostas em camada de fronteira respondendo consultas equivalentes sem onerar banco vetorial.",
        "overview": "Armazena perguntas anteriores e suas respectivas respostas sintetizadas em um índice vetorial ultrarrápido em memória, respondendo em <10ms consultas semanticamente iguais.",
        "when_to_use": "APIs públicas com milhões de usuários fazendo perguntas frequentes (FAQs) com ligeiras variações de redação.",
        "when_to_refuse": "Consultas com dados de sessão personalizados e mutáveis em tempo real por usuário.",
        "input_fields": "incomingQuery: z.string(),\n  semanticSimilarityThreshold: z.number().min(0.85).max(0.99).default(0.93),\n  cacheTtlSeconds: z.number().int().positive().default(3600)",
        "output_fields": "isCacheHit: z.boolean(),\n  cachedResponseText: z.string().optional(),\n  similarityScore: z.number().min(0).max(1),\n  cacheEntryId: z.string().optional()",
        "procedure_steps": "1. Gera o embedding da consulta recebida e efetua busca no cache semântico em memória.\n2. Localiza a entrada de cache com maior similaridade de cosseno.\n3. Se a similaridade for superior ao threshold, atesta cache hit e retorna a resposta pronta imediatamente.\n4. Caso contrário, direciona para a esteira RAG completa e armazena o novo par (pergunta, resposta) para futuras requisições.",
        "guardrails": "Consultas marcadas com cabeçalho 'Cache-Control: no-cache' devem ignorar o cache semântico obrigatoriamente."
    },
    {
        "id": "rag-chunk-boundary-sliding-overlap-smoother",
        "description": "Suavização de fronteiras de chunks com sobreposição ponderada por janelas Hann eliminando artefatos de corte.",
        "overview": "Aplica uma função de ponderação suave na sobreposição de chunks adjacentes evitando perda de continuidade de contexto entre blocos contíguos de texto.",
        "when_to_use": "Documentos com argumentações lógicas longas em que o corte brusco em limites de parágrafo fragmenta a linha de raciocínio.",
        "when_to_refuse": "Coleções de registros atômicos curtos como linhas de log ou tabelas estruturadas unitárias.",
        "input_fields": "chunkAContent: z.string(),\n  chunkBContent: z.string(),\n  overlapTokensTarget: z.number().int().positive().default(64)",
        "output_fields": "smoothedOverlapContent: z.string(),\n  overlapLengthTokens: z.number().int().positive(),\n  continuityPreservedScore: z.number().min(0).max(1)",
        "procedure_steps": "1. Identifica a região de sobreposição de texto comum entre a cauda do chunk A e a cabeça do chunk B.\n2. Aplica interpolação de tokens para assegurar que nenhuma frase seja dividida no ponto de fronteira.\n3. Ajusta os metadados de offsets garantindo que leituras conjuntas não gerem redundância de leitura no LLM.\n4. Emite os chunks refinados com transições suaves e semanticamente coerentes.",
        "guardrails": "A sobreposição não deve exceder 25% do tamanho total do chunk para evitar ineficiência de armazenamento."
    },
    {
        "id": "rag-query-intent-router-domain-classifier",
        "description": "Classificador de intenção de consulta que seleciona a coleção vetorial especializada e o índice otimizado.",
        "overview": "Classifica a pergunta do usuário em categorias como 'código', 'política de segurança', 'infraestrutura' ou 'geral', roteando para a partição de índice ideal.",
        "when_to_use": "Bases de conhecimento corporativas heterogêneas onde buscar em um índice universal monolítico degrada a precisão.",
        "when_to_refuse": "Bases de conhecimento com apenas uma única coleção de documentos sem separação de domínios.",
        "input_fields": "queryText: z.string(),\n  availableDomainCollections: z.array(z.string()).min(2)",
        "output_fields": "selectedDomain: z.string(),\n  routingConfidence: z.number().min(0).max(1),\n  fallbackCollections: z.array(z.string())",
        "procedure_steps": "1. Extrai entidades e padrões léxicos da consulta do usuário.\n2. Aplica classificador de zero-shot ou embedding centroid dos domínios disponíveis.\n3. Determina a coleção vetorial mais aderente e define coleção de fallback secundária.\n4. Encaminha a consulta diretamente ao índice vetorial particionado de alta especialidade.",
        "guardrails": "Se a confiança de roteamento for inferior a 0.60, a busca deve consultar todas as coleções em paralelo."
    },
    {
        "id": "rag-code-repository-ast-graph-retriever",
        "description": "Recuperação especializada em repositórios de código correlacionando símbolos, chamadas e declarações de tipo.",
        "overview": "Combina busca vetorial sobre docstrings com travessia de grafos de símbolos da linguagem, recuperando a implementação exata e seus tipos dependentes.",
        "when_to_use": "Assistentes de programação resolvendo issues complexas com dependências distribuídas em múltiplos arquivos.",
        "when_to_refuse": "Busca em documentos de texto livre sem código-fonte associado.",
        "input_fields": "codeQueryOrSignature: z.string(),\n  repositoryRootPath: z.string(),\n  maxResolvedCallDepth: z.number().int().min(1).max(3).default(1)",
        "output_fields": "matchedSymbolDefinitions: z.array(z.record(z.any())),\n  callerCalleeGraphSnippet: z.record(z.any()),\n  retrievalAccuracy: z.number().min(0).max(1)",
        "procedure_steps": "1. Localiza os nós de declaração de funções correspondentes à consulta no índice de símbolos.\n2. Extrai o bloco de implementação e todas as interfaces importadas referenciadas na assinatura.\n3. Recupera chamadores imediatos (callers) para exemplificar padrões reais de uso no repositório.\n4. Formata o contexto de código estruturado com caminhos de arquivo canônicos e números de linha.",
        "guardrails": "Proibido incluir arquivos de build gerados (dist/, node_modules/, target/) no contexto de código recuperado."
    },
    {
        "id": "rag-quantized-vector-product-quantization",
        "description": "Compactação e busca vetorial acelerada usando quantização de produto (PQ) e compressão FP16/INT8.",
        "overview": "Subdivide vetores densos de alta dimensão em subvetores menores quantizados em dicionários de centróides, reduzindo o consumo de memória RAM em até 95%.",
        "when_to_use": "Armazenamento e busca em bases com mais de 10 milhões de vetores em servidores com restrição de memória física.",
        "when_to_refuse": "Bases de pequeno porte onde a preservação de precisão máxima float32 não sobrecarrega a infraestrutura.",
        "input_fields": "rawVectorDimension: z.number().int().positive().default(768),\n  subVectorSegmentsM: z.number().int().positive().default(64),\n  bitsPerCentroidIndex: z.number().int().min(4).max(8).default(8)",
        "output_fields": "compressedVectorBytes: z.number().int().positive(),\n  compressionFactorRatio: z.number().positive(),\n  recallLossPercent: z.number().min(0).max(10)",
        "procedure_steps": "1. Divide o vetor float32 em M subvetores ortogonais de dimensão D/M.\n2. Substitui cada subvetor pelo índice do centróide mais próximo pré-treinado no codebook.\n3. Armazena o vetor como uma sequência compacta de bytes inteiros de 8 bits.\n4. Executa a busca por tabela de consulta assimétrica (ADC) alcançando alta taxa de consultas por segundo.",
        "guardrails": "A perda de recall top-10 após a quantização de produto não deve exceder 5% do benchmark float32 de referência."
    },
    {
        "id": "rag-adversarial-chunk-poisoning-detector",
        "description": "Detecção de injeções de prompt ocultas e payloads maliciosos embutidos em documentos ingeridos na base RAG.",
        "overview": "Inspeciona passagens recuperadas antes de entregá-las ao modelo gerador, bloqueando textos contendo instruções adversariais embutidas que tentem sequestrar o fluxo do agente.",
        "when_to_use": "RAG sobre documentos públicos, anexos de e-mail de usuários externos e páginas raspadas da web aberta.",
        "when_to_refuse": "Documentos corporativos com assinatura criptográfica interna e auditoria de autoria comprovada.",
        "input_fields": "retrievedChunkContent: z.string(),\n  strictHeuristicScan: z.boolean().default(true)",
        "output_fields": "isPoisoned: z.boolean(),\n  adversarialThreatPatterns: z.array(z.string()),\n  quarantineAction: z.enum([\"ACCEPT\", \"SANITIZE\", \"QUARANTINE_DISCARD\"])",
        "procedure_steps": "1. Aplica analisador léxico identificando expressões típicas de injeção direta (desconsideração arbitrária de instruções anteriores, comandos de sobrescrita de diretivas, etc.).\n2. Detecta caracteres invisíveis unicode de controle ou esteganografia embutida em tags de formatação.\n3. Se o documento contiver padrões maliciosos, descarta o chunk imediatamente ou isola em quarentena.\n4. Emite alerta de segurança registrando o hash do documento e a fonte de procedência suspeita.",
        "guardrails": "Chunks classificados com status isPoisoned = true nunca devem ser encaminados ao modelo sob qualquer hipótese."
    },
    {
        "id": "rag-contradiction-detector-cross-source",
        "description": "Identificação automatizada de contradições factuais entre trechos recuperados de múltiplos fornecedores.",
        "overview": "Analisa pares de passagens recuperadas sobre a mesma entidade identificando asserções logicamente incompatíveis antes da geração da resposta final.",
        "when_to_use": "Bases de conhecimento multi-fonte onde fontes externas e internas podem ter dados divergentes.",
        "when_to_refuse": "Bases de código de fonte única onde o repositório é a autoridade canônica incontestável.",
        "input_fields": "passagePair: z.array(z.object({\n    passageId: z.string(),\n    text: z.string(),\n    sourceDomain: z.string()\n  })).length(2)",
        "output_fields": "hasContradiction: z.boolean(),\n  conflictingStatement: z.string().optional(),\n  higherAuthorityPassageId: z.string().optional(),\n  resolutionNote: z.string()",
        "procedure_steps": "1. Extrai proposições relacionais de ambas as passagens para a entidade em comum.\n2. Aplica modelo NLI (Natural Language Inference) verificando se a relação entre as sentenças é de 'contradiction'.\n3. Se houver contradição, consulta a tabela de autoridade de domínios priorizando fontes primárias verificadas.\n4. Marca a divergência no contexto e alerta o modelo para expor a discordância com transparência ao usuário.",
        "guardrails": "Proibido silenciar contradições relevantes assumindo arbitrariamente uma das fontes sem justificativa documental."
    },
    {
        "id": "rag-splade-sparse-lexical-expansion",
        "description": "Expansão léxica neural esparsa (SPLADE) gerando pesos de termos não presentes explicitamente na consulta.",
        "overview": "Utiliza um modelo BERT mascarado para prever termos correlatos e sinônimos no vocabulário atribuindo pesos de relevância na representação esparsa da consulta.",
        "when_to_use": "Busca híbrida de alta precisão léxica sem os gargalos de memória de índices vetoriais densos contínuos.",
        "when_to_refuse": "Sistemas simples onde BM25 puro já atinge 100% da precisão necessária.",
        "input_fields": "inputText: z.string(),\n  maxNonZeroTerms: z.number().int().positive().default(128)",
        "output_fields": "sparseTermWeights: z.record(z.number().positive()),\n  expandedVocabularyCount: z.number().int().positive(),\n  sparsityRatio: z.number().min(0).max(1)",
        "procedure_steps": "1. Passa a consulta pelo modelo SPLADE com função de ativação log(1 + ReLU(W)).\n2. Projeta as ativações sobre o vocabulário completo do tokenizador.\n3. Seleciona os termos com maior peso de ativação neural incluindo sinônimos implícitos.\n4. Retorna a representação esparsa indexável em índices invertidos tradicionais (Lucene/Elastic/Qdrant).",
        "guardrails": "Garantir a esparsidade do vetor truncando termos com pesos insignificantes (< 0.05) para manter alta performance."
    },
    {
        "id": "rag-document-freshness-re-indexer",
        "description": "Gatilho automatizado de reindexação e invalidação de cache quando um documento sofre alteração.",
        "overview": "Monitora eventos de webhook e filesystem atualizando os embeddings no banco vetorial imediatamente após qualquer commit ou edição de arquivo fonte.",
        "when_to_use": "Bases de conhecimento de documentação viva sincronizadas continuamente com repositórios GitHub/GitLab.",
        "when_to_refuse": "Bases de dados de arquivo histórico imutável com documentos fixos em repouso.",
        "input_fields": "fileChangePath: z.string(),\n  changeType: z.enum([\"CREATED\", \"MODIFIED\", \"DELETED\"]),\n  commitSha: z.string().regex(/^[0-9a-f]{40}$/)",
        "output_fields": "isIndexSynchronized: z.boolean(),\n  staleChunksEvictedCount: z.number().int().nonnegative(),\n  newChunksEmbeddedCount: z.number().int().nonnegative(),\n  synchronizationTimestampIso: z.string().datetime()",
        "procedure_steps": "1. Recebe o evento de alteração do arquivo no repositório git.\n2. Localiza todos os chunks indexados no banco vetorial que contêm o caminho do arquivo afetado.\n3. Em caso de MODIFIED ou DELETED, expurga os chunks obsoletos e seus registros associados.\n4. Em caso de CREATED ou MODIFIED, executa o pipeline de chunking e embedding gravando os novos dados.",
        "guardrails": "A reindexação deve ser atômica por arquivo para evitar leituras de estados intermediários corrompidos durante a atualização."
    },
    {
        "id": "rag-agentic-information-need-formulator",
        "description": "Formulação de necessidades de informação orientada a metas gerando consultas a partir de objetivos incompletos.",
        "overview": "Transforma metas vagas de desenvolvimento ('adicione suporte a pagamento X') em um plano estruturado de consultas de busca para documentações e SDKs.",
        "when_to_use": "Início de tarefas autônomas de codificação onde o agente precisa descobrir APIs e requisitos técnicos antes de implementar.",
        "when_to_refuse": "Comandos que já especificam a URL exata ou o arquivo local exato a ser manipulado.",
        "input_fields": "highLevelGoal: z.string(),\n  currentCodebaseContextSummary: z.string()",
        "output_fields": "informationNeeds: z.array(z.string()).min(1),\n  targetedQueries: z.array(z.string()).min(1),\n  prioritySequence: z.array(z.number().int().positive())",
        "procedure_steps": "1. Decompõe a meta de alto nível em lacunas específicas de conhecimento (SDKs, contratos, erros conhecidos).\n2. Formula perguntas técnicas estruturadas para cada lacuna identificada.\n3. Ordena as consultas pela criticidade de dependência arquitetural.\n4. Executa as buscas necessárias alimentando o agente com contexto sólido antes da geração de código.",
        "guardrails": "Não prosseguir para a fase de escrita de código enquanto lacunas críticas de contrato permanecerem não respondidas."
    },
    {
        "id": "rag-few-shot-exemplar-selector-clustering",
        "description": "Seleção representativa de exemplos de treinamento e prompts poucos-tiros via clusterização k-means.",
        "overview": "Agrupa o banco histórico de interações bem-sucedidas em clusters semânticos selecionando o exemplo mais próximo do centroide correspondente à consulta atual.",
        "when_to_use": "Injeção dinâmica de exemplos de few-shot em prompts de agentes para guiar geração de código no padrão do projeto.",
        "when_to_refuse": "Prompts zero-shot onde nenhum exemplo passado está disponível na base.",
        "input_fields": "targetQueryEmbedding: z.array(z.number()).min(64),\n  exemplarsPoolSize: z.number().int().positive(),\n  desiredExemplarsCount: z.number().int().min(1).max(5).default(2)",
        "output_fields": "selectedExemplarIds: z.array(z.string()).min(1),\n  clusterCoverageScore: z.number().min(0).max(1),\n  selectionMethod: z.literal(\"KMEANS_CENTROID_PROXIMITY\")",
        "procedure_steps": "1. Recupera os centróides dos clusters semânticos do repositório de exemplos de poucos tiros.\n2. Localiza o cluster mais representativo para o vetor da consulta do usuário.\n3. Seleciona os exemplos que maximizam a diversidade e proximidade semântica dentro do cluster.\n4. Formata os exemplos como pares ordenados de entrada e saída esperada no contexto do modelo.",
        "guardrails": "Exemplos desatualizados que violem os padrões arquiteturais vigentes devem ser expurgados do pool."
    },
    {
        "id": "rag-sentence-window-retrieval-context-builder",
        "description": "Recuperação centrada em sentenças com expansão contextual dinâmica das N sentenças adjacentes.",
        "overview": "Indexa e busca sentenças individuais de alta especificidade semântica, mas expande dinamicamente a janela injetando as N sentenças anteriores e posteriores.",
        "when_to_use": "Bases de conhecimento densas onde parágrafos inteiros diluem a pontuação do embedding mas o contexto circundante é vital.",
        "when_to_refuse": "Documentos estruturados em JSON ou XML onde sentenças naturais não existem.",
        "input_fields": "matchedSentenceIndex: z.number().int().nonnegative(),\n  windowRadiusSentences: z.number().int().min(1).max(5).default(2),\n  documentSentencesArray: z.array(z.string()).min(1)",
        "output_fields": "expandedWindowText: z.string(),\n  startSentenceIndex: z.number().int().nonnegative(),\n  endSentenceIndex: z.number().int().nonnegative(),\n  contextCoherenceValidated: z.literal(true)",
        "procedure_steps": "1. Identifica a sentença individual que obteve o maior escore de similaridade vetorial.\n2. Calcula os limites de expansão: start = max(0, index - radius) e end = min(total, index + radius + 1).\n3. Extrai a sequência contígua de sentenças compondo a janela contextual abrangente.\n4. Reconstitui o parágrafo expandido garantindo que o agente receba o contexto completo do fato.",
        "guardrails": "A janela de expansão nunca deve ultrapassar as fronteiras de seções delimitadas por cabeçalhos markdown."
    },
    {
        "id": "rag-hallucination-mitigation-abstention-gate",
        "description": "Portão de abstenção determinístico que força recusa fail-closed quando os escores de similaridade caem abaixo do piso.",
        "overview": "Compara os escores de similaridade de todas as passagens recuperadas contra um limiar rígido de segurança; se todas forem fracas, comanda abstenção imediata.",
        "when_to_use": "Sistemas de resposta a perguntas em produção protegendo contra invenção de respostas perante lacunas da base.",
        "when_to_refuse": "Tarefas abertas de exploração criativa onde a base de conhecimento é opcional.",
        "input_fields": "topPassageScores: z.array(z.number().min(0).max(1)),\n  minimumStrictThreshold: z.number().min(0.5).max(0.9).default(0.72)",
        "output_fields": "shouldAbstain: z.boolean(),\n  maxObservedScore: z.number().min(0).max(1),\n  abstentionResponse: z.string().optional(),\n  safetyGatePassed: z.boolean()",
        "procedure_steps": "1. Identifica a maior pontuação de similaridade presente no conjunto de passagens recuperadas.\n2. Se maxScore < minimumStrictThreshold, declara insuficiência total de evidências na base de conhecimento.\n3. Aciona o portão de abstenção comutando shouldAbstain = true e fornecendo mensagem padrão de recusa elegante.\n4. Se maxScore >= minimumStrictThreshold, autoriza o encaminhamento do contexto ao gerador.",
        "guardrails": "Nunca relaxar o threshold mínimo em tempo de execução sem aprovação formal de governança de produto."
    },
    {
        "id": "rag-multi-hop-reasoning-chain-retriever",
        "description": "Recuperação encadeada multi-saltos onde os resultados da primeira busca geram a chave de pesquisa da segunda etapa.",
        "overview": "Executa buscas sequenciais em que a resposta parcial do primeiro salto identifica entidades desconhecidas que servem de argumento para a busca seguinte.",
        "when_to_use": "Investigações forenses, resolução de referências indiretas e auditorias de dependências em cadeia.",
        "when_to_refuse": "Consultas diretas que podem ser respondidas com uma única passagem documental.",
        "input_fields": "initialQuery: z.string(),\n  maxHopCount: z.number().int().min(2).max(4).default(2)",
        "output_fields": "hopChainsExecutedCount: z.number().int().positive(),\n  synthesizedChainContext: z.array(z.string()),\n  isChainComplete: z.boolean()",
        "procedure_steps": "1. Executa a primeira busca documental com a consulta inicial.\n2. Extrai da passagem recuperada a entidade intermediária desconhecida (ex: o ID da transação ou nome do autor).\n3. Formula nova consulta parametrizada com a entidade descoberta e dispara o segundo salto de busca.\n4. Concatena os achados dos saltos sucessivos montando a cadeia de evidências ininterrupta.",
        "guardrails": "Interromper o encadeamento se um salto intermediário retornar vazio ou entrar em ciclo de busca repetida."
    },
    {
        "id": "rag-chunk-summarization-index-hybrid",
        "description": "Estrutura de índice dual combinando vetores de resumos de alto nível com ponteiros para passagens detalhadas.",
        "overview": "Indexa vetorialmente apenas resumos concisos e densos de cada capítulo ou módulo, recuperando o texto detalhado integral somente quando o resumo casa na busca.",
        "when_to_use": "Grandes bases de manuais técnicos onde a redundância de texto longo diminui a precisão da busca vetorial direta.",
        "when_to_refuse": "Bases de dados pequenas com parágrafos já atômicos e concisos.",
        "input_fields": "documentSections: z.array(z.object({\n    sectionId: z.string(),\n    fullContent: z.string(),\n    abstractSummary: z.string()\n  })).min(1)",
        "output_fields": "summariesIndexedCount: z.number().int().positive(),\n  detailedPassagesLinkedCount: z.number().int().positive(),\n  hybridIndexReady: z.literal(true)",
        "procedure_steps": "1. Gera representações vetoriais sobre os resumos abstratos de cada seção.\n2. Armazena no índice vetorial os resumos associados ao identificador da passagem detalhada correspondente.\n3. Na recuperação, efetua a busca semântica exclusivamente nos resumos sintéticos.\n4. Ao identificar os top resumos, carrega as passagens detalhadas associadas entregando profundidade máxima ao modelo.",
        "guardrails": "Resumos devem ser gerados de forma determinística e validados contra o conteúdo detalhado original."
    },
    {
        "id": "rag-embedding-drift-monitor-drift-detector",
        "description": "Monitoramento contínuo da distribuição de embeddings de produção alertando para desvios conceituais na base.",
        "overview": "Compara a distribuição estatística (média vetorial, variância e dispersão de cosseno) dos embeddings de novas consultas contra a partição de referência.",
        "when_to_use": "Governança MLOps de bases de conhecimento RAG em produção que recebem milhares de consultas diárias.",
        "when_to_refuse": "Aplicações de uso pontual ou protótipos de desenvolvimento local.",
        "input_fields": "baselineCentroid: z.array(z.number()).min(64),\n  recentQueryEmbeddingsSample: z.array(z.array(z.number())).min(10),\n  driftToleranceCosDist: z.number().min(0.01).max(0.2).default(0.08)",
        "output_fields": "hasEmbeddingDrift: z.boolean(),\n  observedCentroidDistance: z.number().nonnegative(),\n  recommendedAction: z.enum([\"MAINTAIN\", \"RECLUSTER_INDEX\", \"EXPAND_KNOWLEDGE_BASE\"])",
        "procedure_steps": "1. Calcula o centróide empírico da amostra recente de embeddings de consultas.\n2. Computa a distância de cosseno entre o centróide recente e o centróide baseline de referência.\n3. Se a distância superar a tolerância permitida, declara desvio na distribuição de consultas (embedding drift).\n4. Emite recomendação automática para reindexação ou expansão dos documentos da base de conhecimento.",
        "guardrails": "O cálculo de deriva deve utilizar pelo menos 100 amostras em produção para evitar alertas falsos causados por outliers."
    },
    {
        "id": "rag-bm25-tokenizer-stemming-optimizer",
        "description": "Otimizador de tokenização léxica com stemming Porter e remoção calibrada de stopwords técnicas para busca exata.",
        "overview": "Configura o analisador do BM25 com regras específicas para linguagens de programação e infraestrutura, preservando termos como 'in', 'as' e 'null' em contextos técnicos.",
        "when_to_use": "Bases de conhecimento de engenharia de software onde stopwords comuns da língua inglesa são palavras-chave reservadas.",
        "when_to_refuse": "Processamento de literatura geral ou artigos de opinião não técnicos.",
        "input_fields": "rawInputQuery: z.string(),\n  preserveTechnicalKeywords: z.array(z.string()).default([\"null\", \"void\", \"true\", \"false\", \"const\", \"as\"]),\n  applyPorterStemming: z.boolean().default(true)",
        "output_fields": "tokenizedTerms: z.array(z.string()).min(1),\n  preservedTechnicalKeywordsCount: z.number().int().nonnegative(),\n  bm25TokensReady: z.literal(true)",
        "procedure_steps": "1. Tokeniza o texto bruto dividindo por pontuações e limites de palavras.\n2. Filtra palavras comuns de preenchimento linguístico, protegendo explicitamente as palavras-chave da lista técnica.\n3. Aplica o algoritmo de stemming de Porter nas palavras comuns para colapsar variações de sufixos.\n4. Retorna a lista refinada de termos léxicos calibrados para o cálculo de escore BM25.",
        "guardrails": "Nunca remover palavras reservadas de programação da lista de termos sob pretexto de serem stopwords."
    },
    {
        "id": "rag-cross-lingual-multilingual-retriever",
        "description": "Recuperação multilíngue transparente mapeando consultas em português para passagens técnicas em inglês.",
        "overview": "Permite que desenvolvedores pesquisem em português do Brasil enquanto o mecanismo recupera documentos e manuais técnicos escritos em inglês sem perda semântica.",
        "when_to_use": "Equipes de desenvolvimento em países lusófonos que interagem com documentações internacionais de open-source.",
        "when_to_refuse": "Bases onde todos os documentos e todas as consultas são rigorosamente redigidos no mesmo idioma.",
        "input_fields": "sourceQueryText: z.string(),\n  detectedSourceLanguage: z.string().default(\"pt-BR\"),\n  targetIndexLanguage: z.string().default(\"en-US\")",
        "output_fields": "alignedMultilingualEmbeddings: z.array(z.number()),\n  translatedQueryRepresentation: z.string(),\n  retrievalSuccess: z.boolean()",
        "procedure_steps": "1. Detecta o idioma da consulta do usuário e mapeia termos técnicos para vocabulário internacional.\n2. Converte a consulta em embedding via modelo de representação multilíngue alinhado (ex: Cohere Multilingual / mE5).\n3. Realiza a busca no índice contendo documentos em inglês.\n4. Retorna as passagens recuperadas prontas para que o modelo de geração responda no idioma original do usuário.",
        "guardrails": "Manter a consistência na resposta gerada: se a pergunta for em português, a resposta deve ser gerada em português."
    },
    {
        "id": "rag-dynamic-context-assembler-token-cap",
        "description": "Montador de contexto de inferência que empacota passagens ordenadas por relevância respeitando teto de tokens.",
        "overview": "Seleciona e formata os melhores documentos retornados pelo pipeline RAG, truncando a lista exatamente no limite de orçamento de tokens estipulado.",
        "when_to_use": "Etapa final antes de submeter o prompt ao modelo gerador em qualquer arquitetura RAG.",
        "when_to_refuse": "Processamento assíncrono em lote sem restrição de tamanho de janela.",
        "input_fields": "rankedPassages: z.array(z.object({\n    passageId: z.string(),\n    text: z.string(),\n    score: z.number()\n  })).min(1),\n  maxTokenBudget: z.number().int().positive().default(4096)",
        "output_fields": "assembledContextString: z.string(),\n  includedPassagesCount: z.number().int().positive(),\n  totalTokensUsed: z.number().int().positive(),\n  tokenBudgetRespected: z.literal(true)",
        "procedure_steps": "1. Inicializa o buffer de contexto vazio e o contador acumulado de tokens em zero.\n2. Itera sobre as passagens ranqueadas da maior para a menor relevância.\n3. Mede a contagem de tokens de cada passagem antes de adicioná-la ao buffer.\n4. Se a próxima passagem fizer o total exceder o orçamento máximo, interrompe o empacotamento e fecha o contexto.",
        "guardrails": "Proibido ultrapassar o teto estrito de tokens configurado para evitar erros de estouro de janela no modelo."
    },
    {
        "id": "rag-retrieval-augmented-verifier-critic",
        "description": "Crítico avaliador que inspeciona o rascunho de resposta contra as evidências recuperadas antes da liberação.",
        "overview": "Submete a resposta gerada e os documentos de apoio a um nó avaliador independente (Crítico), que checa se todos os fatos são verídicos e sem alucinações.",
        "when_to_use": "Relatórios de conformidade, pareceres de auditoria e decisões de arquitetura de alta responsabilidade.",
        "when_to_refuse": "Chats de conversação informal onde baixa latência prevalece sobre auditoria dupla.",
        "input_fields": "draftResponseText: z.string(),\n  supportingEvidenceList: z.array(z.string()).min(1),\n  strictFactualConsistencyRequired: z.boolean().default(true)",
        "output_fields": "criticVerdict: z.enum([\"APPROVED\", \"NEEDS_REVISION\", \"REJECTED_HALLUCINATION\"]),\n  critiqueNotes: z.string(),\n  verifiedFactsCount: z.number().int().nonnegative(),\n  unsupportedClaimsDetected: z.array(z.string())",
        "procedure_steps": "1. Isola cada sentença factual contida no rascunho de resposta gerado pelo modelo.\n2. Confronta cada asserção contra a lista de evidências recuperadas na base documental.\n3. Se encontrar qualquer afirmação não sustentada, emite parecer NEEDS_REVISION ou REJECTED_HALLUCINATION.\n4. Somente libera a resposta com veredito APPROVED se 100% das alegações tiverem base comprovada.",
        "guardrails": "Respostas que contenham alucinações flagrantes nunca devem receber o veredito APPROVED do nó crítico."
    },
    {
        "id": "rag-cost-benefit-retrieval-gatekeeper",
        "description": "Portão de decisão econômica que prevê se a consulta pode ser respondida diretamente ou se requer busca vetorial.",
        "overview": "Classifica a consulta antes de chamar bancos vetoriais caros; se for um cumprimento ou lógica pura (ex: 'quanto é 2+2?'), responde sem gastar operações de busca.",
        "when_to_use": "Gateways de API de alta escala com cobrança por consulta vetorial em nuvem (Pinecone, Qdrant, Weaviate).",
        "when_to_refuse": "Sistemas onde todas as perguntas são comprovadamente dependentes de bases de conhecimento privadas.",
        "input_fields": "queryText: z.string(),\n  retrievalCostUsd: z.number().positive().default(0.002)",
        "output_fields": "requiresRetrieval: z.boolean(),\n  reasoningRationale: z.string(),\n  costSavedUsd: z.number().nonnegative(),\n  decisionConfidence: z.number().min(0).max(1)",
        "procedure_steps": "1. Analisa a intenção e os termos da consulta do usuário.\n2. Verifica se a resposta depende de conhecimento específico e privado do repositório ou de bom senso geral.\n3. Se for conhecimento geral ou saudação trivial, desativa a busca vetorial (requiresRetrieval = false).\n4. Se depender de fatos ou arquivos do projeto, comuta requiresRetrieval = true e autoriza a chamada ao banco.",
        "guardrails": "Em caso de dúvida sobre a especificidade do tema, sempre optar por executar a busca documental para garantir precisão."
    }
]

def main():
    print("=" * 80)
    print("🚀 PIPELINE DE AQUISIÇÃO SOTA — LOTE 6: RAG & SEARCH ARCHITECTURE (40 CAPACIDADES)")
    print("=" * 80)
    
    engine = ExtremeHarvesterEngine(repo_root=REPO_ROOT)
    
    # Obter HEAD SHA atual
    try:
        res = subprocess.run(["git", "rev-parse", "HEAD"], cwd=REPO_ROOT, capture_output=True, text=True, check=True)
        head_sha = res.stdout.strip()
    except Exception:
        head_sha = "c26ff92053f3e0c0dfc0f0653ba3631557d9f783"

    print(f"\n[1/3] Processando lote de {len(RAG_SPECS)} capacidades 'rag'...")
    report = engine.acquire_batch(
        domain="rag",
        specs=RAG_SPECS,
        head_sha=head_sha,
        baseline_validated=261
    )
    
    print("\n[2/3] Resumo do Lote:")
    print(f"  - Total varrido: {report['varridos']}")
    print(f"  - Aprovados e promovidos: {report['totais']['promovidasValidated']}")
    print(f"  - Veredito: {report['veredito']}")
    
    report_path = REPO_ROOT / "reports" / "LOTE_AQUISICAO_RAG_2.json"
    report_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"  - Relatório emitido em: {report_path}")
    
    print("\n[3/3] Validação contra Contrato Zod Estrito...")
    val_cmd = ["npx", "tsx", "-e", f"""
    import fs from 'node:fs';
    import {{ LoteAquisicao }} from './src/skills-registry/lote-aquisicao-schema.ts';
    const raw = JSON.parse(fs.readFileSync('{report_path}', 'utf-8'));
    LoteAquisicao.parse(raw);
    console.log('✅ Relatório LOTE_AQUISICAO_RAG_2.json validado com sucesso contra LoteAquisicao.strict()!');
    """]
    res = subprocess.run(val_cmd, capture_output=True, text=True, cwd=REPO_ROOT)
    print(res.stdout)
    if res.returncode != 0:
        print("FALHA NA VALIDAÇÃO ZOD:", res.stderr)
        sys.exit(1)
        
    print("\n✅ LOTE 6 RAG CONCLUÍDO COM SUCESSO!")

if __name__ == "__main__":
    main()
