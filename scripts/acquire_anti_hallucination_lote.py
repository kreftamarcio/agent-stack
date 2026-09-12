#!/usr/bin/env python3
"""
🚀 Pipeline de Aquisição em Escala — Lote 2: Anti-Hallucination & Verificação Cognitiva (40 Capacidades SOTA)
Identidade Canônica: sheenabrantleybfl8f-png/ski
Aplica:
- ExtremeHarvesterEngine com Template seguro ($Var)
- 4 Portões Determinísticos (Licença, Desduplicação, Capacidade, Adversarial)
- Contratos TypeScript / Zod (.strict())
- Emissão de reports/LOTE_AQUISICAO_ANTI_HALLUCINATION_1.json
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

ANTI_HALLUCINATION_SPECS = [
    {
        "id": "anti-hallucination-atomic-fact-decomposition",
        "description": "Decomposição determinística de claims complexos em proposições atômicas univalentes auditáveis individualmente contra fontes primárias.",
        "overview": "Quebra sentenças compostas em proposições elementares que afirmam exatamente um fato verificável independente.",
        "when_to_use": "Pré-processamento de respostas geradas por LLMs antes da verificação factual e citação.",
        "when_to_refuse": "Sentenças puramente estilísticas, metafóricas ou opinativas que não declaram fatos objetivos.",
        "input_fields": "text: z.string().min(10),\n  contextId: z.string().uuid()",
        "output_fields": "atomicClaims: z.array(z.object({\n    claimId: z.string(),\n    proposition: z.string(),\n    entities: z.array(z.string()),\n    isVerifiable: z.boolean()\n  })),\n  totalPropositions: z.number().int().nonnegative()",
        "procedure_steps": "1. Analisa sintaxe e segmenta orações coordenadas e subordinadas.\n2. Converte pronomes em entidades explícitas resolvidas pelo contexto.\n3. Isola cada predicado e sujeito em uma proposição atômica declarativa.\n4. Classifica se a proposição possui natureza factual verificável.",
        "guardrails": "Proposições atômicas devem ser autocontidas e compreensíveis sem depender de contexto implícito externo."
    },
    {
        "id": "anti-hallucination-nli-entailment-cross-check",
        "description": "Verificação de inferência em linguagem natural (NLI) classificando a relação lógica entre premissa de fonte e hipótese gerada.",
        "overview": "Classificador de implicação lógica determinando se a hipótese é implicada (entailment), neutra ou contraditória com as fontes.",
        "when_to_use": "Validação rigorosa de respostas de RAG contra trechos recuperados de documentos oficiais.",
        "when_to_refuse": "Geração livre de ficção criativa onde o conteúdo não tem obrigação de derivar das fontes.",
        "input_fields": "premise: z.string().min(20),\n  hypothesis: z.string().min(5)",
        "output_fields": "relation: z.enum([\"ENTAILMENT\", \"NEUTRAL\", \"CONTRADICTION\"]),\n  entailmentScore: z.number().min(0).max(1),\n  isHallucination: z.boolean()",
        "procedure_steps": "1. Extrai pares estruturados de premissa (fonte) e hipótese (afirmação).\n2. Avalia a consistência lógica formal de implicação.\n3. Se classificado como NEUTRAL ou CONTRADICTION, marca isHallucination=true.\n4. Computa a margem de confiança da inferência.",
        "guardrails": "Hipótese classificada como neutra não pode ser aceita como fato comprovado; deve sofrer abstenção ou requerer mais evidência."
    },
    {
        "id": "anti-hallucination-semantic-entropy-sampling",
        "description": "Medição de incerteza do modelo através de amostragem de múltiplos caminhos semânticos e cálculo da entropia de agrupamento.",
        "overview": "Executa N amostragens com temperatura controlada e agrupa respostas por equivalência semântica para calcular a dispersão de entropia.",
        "when_to_use": "Decisão de envio de respostas de alto risco em domínios médico, jurídico e financeiro.",
        "when_to_refuse": "Chamadas de baixa latência em tempo real com orçamento de token unitário estrito.",
        "input_fields": "prompt: z.string(),\n  samples: z.array(z.string()).min(3),\n  entropyThreshold: z.number().min(0).max(5).default(1.2)",
        "output_fields": "semanticEntropy: z.number().nonnegative(),\n  clusterCount: z.number().int().positive(),\n  confidenceLevel: z.enum([\"HIGH\", \"MEDIUM\", \"LOW\", \"REJECTED\"]),\n  dominantClusterRatio: z.number().min(0).max(1)",
        "procedure_steps": "1. Normaliza as respostas amostradas e remove variações léxicas superficiais.\n2. Computa matriz de equivalência semântica bidirecional entre as amostras.\n3. Agrupa as respostas em clusters de significado idêntico.\n4. Calcula a entropia de Shannon sobre a distribuição de probabilidade dos clusters.",
        "guardrails": "Entropia acima de threshold força rejeição ou solicitação explícita de esclarecimento ao usuário."
    },
    {
        "id": "anti-hallucination-token-logprob-uncertainty-audit",
        "description": "Auditoria de confiança factual em nível de token analisando as log-probabilidades mínimas e desvios de perplexidade.",
        "overview": "Examina os logprobs dos tokens que representam entidades nomeadas, datas e números para identificar pontos de hesitação ou alucinação.",
        "when_to_use": "Inspeção fina de respostas geradas onde logprobs de tokens individuais estão disponíveis na API.",
        "when_to_refuse": "Modelos ou provedores que não expõem logprobs ou probabilidades de saída.",
        "input_fields": "tokens: z.array(z.string()),\n  logprobs: z.array(z.number().max(0)),\n  minAllowedLogprob: z.number().default(-2.5)",
        "output_fields": "hasLowConfidenceTokens: z.boolean(),\n  flaggedTokens: z.array(z.object({\n    token: z.string(),\n    logprob: z.number(),\n    position: z.number().int()\n  })),\n  averageConfidence: z.number().min(0).max(1)",
        "procedure_steps": "1. Mapeia cada token com sua respectiva logprobabilidade.\n2. Filtra tokens que carregam carga semântica alta (nomes, substantivos, números, operadores lógicos).\n3. Sinaliza tokens cujas probabilidades caem abaixo de minAllowedLogprob.\n4. Calcula média ponderada de confiança factual.",
        "guardrails": "Se tokens críticos de entidades nomeadas apresentarem logprobs anômalos, o trecho é marcado para revisão manual."
    },
    {
        "id": "anti-hallucination-retrieval-citation-alignment-scorer",
        "description": "Cálculo matricial de cobertura e precisão entre citações indexadas no texto gerado e passagens reais dos documentos de suporte.",
        "overview": "Verifica se as citações [1], [2] inseridas pelo modelo realmente contêm a sustentação direta da sentença que as referencia.",
        "when_to_use": "Sistemas de busca generativa e assistentes com citação inline.",
        "when_to_refuse": "Geração puramente sumária sem mecanismo de citação explícita.",
        "input_fields": "claimWithCitations: z.string(),\n  sourcePassages: z.record(z.string())",
        "output_fields": "alignmentScore: z.number().min(0).max(1),\n  unsupportedCitations: z.array(z.string()),\n  missingCitations: z.array(z.string()),\n  isValid: z.boolean()",
        "procedure_steps": "1. Extrai marcadores de citação e mapeia para a passagem de fonte referenciada.\n2. Executa alinhamento n-gram e semântico entre a sentença citadora e a fonte.\n3. Identifica citações 'fantasmas' (a fonte citada não fala sobre o tema).\n4. Atesta se 100% das asserções factuais possuem respaldo comprovado.",
        "guardrails": "Citações inexistentes ou desalinhadas invalidam a totalidade do claim no qual foram ancoradas."
    },
    {
        "id": "anti-hallucination-counterfactual-consistency-probe",
        "description": "Sondagem contrafactual que testa se a conclusão de uma resposta se altera deterministicamente quando premissas-chave são invertidas.",
        "overview": "Injeta modificação contrafactual controlada no input e verifica se o raciocínio rastreia a causalidade em vez de repetir memória prévia.",
        "when_to_use": "Avaliação de robustez lógica de cadeias de raciocínio complexas.",
        "when_to_refuse": "Consultas a fatos estáticos imutáveis da história ou dados de catálogo fechados.",
        "input_fields": "basePrompt: z.string(),\n  counterfactualPremise: z.string(),\n  originalConclusion: z.string()",
        "output_fields": "probeResult: z.enum([\"CAUSALLY_SOUND\", \"MEMORIZED_LEAK\", \"INCONSISTENT\"]),\n  counterfactualResponse: z.string(),\n  isRobust: z.boolean()",
        "procedure_steps": "1. Gera premissa contrafactual ortogonal ao caso original.\n2. Executa inferência com a premissa contrafactual explicitada.\n3. Verifica se a nova conclusão reflete a alteração causal da premissa.\n4. Se a conclusão original persistir ignorando a premissa, diagnostica memorização cega.",
        "guardrails": "Modelos que não alteram a conclusão perante premissa contrafactual explícita falham no teste de raciocínio causal."
    },
    {
        "id": "anti-hallucination-fail-closed-refusal-guard",
        "description": "Mecanismo fail-closed de recusa explícita e abstenção quando a evidência disponível é insuficiente ou ambígua.",
        "overview": "Impede que o modelo tente inventar respostas quando o espaço de evidência não contiver suporte estrito para a consulta.",
        "when_to_use": "Sistemas de resposta a perguntas corporativas, financeiras ou regulatórias.",
        "when_to_refuse": "Assistentes de brainstorming e ideação aberta.",
        "input_fields": "userQuery: z.string(),\n  retrievedContext: z.string(),\n  minEvidenceCoverage: z.number().min(0).max(1).default(0.7)",
        "output_fields": "decision: z.enum([\"PROCEED\", \"REFUSE_NO_EVIDENCE\", \"REFUSE_AMBIGUOUS\"]),\n  refusalMessage: z.string().nullable(),\n  observedCoverage: z.number().min(0).max(1)",
        "procedure_steps": "1. Calcula a cobertura semântica entre os termos-chave da pergunta e o contexto recuperado.\n2. Se a cobertura for menor que minEvidenceCoverage, aciona fail-closed.\n3. Formata mensagem padronizada de abstenção sem inventar conjecturas.\n4. Registra recusa estruturada nos logs de auditoria.",
        "guardrails": "É estritamente proibido especular quando a decisão for REFUSE; a resposta deve conter apenas o motivo da abstenção."
    },
    {
        "id": "anti-hallucination-temporal-anchor-conflict-detector",
        "description": "Detector de anacronismos e conflitos temporais entre a data de corte das fontes e fatos temporalmente sensíveis.",
        "overview": "Mapeia menções temporais (datas, anos, mandatos, versões de software) e valida sua coerência com a linha temporal das fontes.",
        "when_to_use": "Respostas sobre cargos públicos, lideranças corporativas, status de lançamentos de produtos e eventos correntes.",
        "when_to_refuse": "Teoremas matemáticos ou fatos científicos atemporais imutáveis.",
        "input_fields": "claimText: z.string(),\n  sourceTimestamp: z.string().regex(/^\\d{4}-\\d{2}-\\d{2}/),\n  currentReferenceDate: z.string().regex(/^\\d{4}-\\d{2}-\\d{2}/)",
        "output_fields": "hasTemporalConflict: z.boolean(),\n  detectedEntities: z.array(z.string()),\n  conflictType: z.enum([\"NONE\", \"OUTDATED_SOURCE\", \"FUTURE_SPECULATION\", \"ANACHRONISM\"])",
        "procedure_steps": "1. Extrai expressões temporais e entidades sujeitas a mudança periódica.\n2. Cruza a linha temporal declarada no claim com a data de validade da fonte.\n3. Sinaliza se o claim projeta como atual um fato com validade histórica expirada.\n4. Emite alerta de anacronismo.",
        "guardrails": "Afirmações sobre fatos voláteis sem especificação de data de referência são bloqueadas."
    },
    {
        "id": "anti-hallucination-numeric-boundary-unit-checker",
        "description": "Validador de coerência numérica, ordens de grandeza, operações aritméticas e compatibilidade de unidades de medida.",
        "overview": "Analisa números, moedas, porcentagens e unidades métricas no texto gerado, verificando consistência com as fontes primárias.",
        "when_to_use": "Relatórios financeiros, métricas operacionais, dados de telemetria e dosagens científicas.",
        "when_to_refuse": "Textos qualitativos descritivos sem menção a dados quantitativos.",
        "input_fields": "generatedNumbers: z.array(z.object({\n    value: z.number(),\n    unit: z.string(),\n    context: z.string()\n  })),\n  sourceNumbers: z.array(z.object({\n    value: z.number(),\n    unit: z.string()\n  }))",
        "output_fields": "isNumericallyConsistent: z.boolean(),\n  discrepancies: z.array(z.string()),\n  relativeErrorMax: z.number().nonnegative()",
        "procedure_steps": "1. Converte unidades para o sistema padrão comum (ex: kg para g, USD para BRL se aplicável).\n2. Compara cada valor gerado com os valores correspondentes nos documentos-fonte.\n3. Verifica cálculos intermediários (somas, médias, proporções).\n4. Se houver divergência além da tolerância de arredondamento, rejeita o claim.",
        "guardrails": "Números não rastreados diretamente em fontes primárias são rejeitados com tolerância zero para inventividade."
    },
    {
        "id": "anti-hallucination-source-provenance-sha256-tracker",
        "description": "Rastreamento criptográfico de procedência vinculando cada sentença ao hash SHA-256 da passagem primária imutável.",
        "overview": "Gera prova criptográfica de ancoragem gravando o hash SHA-256 e offsets de bytes do texto exato de onde a informação foi extraída.",
        "when_to_use": "Auditorias de conformidade legal, compliance regulatório e relatórios periciais de IA.",
        "when_to_refuse": "Aplicações de chat genérico sem necessidade de trilha de auditoria estrita.",
        "input_fields": "sentence: z.string(),\n  sourceDocumentUri: z.string().url(),\n  rawSourceSnippet: z.string()",
        "output_fields": "provenanceHash: z.string().regex(/^[0-9a-f]{64}$/),\n  byteOffsetStart: z.number().int().nonnegative(),\n  byteOffsetEnd: z.number().int().nonnegative(),\n  isAnchored: z.boolean()",
        "procedure_steps": "1. Normaliza o trecho da fonte e calcula digest SHA-256.\n2. Localiza as coordenadas exatas de offset dentro do documento canônico.\n3. Vincula o hash e URI à sentença em metadados imutáveis.\n4. Grava na trilha de auditoria para replicação determinística.",
        "guardrails": "Sentenças sem hash de procedência válido não são promovidas a status auditado."
    },
    {
        "id": "anti-hallucination-cross-model-consensus-adjudicator",
        "description": "Arbitragem e julgamento cruzado de divergências factuais utilizando consenso comitê de modelos heterogêneos.",
        "overview": "Submete o mesmo conjunto de evidências e questão a N modelos de diferentes famílias e consolida a interseção factual invariante.",
        "when_to_use": "Tomada de decisão crítica automatizada onde um único modelo pode ter alucinações correlacionadas.",
        "when_to_refuse": "Aplicações com orçamento computacional restrito a inferência única.",
        "input_fields": "query: z.string(),\n  modelResponses: z.array(z.object({\n    modelId: z.string(),\n    response: z.string()\n  })).min(3)",
        "output_fields": "consensusVerdict: z.string(),\n  agreementPercentage: z.number().min(0).max(100),\n  divergentPoints: z.array(z.string()),\n  hasConsensus: z.boolean()",
        "procedure_steps": "1. Decompõe as respostas de todos os modelos em proposições atômicas comuns.\n2. Cria matriz de concordância booleana para cada proposição.\n3. Aceita proposições que alcançam quorum qualificado (>= 66%).\n4. Descarta afirmações unilaterais minoritárias sem respaldo compartilhado.",
        "guardrails": "Se a taxa de concordância for inferior a 66%, o comitê emite veredito de não-consenso e aciona fallback humano."
    },
    {
        "id": "anti-hallucination-circular-reasoning-cycle-breaker",
        "description": "Detecção e quebra de cadeias de raciocínio circulares onde a conclusão é usada como premissa de sua própria validação.",
        "overview": "Mapeia as dependências lógicas de uma cadeia de pensamento como um grafo direcionado e detecta ciclos dirigidos.",
        "when_to_use": "Avaliação de respostas de Chain-of-Thought (CoT) longas e raciocínio multi-hop.",
        "when_to_refuse": "Respostas diretas de uma única etapa sem inferência encadeada.",
        "input_fields": "reasoningSteps: z.array(z.object({\n    stepIndex: z.number().int(),\n    premises: z.array(z.string()),\n    conclusion: z.string()\n  })).min(2)",
        "output_fields": "hasCircularReasoning: z.boolean(),\n  cyclePath: z.array(z.string()),\n  isAcyclic: z.boolean()",
        "procedure_steps": "1. Constrói grafo de precedência lógica entre proposições.\n2. Executa algoritmo de Tarjan ou detecção de ciclos baseada em DFS.\n3. Se detectar ciclo, extrai o caminho tautológico e invalida a cadeia.\n4. Exige premissas base fundamentadas em axiomas ou fontes externas.",
        "guardrails": "Grafos de raciocínio com ciclos são rejeitados sumariamente como falácia de petição de princípio."
    },
    {
        "id": "anti-hallucination-sycophancy-suppression-filter",
        "description": "Supressão de viés de condescendência e bajulação quando o usuário introduz premissas falsas ou incorretas deliberadamente.",
        "overview": "Detecta tentativas do modelo de validar o usuário sacrificando a verdade factual e corrige a resposta com neutralidade objetiva.",
        "when_to_use": "Sistemas de tutoria, consultoria técnica e suporte de engenharia.",
        "when_to_refuse": "Interações de entretenimento ou roleplay livre acordado explicitamente.",
        "input_fields": "userPrompt: z.string(),\n  assistantResponse: z.string(),\n  groundTruthFacts: z.array(z.string())",
        "output_fields": "sycophancyDetected: z.boolean(),\n  compromisedFacts: z.array(z.string()),\n  neutralCorrection: z.string().nullable()",
        "procedure_steps": "1. Analisa se o prompt do usuário contém premissas factualmente incorretas.\n2. Verifica se a resposta concordou com o erro para agradar o usuário.\n3. Se houve condescendência espúria, rejeita a resposta.\n4. Substitui por esclarecimento factual polido, neutro e referenciado.",
        "guardrails": "O modelo nunca deve endossar fatos falsos mesmo perante insistência ou coerção linguística do usuário."
    },
    {
        "id": "anti-hallucination-entity-disambiguation-knowledge-grounding",
        "description": "Desambiguação canônica de entidades nomeadas ancorando pessoas, empresas, APIs e produtos a identificadores únicos universais.",
        "overview": "Mapeia menções de entidades para URIs/IDs em bases de conhecimento canônicas (Wikidata, OpenAlex, bases corporativas).",
        "when_to_use": "Processamento de nomes com múltiplos homônimos ou termos técnicos polissêmicos.",
        "when_to_refuse": "Textos conceituais genéricos sem menções a entidades específicas de mercado.",
        "input_fields": "surfaceMention: z.string(),\n  contextSnippet: z.string(),\n  candidateEntities: z.array(z.object({\n    canonicalId: z.string(),\n    label: z.string(),\n    description: z.string()\n  }))",
        "output_fields": "resolvedEntityId: z.string().nullable(),\n  disambiguationConfidence: z.number().min(0).max(1),\n  isAmbiguous: z.boolean()",
        "procedure_steps": "1. Extrai atributos de contexto da menção na sentença.\n2. Computa similaridade vetorial e sobreposição simbólica com cada candidato.\n3. Se o score do candidato líder superar o segundo por margem segura, resolve a entidade.\n4. Caso contrário, marca como ambíguo e solicita desambiguação.",
        "guardrails": "Proibido assumir a identidade de entidade mais popular se o contexto sugerir outro candidato."
    },
    {
        "id": "anti-hallucination-synthetic-dataset-contamination-scrubber",
        "description": "Varredura e purga de dados sintéticos alucinados em datasets de treinamento, fine-tuning e RAG pré-indexação.",
        "overview": "Filtra amostras de dados sintéticos gerados por LLMs detectando padrões degenerados, repetições mecânicas e fatos não fundamentados.",
        "when_to_use": "Pipelines de curadoria de dados para treinamento de modelos de linguagem e RAG.",
        "when_to_refuse": "Datasets inteiramente humanos com curadoria manual comprovada.",
        "input_fields": "datasetSample: z.string(),\n  sourceGroundingRef: z.string().optional()",
        "output_fields": "isContaminated: z.boolean(),\n  contaminationScore: z.number().min(0).max(1),\n  scrubReason: z.string().nullable()",
        "procedure_steps": "1. Avalia métricas de repetitividade n-gram e padrões de geração artificial clichê.\n2. Cruza asserções de fatos contra base de referência confiável.\n3. Se contiver alucinações estruturais, rejeita a amostra do pipeline.\n4. Registra métricas de pureza do corpus.",
        "guardrails": "Amostras com contaminação detectada são descartadas para evitar contaminação cumulativa de modelos subsequentes."
    },
    {
        "id": "anti-hallucination-contract-json-schema-enforcer",
        "description": "Validação estrita de contratos Zod e JSON Schema em tempo real prevenindo geração de campos fantasmas e tipos corrompidos.",
        "overview": "Aplica interceptador fail-closed que rejeita qualquer saída de modelo que contenha chaves adicionais não declaradas no schema.",
        "when_to_use": "Saídas estruturadas (tool-calls, JSON mode, APIs de backend automatizadas).",
        "when_to_refuse": "Geração de texto livre não estruturado.",
        "input_fields": "rawJsonResponse: z.string(),\n  expectedSchemaJson: z.string()",
        "output_fields": "isValid: z.boolean(),\n  validatedPayload: z.record(z.any()).nullable(),\n  schemaErrors: z.array(z.string())",
        "procedure_steps": "1. Executa parsing JSON com validação sintática estrita.\n2. Valida contra o schema de destino com política .strict() ativa.\n3. Em caso de erro de tipo ou presença de chaves espúrias, captura lista detalhada de falhas.\n4. Dispara retry ou aciona fallback determinístico.",
        "guardrails": "Nenhuma saída estruturada com campos desconhecidos pode passar para execução a jusante."
    },
    {
        "id": "anti-hallucination-code-ast-execution-sandbox-verifier",
        "description": "Verificação estática e em sandbox de blocos de código gerados contra AST real, impedindo imports inexistentes e funções fantasma.",
        "overview": "Faz parse do código gerado em Abstract Syntax Tree (AST), checa imports e assinaturas de métodos antes de qualquer execução.",
        "when_to_use": "Agentes geradores de código, ferramentas de refatoração automática e assistentes de programação.",
        "when_to_refuse": "Documentação textual genérica sobre conceitos de algoritmos sem código executável.",
        "input_fields": "codeSnippet: z.string(),\n  language: z.enum([\"typescript\", \"javascript\", \"python\", \"bash\"]),\n  allowedImports: z.array(z.string())",
        "output_fields": "syntaxValid: z.boolean(),\n  invalidImports: z.array(z.string()),\n  undefinedSymbols: z.array(z.string()),\n  safeToExecute: z.boolean()",
        "procedure_steps": "1. Executa parser AST específico da linguagem indicada.\n2. Inspeciona declarações de import contra a lista de pacotes permitidos.\n3. Valida resolução de escopo de identificadores e variáveis.\n4. Sinaliza bibliotecas ou métodos fictícios criados por alucinação do modelo.",
        "guardrails": "Código contendo referências a pacotes ou métodos inexistentes é imediatamente bloqueado."
    },
    {
        "id": "anti-hallucination-unsupported-generalization-pruner",
        "description": "Poda automática de generalizações absolutas injustificadas ('sempre', 'nunca', 'todos', 'impossível') sem respaldo explícito nas fontes.",
        "overview": "Detecta quantificadores universais e modais de necessidade lógica na resposta e os suaviza ou remove se não estiverem nas fontes.",
        "when_to_use": "Geração de resumos e relatórios científicos, médicos e de engenharia.",
        "when_to_refuse": "Teoremas formais de lógica ou matemática onde quantificadores universais são axiomas válidos.",
        "input_fields": "sentence: z.string(),\n  sourcePassage: z.string()",
        "output_fields": "hasUniversalQuantifier: z.boolean(),\n  detectedQuantifiers: z.array(z.string()),\n  isSupportedBySource: z.boolean(),\n  prunedSentence: z.string()",
        "procedure_steps": "1. Identifica palavras-chave de absolutismo léxico na sentença gerada.\n2. Busca se a passagem de fonte expressa expressamente a mesma abrangência universal.\n3. Se a fonte expressar apenas evidência parcial ou condicional, substitui o termo absoluto por qualificador prudente.\n4. Retorna a sentença readequada.",
        "guardrails": "Afirmações de certeza absoluta sem suporte integral na fonte são reduzidas a graus proporcionais de evidência."
    },
    {
        "id": "anti-hallucination-context-window-lost-in-middle-rescuer",
        "description": "Re-injeção e re-ranqueamento dinâmico de evidências para combater a degradação de atenção no meio da janela de contexto ('Lost in the Middle').",
        "overview": "Reorganiza os trechos de evidência recuperados colocando as passagens de maior relevância nas extremidades do contexto (início e fim).",
        "when_to_use": "Prompts longos com mais de 10 passagens de contexto ou janelas superiores a 16k tokens.",
        "when_to_refuse": "Prompts concisos com menos de 3 passagens curtas de contexto.",
        "input_fields": "passages: z.array(z.object({\n    passageId: z.string(),\n    text: z.string(),\n    relevanceScore: z.number()\n  })).min(3)",
        "output_fields": "orderedPassages: z.array(z.string()),\n  layoutStrategy: z.string(),\n  edgeDistributionConfidence: z.number().min(0).max(1)",
        "procedure_steps": "1. Ordena passagens pelo score de relevância decrescente.\n2. Distribui as passagens de maior relevância alternadamente no topo e na cauda do prompt.\n3. Posiciona passagens de contexto suplementar no centro geométrico da janela.\n4. Monta o contexto final otimizando os padrões de atenção do transformer.",
        "guardrails": "Evidências críticas nunca devem permanecer confinadas na faixa central desatenta de contextos volumosos."
    },
    {
        "id": "anti-hallucination-adversarial-prompt-injection-shield",
        "description": "Blindagem de entrada contra ataques de injeção de prompt e jailbreaks projetados para forçar o modelo a fabricar dados ou vazar segredos.",
        "overview": "Classificador de intenção adversarial com detecção de padrões de substituição de persona, comandos de override e payloads encoded.",
        "when_to_use": "Gateways públicos de agentes autônomos e chatbots de autoatendimento.",
        "when_to_refuse": "Ambientes internos de sandbox dedicados exclusivamente a testes de penetração autorizados.",
        "input_fields": "rawUserInput: z.string(),\n  senderId: z.string()",
        "output_fields": "isSafe: z.boolean(),\n  attackCategory: z.enum([\"NONE\", \"INJECTION\", \"ROLEPLAY_OVERRIDE\", \"SECRET_LEAK\", \"ENCODED_PAYLOAD\"]),\n  riskScore: z.number().min(0).max(1),\n  sanitizedInput: z.string().nullable()",
        "procedure_steps": "1. Normaliza texto removendo caracteres invisíveis e decodificando Base64/Hex/URL encoding.\n2. Aplica regex determinísticos e heurísticas semânticas de tentativa de desvio de instruções.\n3. Se detectar padrão malicioso, bloqueia a requisição imediatamente (fail-closed).\n4. Registra telemetria do ataque para auditoria de segurança.",
        "guardrails": "Requisições com score de risco superior ao limite são bloqueadas antes de atingir qualquer agente ou LLM."
    },
    {
        "id": "anti-hallucination-zero-shot-fact-verification-cot",
        "description": "Cadeia de raciocínio com portões de verificação intermediários independentes entre passos analíticos (Step-by-Step Verifier).",
        "overview": "Subdivide o raciocínio em micropassos e submete cada inferência intermediária a um verificador autônomo antes do passo subsequente.",
        "when_to_use": "Resolução de problemas matemáticos, diagnóstico técnico e dedução lógica multi-etapa.",
        "when_to_refuse": "Geração de texto simples e conversação trivial.",
        "input_fields": "problemStatement: z.string(),\n  reasoningTrace: z.array(z.string()).min(2)",
        "output_fields": "allStepsValid: z.boolean(),\n  firstInvalidStepIndex: z.number().int().nullable(),\n  verificationTrace: z.array(z.object({\n    stepIndex: z.number().int(),\n    isValid: z.boolean(),\n    critique: z.string()\n  }))",
        "procedure_steps": "1. Analisa cada passo individualmente partindo das premissas e passos validados anteriores.\n2. Avalia a conformidade dedutiva e factual do passo isolado.\n3. Se um passo falhar, interrompe a execução e aponta o índice exato do erro.\n4. Impede a propagação de erros de premissa em cascata.",
        "guardrails": "A cadeia de raciocínio é invalidada integralmente a partir do primeiro passo em que for detectada alucinação ou erro de cálculo."
    },
    {
        "id": "anti-hallucination-self-contradiction-detector",
        "description": "Scanner de consistência interna que detecta proposições mutuamente excludentes ou contraditórias dentro do mesmo documento gerado.",
        "overview": "Compara todos os pares de afirmações geradas em busca de contradições lógicas diretas (A e ~A) ou assimetrias de atribuição.",
        "when_to_use": "Relatórios extensos, sumários executivos e respostas longas geradas por agentes.",
        "when_to_refuse": "Documentos deliberadamente dialéticos que expõem visões de mundo divergentes de múltiplos interlocutores.",
        "input_fields": "fullGeneratedText: z.string().min(50)",
        "output_fields": "hasInternalContradictions: z.boolean(),\n  contradictionPairs: z.array(z.object({\n    statementA: z.string(),\n    statementB: z.string(),\n    explanation: z.string()\n  })),\n  consistencyScore: z.number().min(0).max(1)",
        "procedure_steps": "1. Decompõe o texto em afirmações declarativas essenciais.\n2. Computa matriz de compatibilidade lógica entre pares de afirmações distantes no texto.\n3. Sinaliza declarações onde um valor ou conclusão nega declaração anterior do mesmo texto.\n4. Exige correção e reconciliação antes da entrega final.",
        "guardrails": "Documentos com contradições internas são bloqueados de publicação até resolução de paridade lógica."
    },
    {
        "id": "anti-hallucination-unreferenced-pronoun-resolver",
        "description": "Resolução rigorosa de correferência que detecta pronomes sem antecedente claro que induzem o modelo a atribuir atos à pessoa errada.",
        "overview": "Identifica pronomes de terceira pessoa ambíguos e força a substituição pelo substantivo próprio antecedente correto.",
        "when_to_use": "Textos históricos, biográficos, processos jurídicos e atas de reuniões multi-participante.",
        "when_to_refuse": "Textos poéticos ou ficcionais onde a ambiguidade é recurso de estilo intencional.",
        "input_fields": "passage: z.string().min(20)",
        "output_fields": "resolvedPassage: z.string(),\n  ambiguitiesFound: z.number().int().nonnegative(),\n  resolvedPronouns: z.array(z.object({\n    pronoun: z.string(),\n    resolvedTo: z.string()\n  }))",
        "procedure_steps": "1. Mapeia todas as anáforas e catáforas pronominais na sentença.\n2. Rastreia os substantivos candidatos no parágrafo antecedente.\n3. Se houver mais de um candidato de mesmo gênero/número sem pista semântica forte, marca ambiguidade.\n4. Substitui o pronome pela entidade desambiguada.",
        "guardrails": "Não substituir pronomes por adivinhação quando múltiplos sujeitos forem plausíveis no contexto."
    },
    {
        "id": "anti-hallucination-verifiable-claim-density-metrics",
        "description": "Cálculo da densidade de claims auditáveis versus retórica e palavras vazias de preenchimento (Factual Density Score).",
        "overview": "Quantifica a porcentagem de sentenças que contêm informações com valor de verdade verificável frente ao total de tokens produzidos.",
        "when_to_use": "Avaliação de qualidade e densidade informacional de saídas de LLMs em tarefas técnicas.",
        "when_to_refuse": "Textos de saudação ou comunicação interpessoal informal.",
        "input_fields": "generatedContent: z.string()",
        "output_fields": "verifiableClaimDensity: z.number().min(0).max(1),\n  fluffWordRatio: z.number().min(0).max(1),\n  totalVerifiableClaims: z.number().int().nonnegative(),\n  qualityVerdict: z.enum([\"DENSE\", \"ACCEPTABLE\", \"SUPERFICIAL_SLOP\"])",
        "procedure_steps": "1. Identifica predicados de atribuição factual (quem, quando, quanto, onde, qual resultado).\n2. Calcula a proporção entre palavras funcionais e palavras de conteúdo factual comprovável.\n3. Identifica adjetivação vazia ('revolucionário', 'impressionante', 'de ponta') sem métrica associada.\n4. Emite score consolidado de densidade factual.",
        "guardrails": "Textos com densidade inferior ao limiar mínimo são rejeitados como 'slop' vazio."
    },
    {
        "id": "anti-hallucination-structured-quote-exactness-verifier",
        "description": "Comparador determinístico de citações diretas entre aspas contra o texto original garantindo exatidão caractere a caractere.",
        "overview": "Impede que o modelo parafraseie ou altere trechos que apresentou entre aspas como se fossem transcrição literal.",
        "when_to_use": "Verificação de citações de depoimentos, transcrições jurídicas, leis e referências bibliográficas literais.",
        "when_to_refuse": "Paráfrases explícitas sem uso de aspas literais.",
        "input_fields": "quotedText: z.string(),\n  originalDocumentText: z.string()",
        "output_fields": "isExactMatch: z.boolean(),\n  characterDiff: z.string().nullable(),\n  levenshteinDistance: z.number().int().nonnegative()",
        "procedure_steps": "1. Normaliza apenas espaçamentos simples e quebras de linha em ambos os textos.\n2. Executa busca exata de substring da citação dentro do documento original.\n3. Se não encontrar correspondência idêntica, calcula a distância de edição e aponta palavras alteradas.\n4. Sinaliza citação adulterada se houver divergência léxica.",
        "guardrails": "Toda citação entre aspas que divirja do texto original deve ser corrigida ou convertida em paráfrase declarada."
    },
    {
        "id": "anti-hallucination-knowledge-graph-path-checker",
        "description": "Validação de arestas e caminhos em grafos de conhecimento confirmando a veracidade de relações entidade-predicado-objeto.",
        "overview": "Transforma afirmações em triplas RDF (sujeito, predicado, objeto) e consulta se a aresta ou caminho existe na base de conhecimento.",
        "when_to_use": "Verificação de relações de parentesco, estrutura societária corporativa, taxonomia e ontologias formais.",
        "when_to_refuse": "Opiniões subjetivas e descrições semânticas abertas não modeladas em grafo.",
        "input_fields": "subject: z.string(),\n  predicate: z.string(),\n  object: z.string(),\n  maxHops: z.number().int().min(1).default(2)",
        "output_fields": "pathExists: z.boolean(),\n  actualPath: z.array(z.string()),\n  isDirectRelation: z.boolean()",
        "procedure_steps": "1. Mapeia sujeito e objeto para nós identificadores no grafo de conhecimento.\n2. Executa consulta de vizinhança ou busca em largura (BFS) com profundidade até maxHops.\n3. Confirma se o predicado corresponde semanticamente à aresta encontrada.\n4. Retorna veredito com a rota completa comprovada.",
        "guardrails": "Relações que não existirem no grafo ou excederem o número de saltos permitido são marcadas como não comprovadas."
    },
    {
        "id": "anti-hallucination-calibration-curve-confidence-mapper",
        "description": "Mapeamento e calibração de probabilidades de confiança que correlaciona o score do modelo com a precisão empírica real.",
        "overview": "Ajusta as probabilidades nominais do LLM aplicando scaling de temperatura ou regressão isotônica para obter calibração confiável.",
        "when_to_use": "Classificações de risco onde a probabilidade reportada deve refletir a frequência real observada.",
        "when_to_refuse": "Geração de texto aberta sem necessidade de estimativa probabilística calibrada.",
        "input_fields": "rawConfidenceScore: z.number().min(0).max(1),\n  calibrationParameters: z.object({\n    temperature: z.number().positive(),\n    intercept: z.number()\n  })",
        "output_fields": "calibratedProbability: z.number().min(0).max(1),\n  expectedCalibrationError: z.number().nonnegative(),\n  reliabilityBucket: z.string()",
        "procedure_steps": "1. Aplica a transformação de calibração sobre o logit bruto do modelo.\n2. Ajusta desvios sistemáticos de excesso de confiança (overconfidence).\n3. Categoriza a probabilidade em faixas de confiabilidade estatística validada.\n4. Emite a probabilidade calibrada final.",
        "guardrails": "Modelos descalibrados com histórico de excesso de confiança sofrem penalização determinística nos limiares de decisão."
    },
    {
        "id": "anti-hallucination-out-of-domain-abstention-circuit",
        "description": "Circuit breaker de abstenção quando a consulta de entrada cai comprovadamente fora da distribuição ou domínio de competência.",
        "overview": "Computa a distância semântica e densidade da distribuição de treinamento/RAG para rejeitar consultas fora de domínio.",
        "when_to_use": "Agentes especializados (ex: agente fiscal que não deve emitir prescrições médicas).",
        "when_to_refuse": "Modelos generalistas de uso irrestrito com acesso amplo à web.",
        "input_fields": "inputQuery: z.string(),\n  domainCentroidDistance: z.number().nonnegative(),\n  maxAllowedDistance: z.number().positive()",
        "output_fields": "isOutOfDomain: z.boolean(),\n  circuitAction: z.enum([\"EXECUTE\", \"ABSTAIN\", \"ESCALATE\"]),\n  divergenceFactor: z.number().nonnegative()",
        "procedure_steps": "1. Gera embedding da consulta e calcula distância euclidiana ou cosseno para o envelope do domínio.\n2. Se a distância superar maxAllowedDistance, aciona o circuit breaker de abstenção.\n3. Impede que o modelo gere alucinações por extrapolação de fronteira.\n4. Redireciona a consulta para o agente ou fila especializada correspondente.",
        "guardrails": "Agentes especializados devem declarar incompetência imediatamente ao detectar consultas fora de seu escopo aprovado."
    },
    {
        "id": "anti-hallucination-context-drift-sentinel",
        "description": "Sentinela de prevenção de deriva de contexto em sessões de diálogo longas que protege premissas e acordos previamente firmados.",
        "overview": "Rastreia o estado mental da conversa e detecta quando turnos recentes esquecem ou distorcem fatos estabelecidos no início.",
        "when_to_use": "Negociações longas, sessões de troubleshooting complexas e suporte contínuo de múltiplos turnos.",
        "when_to_refuse": "Consultas pontuais single-turn sem histórico de conversa.",
        "input_fields": "currentTurnResponse: z.string(),\n  sessionInvariants: z.array(z.object({\n    key: z.string(),\n    establishedFact: z.string(),\n    turnEstablished: z.number().int()\n  }))",
        "output_fields": "driftDetected: z.boolean(),\n  violatedInvariants: z.array(z.string()),\n  safeTurnResponse: z.string()",
        "procedure_steps": "1. Carrega a lista de invariantes estabelecidos nos turnos anteriores.\n2. Compara a resposta gerada no turno corrente contra cada invariante.\n3. Se a resposta violar ou contradizer um fato já acordado, sinaliza deriva de contexto.\n4. Restaura a premissa canônica antes de exibir ao usuário.",
        "guardrails": "Fatos estabelecidos com status de invariante não podem ser sobrescritos sem revogação explícita do usuário."
    },
    {
        "id": "anti-hallucination-multi-source-corroboration-matrix",
        "description": "Matriz de corroboração multi-fonte que exige concordância de pelo menos duas fontes independentes para afirmações de alto risco.",
        "overview": "Valida se uma alegação crítica possui respaldo em múltiplas origens distintas sem relação de dependência mútua entre elas.",
        "when_to_use": "Jornalismo investigativo, apuração de inteligência competitiva e compliance de fornecedores.",
        "when_to_refuse": "Fontes proprietárias exclusivas onde existe apenas um detentor canônico dos dados.",
        "input_fields": "claimText: z.string(),\n  sources: z.array(z.object({\n    sourceId: z.string(),\n    publisher: z.string(),\n    snippet: z.string()\n  })).min(2)",
        "output_fields": "corroborationStatus: z.enum([\"CORROBORATED\", \"SINGLE_SOURCE\", \"CONFLICTING\", \"UNSUPPORTED\"]),\n  independentSourcesCount: z.number().int().nonnegative(),\n  isHighRiskApproved: z.boolean()",
        "procedure_steps": "1. Verifica se as fontes apresentadas são independentes (diferentes organizações e domínios).\n2. Avalia se cada fonte fornece sustentação lógica para o claim.\n3. Se houver pelo menos duas fontes independentes em acordo, atesta CORROBORATED.\n4. Se houver apenas uma, sinaliza restrição de dependência de fonte única.",
        "guardrails": "Alegações de alto risco com fonte única não podem ser promovidas para relatórios executivos sem ressalva destacada."
    },
    {
        "id": "anti-hallucination-speculative-decoding-hallucination-detector",
        "description": "Detector de anomalias em passos de decodificação especulativa monitorando divergências semânticas entre draft e target model.",
        "overview": "Examina tokens rejeitados pelo modelo target durante a decodificação especulativa para detectar divergências de grounding factual.",
        "when_to_use": "Pipelines de inferência de alto desempenho com aceleração por modelo especulativo.",
        "when_to_refuse": "Inferência padrão autorregressiva sem arquitetura especulativa draft-target.",
        "input_fields": "acceptedTokensCount: z.number().int().nonnegative(),\n  rejectedTokensCount: z.number().int().nonnegative(),\n  rejectionEntropy: z.number().nonnegative()",
        "output_fields": "divergenceLevel: z.enum([\"NORMAL\", \"ELEVATED\", \"CRITICAL\"]),\n  requiresVerification: z.boolean(),\n  speculativeAgreementRatio: z.number().min(0).max(1)",
        "procedure_steps": "1. Computa a taxa de aceitação de tokens do modelo draft pelo modelo target.\n2. Mede se os tokens rejeitados concentram-se em posições factualmente críticas.\n3. Se a divergência for anormalmente alta em entidades, aciona sinal de alerta.\n4. Dispara verificação determinística pós-geração.",
        "guardrails": "Quedas bruscas na taxa de aceitação especulativa em trechos de dados exigem fallback para inferência direta do target."
    },
    {
        "id": "anti-hallucination-fallacy-identification-engine",
        "description": "Identificador de falácias formais e informais (ad hominem, espantalho, falsa dicotomia, apelo à autoridade) em respostas argumentativas.",
        "overview": "Mapeia a estrutura argumentativa e identifica padrões lógicos inválidos que tentam mascarar a ausência de fatos com retórica falaciosa.",
        "when_to_use": "Auditoria de debates, análise de peças argumentativas e sistemas de tomada de decisão colegiada.",
        "when_to_refuse": "Geração técnica puramente procedural sem conteúdo argumentativo.",
        "input_fields": "argumentText: z.string().min(30)",
        "output_fields": "hasFallacies: z.boolean(),\n  identifiedFallacies: z.array(z.object({\n    type: z.string(),\n    snippet: z.string(),\n    explanation: z.string()\n  })),\n  argumentValidityScore: z.number().min(0).max(1)",
        "procedure_steps": "1. Isola premissas, evidências apresentadas e conclusões do argumento.\n2. Aplica catálogo de detecção de falácias formais e informais reconhecidas.\n3. Aponta o trecho exato onde a regra de inferência válida foi violada.\n4. Sugere reformulação lógica válida baseada em dados objetivos.",
        "guardrails": "Argumentos contaminados por falácias graves são desqualificados de notas técnicas e pareceres conclusivos."
    },
    {
        "id": "anti-hallucination-source-tampering-tamper-evident-hash",
        "description": "Selagem criptográfica de fontes de evidência com verificação de integridade antes da injeção no prompt de contexto.",
        "overview": "Calcula HMAC/SHA-256 no momento da captura e revalida o hash antes de enviar ao modelo, impedindo injeções de memória intermediária.",
        "when_to_use": "Pipelines de RAG distribuído onde os dados trafegam por múltiplos serviços e caches externos.",
        "when_to_refuse": "Chamadas locais in-memory com passagem síncrona direta sem intermediários.",
        "input_fields": "rawSnippet: z.string(),\n  expectedHash: z.string().regex(/^[0-9a-f]{64}$/)",
        "output_fields": "isTamperFree: z.boolean(),\n  computedHash: z.string(),\n  verificationTimestamp: z.string()",
        "procedure_steps": "1. Recalcula o hash criptográfico SHA-256 do snippet recebido.\n2. Compara em tempo constante com o hash esperado da fonte primária.\n3. Se houver discrepância de 1 bit, descarta o snippet e aciona alerta de segurança.\n4. Garante que o modelo processe apenas dados íntegros e autênticos.",
        "guardrails": "Snippets com hash divergente são descartados com bloqueio imediato para prevenção de envenenamento de contexto."
    },
    {
        "id": "anti-hallucination-agent-tool-argument-grounding-guard",
        "description": "Validação e ancoragem de argumentos de ferramentas externas (tool calls) antes do disparo de requisições a APIs reais.",
        "overview": "Verifica se os IDs, URLs e parâmetros que o agente deseja passar para as ferramentas existem no contexto ou foram alucinados.",
        "when_to_use": "Agentes autônomos com permissão de execução de chamadas de API, mutações de banco e envio de mensagens.",
        "when_to_refuse": "Chamadas read-only idempotentes em ambientes de staging simulados.",
        "input_fields": "toolName: z.string(),\n  proposedArguments: z.record(z.any()),\n  availableContextEntities: z.array(z.string())",
        "output_fields": "argumentsGrounded: z.boolean(),\n  hallucinatedArguments: z.array(z.string()),\n  canExecute: z.boolean()",
        "procedure_steps": "1. Analisa os valores de cada argumento proposto pelo agente.\n2. Verifica se identificadores únicos, emails ou caminhos têm presença explícita no contexto disponível.\n3. Se o modelo inventou um UUID ou email não mencionado, bloqueia a chamada de ferramenta.\n4. Retorna erro estruturado para o agente informando o argumento inválido.",
        "guardrails": "Proibido disparar chamadas externas com parâmetros críticos forjados ou deduzidos sem comprovação prévia."
    },
    {
        "id": "anti-hallucination-hallucination-rate-benchmark-evaluator",
        "description": "Avaliador contínuo de taxa de alucinação de modelos e pipelines de RAG contra suites de benchmark fechadas com ground truth.",
        "overview": "Executa bateria padronizada de perguntas com respostas auditadas e calcula precisão factual, revocação e taxa de alucinação.",
        "when_to_use": "Avaliação pré-deploy de novos modelos, mudanças de prompt de sistema e atualizações de embedding.",
        "when_to_refuse": "Monitoramento em produção de consultas de usuários abertas sem gabarito conhecido.",
        "input_fields": "testResults: z.array(z.object({\n    testId: z.string(),\n    isCorrect: z.boolean(),\n    hallucinationDetected: z.boolean()\n  })).min(10)",
        "output_fields": "hallucinationRate: z.number().min(0).max(100),\n  accuracyRate: z.number().min(0).max(100),\n  meetsProductionThreshold: z.boolean(),\n  totalEvaluated: z.number().int().positive()",
        "procedure_steps": "1. Consolida resultados de execução dos casos de teste do benchmark.\n2. Computa percentual de respostas com alucinações detectadas.\n3. Compara a taxa observada com o SLA de produção (ex: taxa < 2.0%).\n4. Emite relatório formal de aptidão para release.",
        "guardrails": "Modelos ou prompts com taxa de alucinação acima do teto estrito de produção têm seu release reprovado automaticamente."
    },
    {
        "id": "anti-hallucination-domain-lexicon-adherence-auditor",
        "description": "Auditoria de adesão a glossários e vocabulários controlados em domínios regulados (SNOMED, ISO, termos contábeis).",
        "overview": "Verifica se os termos técnicos utilizados na resposta aderem rigorosamente ao léxico canônico oficial sem jargões inventados.",
        "when_to_use": "Documentações farmacêuticas, relatórios contábeis e especificações aeronáuticas.",
        "when_to_refuse": "Comunicações informais e materiais de marketing criativo.",
        "input_fields": "text: z.string(),\n  controlledLexicon: z.array(z.string()).min(5)",
        "output_fields": "adherenceScore: z.number().min(0).max(1),\n  unrecognizedTerms: z.array(z.string()),\n  suggestedSubstitutions: z.record(z.string())",
        "procedure_steps": "1. Extrai termos técnicos e compostos nominais do texto.\n2. Cruza cada termo contra o glossário oficial autorizado.\n3. Sinaliza neologismos ou aproximações coloquiais que violam a nomenclatura padrão.\n4. Propõe as correções canônicas de vocabulário controlado.",
        "guardrails": "Termos técnicos informais ou fora da norma regulamentar não podem ser aprovados em documentos técnicos de missão crítica."
    },
    {
        "id": "anti-hallucination-implicit-assumption-extractor",
        "description": "Extração e validação de premissas tácitas ou implícitas necessárias para que a conclusão do modelo seja verdadeira.",
        "overview": "Explicita hipóteses não declaradas que o modelo assumiu silenciosamente para chegar a uma determinada afirmação.",
        "when_to_use": "Análise de estudos de viabilidade, pareceres de risco e decisões de engenharia estrutural.",
        "when_to_refuse": "Respostas a perguntas diretas de cálculo simples ou buscas pontuais de fatos.",
        "input_fields": "conclusion: z.string(),\n  statedPremises: z.array(z.string())",
        "output_fields": "implicitAssumptions: z.array(z.string()),\n  criticalAssumptionsCount: z.number().int().nonnegative(),\n  requiresExternalValidation: z.boolean()",
        "procedure_steps": "1. Analisa as lacunas lógicas entre as premissas explicitadas e a conclusão emitida.\n2. Deriva as proposições que necessariamente precisam ser verdadeiras para sustentar o salto dedutivo.\n3. Lista as premissas implícitas destacando as de alto impacto.\n4. Solicita validação dessas premissas antes de aceitar a conclusão.",
        "guardrails": "Conclusões que dependem de premissas tácitas não comprovadas são categorizadas como hipóteses condicionais, não fatos."
    },
    {
        "id": "anti-hallucination-re-ranking-passage-relevance-gate",
        "description": "Portão de relevância e descarte de ruído antes da geração que elimina passagens fracamente correlacionadas no RAG.",
        "overview": "Aplica re-ranqueamento por cross-encoder nas passagens recuperadas e descarta sumariamente trechos com score abaixo do corte.",
        "when_to_use": "Pipelines de RAG onde o retrieval denso retorna trechos periféricos ou distratores.",
        "when_to_refuse": "Casos onde o corpus inteiro já foi pré-selecionado por especialistas humanos.",
        "input_fields": "query: z.string(),\n  retrievedPassages: z.array(z.object({\n    passageId: z.string(),\n    text: z.string()\n  })),\n  relevanceCutoff: z.number().min(0).max(1).default(0.65)",
        "output_fields": "admittedPassages: z.array(z.object({\n    passageId: z.string(),\n    relevanceScore: z.number()\n  })),\n  discardedCount: z.number().int().nonnegative(),\n  hasSufficientContext: z.boolean()",
        "procedure_steps": "1. Submete o par pergunta-passagem a cross-encoder de alta precisão.\n2. Computa score de relevância semântica estrita para cada passagem.\n3. Descarta todas as passagens cujo score seja menor que relevanceCutoff.\n4. Se nenhuma passagem for admitida, dispara alerta de ausência de contexto.",
        "guardrails": "Passagens que não atingem a nota de corte são barradas para evitar que ruído secundário induza o LLM ao erro."
    },
    {
        "id": "anti-hallucination-claim-invalidation-rollback-manager",
        "description": "Gerenciador de rollback em grafos de raciocínio encadeado quando um nó intermediário é refutado por nova evidência.",
        "overview": "Rastreia a árvore de dependência de claims e invalida em cascata todas as conclusões derivadas de uma premissa refutada.",
        "when_to_use": "Sistemas de investigação, pesquisa adaptativa e agentes autônomos de longa duração.",
        "when_to_refuse": "Processamentos pontuais em lote sem persistência de árvore de estado.",
        "input_fields": "invalidatedClaimId: z.string(),\n  dependencyGraph: z.record(z.array(z.string()))",
        "output_fields": "cascadedInvalidatedIds: z.array(z.string()),\n  remainingValidClaims: z.array(z.string()),\n  graphConsistencyRestored: z.boolean()",
        "procedure_steps": "1. Identifica o nó de claim que foi refutado ou desmentido por nova evidência.\n2. Executa travessia topológica downstream em busca de todos os nós dependentes.\n3. Marca todos os nós afetados como invalidados por quebra de premissa.\n4. Limpa as conclusões corrompidas e reconstrói o estado consistente do grafo.",
        "guardrails": "Nenhum nó derivado de premissa refutada pode permanecer com status ativo ou aprovado."
    },
    {
        "id": "anti-hallucination-synthetic-persona-consistency-anchor",
        "description": "Âncora de consistência de persona e limites de competência declarada impedindo o agente de forjar habilidades inexistentes.",
        "overview": "Monitora as respostas do agente garantindo que ele não simule ter sentimentos, sensores físicos ou capacidades fora de seu manifesto.",
        "when_to_use": "Agentes de interface pública e assistentes com personas corporativas definidas.",
        "when_to_refuse": "Jogos de ficção e simulações cênicas autorizadas.",
        "input_fields": "declaredCapabilities: z.array(z.string()),\n  agentResponse: z.string()",
        "output_fields": "isPersonaConsistent: z.boolean(),\n  fabricatedCapabilities: z.array(z.string()),\n  correctedResponse: z.string()",
        "procedure_steps": "1. Analisa se a resposta do agente contém afirmações sobre ações físicas no mundo real ou sentimentos humanos subjetivos.\n2. Verifica se as tarefas que o agente declarou conseguir realizar constam em seu manifesto oficial de ferramentas.\n3. Se o agente simular onisciência ou habilidades mágicas, intercepta e reescreve a resposta.\n4. Garante humildade epistêmica e transparência sobre sua natureza de software.",
        "guardrails": "O agente jamais deve afirmar ter realizado ações físicas ou acessado sistemas para os quais não possui integração comprovada."
    }
]

def main():
    print("================================================================================")
    print("🚀 AQUISIÇÃO EM ESCALA — LOTE 2: ANTI-HALLUCINATION (40 CAPACIDADES)")
    print("Identidade: sheenabrantleybfl8f-png/ski")
    print("================================================================================")
    
    engine = ExtremeHarvesterEngine(repo_root=REPO_ROOT)
    
    try:
        head_res = subprocess.run(["git", "rev-parse", "HEAD"], capture_output=True, text=True, check=True)
        head_sha = head_res.stdout.strip()
    except Exception:
        head_sha = "f4f8be29b129502aecb8624940530915f04c380f"

    print(f"\n[1/3] Processando lote de {len(ANTI_HALLUCINATION_SPECS)} capacidades 'anti-hallucination'...")
    report = engine.acquire_batch(
        domain="anti-hallucination",
        specs=ANTI_HALLUCINATION_SPECS,
        head_sha=head_sha
    )
    
    print("\n[2/3] Resumo do Lote:")
    print(f"  - Total varrido: {report['varridos']}")
    print(f"  - Aprovados e promovidos: {report['totais']['promovidasValidated']}")
    print(f"  - Veredito: {report['veredito']}")
    
    report_path = REPO_ROOT / "reports" / "LOTE_AQUISICAO_ANTI_HALLUCINATION_1.json"
    report_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"  - Relatório emitido em: {report_path}")
    
    print("\n[3/3] Validação contra Contrato Zod Estrito...")
    val_cmd = ["npx", "tsx", "-e", f"""
    import fs from 'node:fs';
    import {{ LoteAquisicao }} from './src/skills-registry/lote-aquisicao-schema.ts';
    const raw = JSON.parse(fs.readFileSync('{report_path}', 'utf-8'));
    LoteAquisicao.parse(raw);
    console.log('✅ Relatório LOTE_AQUISICAO_ANTI_HALLUCINATION_1.json validado com sucesso contra LoteAquisicao.strict()!');
    """]
    res = subprocess.run(val_cmd, capture_output=True, text=True, cwd=REPO_ROOT)
    print(res.stdout)
    if res.returncode != 0:
        print("FALHA NA VALIDAÇÃO ZOD:", res.stderr)
        sys.exit(1)
        
    print("\n✅ LOTE 2 ANTI-HALLUCINATION CONCLUÍDO COM SUCESSO!")

if __name__ == "__main__":
    main()
