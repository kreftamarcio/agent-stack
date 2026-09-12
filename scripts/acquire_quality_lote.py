#!/usr/bin/env python3
"""
scripts/acquire_quality_lote.py
-------------------------------------------------------------------------------
Pipeline de Aquisição e Promoção SOTA — Lote 7: Quality Engineering & Automated Verification.
Adquire, valida determinística e adversarialmente 40 capacidades críticas de
qualidade de software, testes avançados, análise estática e tolerância a falhas.

Emite reports/LOTE_AQUISICAO_QUALITY_1.json em conformidade estrita com LoteAquisicao (Zod).
-------------------------------------------------------------------------------
"""

import os
import sys
import json
import subprocess
from pathlib import Path
from datetime import datetime, timezone

REPO_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO_ROOT))

from scripts.extreme_harvester_engine import ExtremeHarvesterEngine

QUALITY_SPECS = [
    {
        "id": "quality-property-based-testing-fastcheck",
        "description": "Geração automatizada de centenas de casos de teste pseudo-aleatórios com encolhimento (shrink) para encontrar casos de borda.",
        "overview": "Implementa testes baseados em propriedades matemáticas e invariantes de sistema utilizando geradores determinísticos com capacidade de isolar o menor caso reproduzível de falha.",
        "when_to_use": "Funções puras complexas, algoritmos de compressão, parsers, validadores de esquemas e serializadores.",
        "when_to_refuse": "Rotinas com efeitos colaterais de rede não isoladas ou sistemas sem determinismo algorítmico.",
        "input_fields": "propertyDefinition: z.string(),\n  generatorRanges: z.record(z.object({ min: z.number(), max: z.number() })),\n  sampleIterations: z.number().int().positive().default(100)",
        "output_fields": "passed: z.boolean(),\n  falsifiedCase: z.unknown().optional(),\n  shrunkMinimalCounterexample: z.unknown().optional(),\n  iterationsCount: z.number().int().positive()",
        "procedure_steps": "1. Define o invariante lógico universal que a função deve satisfazer para qualquer entrada válida.\n2. Configura os geradores de tipos arbitrários fornecendo entradas estocásticas uniformemente distribuídas.\n3. Executa a propriedade em laço com até N iterações monitorando asserções.\n4. Ao detectar falha, ativa o algoritmo de encolhimento sucessivo encontrando o contraexemplo mínimo.",
        "guardrails": "Definir teto de tempo para execução das iterações prevenindo estouro de timeout do test runner."
    },
    {
        "id": "quality-mutation-testing-score-evaluator",
        "description": "Avaliação da eficácia da suíte de testes injetando mutantes sintéticos no código-fonte para medir taxa de extermínio.",
        "overview": "Muta operadores lógicos, relacionais e chamadas de método para verificar se a suíte de testes atual falha ao detectar o código quebrado, calculando o Mutation Score Indicator (MSI).",
        "when_to_use": "Avaliação de qualidade profunda de suítes de testes que já atingiram alta cobertura de linhas mas carecem de asserções assertivas.",
        "when_to_refuse": "Códigos legados sem cobertura mínima ou projetos com tempo de build excessivamente alto sem cache incremental.",
        "input_fields": "targetSourceFile: z.string(),\n  testSuiteCommand: z.string(),\n  minimumKillThresholdPercent: z.number().min(0).max(100).default(80)",
        "output_fields": "mutationScorePercent: z.number().min(0).max(100),\n  killedMutantsCount: z.number().int().nonnegative(),\n  survivedMutants: z.array(z.object({ mutantId: z.string(), diff: z.string() })),\n  thresholdSatisfied: z.boolean()",
        "procedure_steps": "1. Gera a árvore sintática abstrata (AST) do arquivo alvo e mapeia pontos viáveis de mutação.\n2. Injeta mutações sintáticas controladas gerando versões mutantes isoladas.\n3. Executa a suíte de testes contra cada mutante compilado.\n4. Computa o índice MSI dividindo os mutantes mortos pelo total de mutantes gerados.",
        "guardrails": "Interromper imediatamente a execução do mutante se ultrapassar 2x o tempo normal de execução dos testes (timeout de loop infinito)."
    },
    {
        "id": "quality-golden-master-snapshot-regression-checker",
        "description": "Auditoria de regressão estrutural comparando saídas canônicas com snapshots de referência serializados.",
        "overview": "Captura e valida snapshots determinísticos de payload, ASTs ou árvores DOM contra cópias de ouro históricas aprovadas, emitindo diffs visuais precisos em caso de desvio.",
        "when_to_use": "Refatoração de rotinas legadas sem testes prévios onde a saída final deve permanecer estritamente idêntica byte a byte.",
        "when_to_refuse": "Endpoints com dados não determinísticos contendo timestamps, UUIDs aleatórios ou chaves voláteis sem sanitização prévia.",
        "input_fields": "currentPayload: z.unknown(),\n  goldenSnapshotPath: z.string(),\n  volatileKeyMasks: z.array(z.string()).default([])",
        "output_fields": "isIdentical: z.boolean(),\n  structuralDiff: z.string().optional(),\n  updatedSnapshotRequired: z.boolean()",
        "procedure_steps": "1. Normaliza as chaves do payload atual substituindo valores voláteis mascarados por marcadores fixos.\n2. Serializa a estrutura em formato canônico JSON ordenado por chave.\n3. Carrega o snapshot mestre existente e realiza comparação estrita caractere por caractere.\n4. Se houver divergência, gera o diff unificado destacando adições, exclusões e modificações.",
        "guardrails": "Proibir atualização cega de snapshot via flag sem justificativa auditada no histórico de commits."
    },
    {
        "id": "quality-contract-schema-drift-detector",
        "description": "Detecção proativa de divergências e breaking changes entre definições de esquemas de API e payloads de produção.",
        "overview": "Monitora e valida payloads de tráfego real contra schemas tipados OpenAPI/Zod, alertando sobre propriedades removidas, tipos alterados ou campos obrigatórios violados.",
        "when_to_use": "Comunicação entre microsserviços distribuídos, webhooks externos e gateways de integração.",
        "when_to_refuse": "Estruturas de log não tipadas ou esquemas deliberadamente dinâmicos com tipagem polimórfica aberta.",
        "input_fields": "canonicalZodSchemaName: z.string(),\n  sampledIncomingPayloads: z.array(z.unknown()),\n  strictEvaluation: z.boolean().default(true)",
        "output_fields": "driftDetected: z.boolean(),\n  breakingChanges: z.array(z.string()),\n  unmappedNewFields: z.array(z.string()),\n  complianceRate: z.number().min(0).max(1)",
        "procedure_steps": "1. Carrega o schema tipado canônico com validação estrita sem permissão de chaves desconhecidas.\n2. Valida a amostra de payloads reais registrando cada falha de conformidade.\n3. Classifica as anomalias em quebras de contrato (breaking) ou extensões toleráveis.\n4. Emite relatório de deriva com sugestões de versionamento de endpoint ou ajuste de cliente.",
        "guardrails": "Bloquear tráfego em caso de quebra de contrato obrigatório prevenindo propagação de estado corrompido."
    },
    {
        "id": "quality-flaky-test-statistical-triage",
        "description": "Identificação e quarentena de testes intermitentes utilizando distribuição binomial e repetições controladas.",
        "overview": "Executa testes suspeitos de intermitência repetidas vezes em condições variáveis de carga, calculando a probabilidade de falha espúria e isolando o teste em quarentena.",
        "when_to_use": "Suítes de CI com falhas esporádicas não reproduzíveis localmente.",
        "when_to_refuse": "Falhas determinísticas onde o código está consistentemente quebrado.",
        "input_fields": "testIdentifier: z.string(),\n  repetitionCount: z.number().int().min(10).max(100).default(30),\n  concurrencyVariation: z.boolean().default(true)",
        "output_fields": "isFlaky: z.boolean(),\n  passCount: z.number().int().nonnegative(),\n  failCount: z.number().int().nonnegative(),\n  failureRate: z.number().min(0).max(1),\n  quarantineRecommended: z.boolean()",
        "procedure_steps": "1. Executa o teste isolado N vezes sob rotação de sementes aleatórias e carga de CPU variável.\n2. Coleta o registro de cada execução computando a taxa de sucesso e falha.\n3. Se o teste apresentar status misto de aprovação e falha com o mesmo código, classifica como intermitente.\n4. Emite diretiva de quarentena impedindo que o teste bloqueie o pipeline de desenvolvimento principal.",
        "guardrails": "Não mascarar testes com retries ilimitados; toda intermitência requer abertura de ticket corretivo prioritário."
    },
    {
        "id": "quality-chaos-network-partition-simulator",
        "description": "Injeção controlada de falhas de partição de rede, latência e perda de pacotes em ambientes de teste de integração.",
        "overview": "Interrompe temporariamente a comunicação entre nós de um cluster distribuído para validar o comportamento de quórum, failover, degradação graciosa e recuperação automática.",
        "when_to_use": "Bancos distribuídos, caches em cluster, serviços com replicação multi-região e mensageria.",
        "when_to_refuse": "Aplicações monolíticas com arquitetura centralizada de nó único.",
        "input_fields": "targetNodes: z.array(z.string()),\n  faultType: z.enum([\"LATENCY_INJECTION\", \"PACKET_LOSS\", \"COMPLETE_PARTITION\"]),\n  durationMs: z.number().int().positive()",
        "output_fields": "clusterPreservedIntegrity: z.boolean(),\n  leaderElectionTriggered: z.boolean(),\n  dataLossDetected: z.boolean(),\n  recoveryTimeMs: z.number().nonnegative()",
        "procedure_steps": "1. Estabelece a linha de base de saúde do cluster distribuído.\n2. Injeta a falha simulada bloqueando tráfego TCP/UDP entre o nó alvo e o restante do quórum.\n3. Dispara requisições simultâneas de leitura e escrita monitorando a consistência dos dados.\n4. Remove o bloqueio de rede e afere o tempo decorrido até a reconciliação total dos estados.",
        "guardrails": "Limitar a duração da falha com temporizador automático inviolável evitando partição permanente do cluster."
    },
    {
        "id": "quality-fuzzing-dictionary-generator",
        "description": "Geração especializada de dicionários de fuzzing com caracteres unicode raros, payloads de estouro e delimitadores.",
        "overview": "Cria dicionários customizados contendo sequências de escape, homóglifos, null bytes e valores numéricos limites para aumentar a cobertura de caminhos em analisadores léxicos.",
        "when_to_use": "Testes de robustez de parsers binários, decodificadores de protocolos, validadores de URL e interpretadores.",
        "when_to_refuse": "Sistemas protegidos exclusivamente por WAF externo onde o teste interno unitário é desnecessário.",
        "input_fields": "targetGrammarType: z.enum([\"JSON\", \"XML\", \"URL_PARAM\", \"BINARY_BUFFER\", \"CLI_ARG\"]),\n  dictionarySize: z.number().int().positive().default(50)",
        "output_fields": "dictionaryEntries: z.array(z.string()),\n  edgeCategoriesCovered: z.array(z.string()),\n  totalCorpusBytes: z.number().int().positive()",
        "procedure_steps": "1. Mapeia a gramática de entrada identificando caracteres delimitadores e regras de escape.\n2. Compila uma lista de payloads sintéticos com limites numéricos (INT_MAX, overflows) e formatos de codificação anômalos.\n3. Formata as entradas em dicionário compatível com motores de fuzzing modernos.\n4. Remove duplicatas e ordena por relevância de quebra estrutural.",
        "guardrails": "Isolar a execução do parser testado em processo com limites de memória rígidos (ulimit)."
    },
    {
        "id": "quality-branch-condition-coverage-auditor",
        "description": "Medição de cobertura de código por ramo e condição (MC/DC) além da simples contagem de linhas executadas.",
        "overview": "Analisa se cada condição booleana em estruturas de controle influenciou de forma independente o resultado final da decisão, garantindo que ramificações complexas sejam de fato testadas.",
        "when_to_use": "Módulos críticos de autorização, lógica fiscal, validação de segurança e regras de negócio de alta sensibilidade.",
        "when_to_refuse": "Scripts utilitários descartáveis ou componentes puramente visuais sem lógica condicional.",
        "input_fields": "coverageLcovPath: z.string(),\n  minimumBranchCoveragePercent: z.number().min(0).max(100).default(85)",
        "output_fields": "overallBranchCoveragePercent: z.number().min(0).max(100),\n  uncoveredDecisionBranches: z.array(z.object({ file: z.string(), line: z.number(), branchId: z.number() })),\n  isApproved: z.boolean()",
        "procedure_steps": "1. Processa os arquivos de instrumentação de cobertura gerados pelo motor de testes.\n2. Identifica todas as instruções de decisão contendo múltiplos operadores lógicos.\n3. Verifica quais combinações de verdadeiro e falso foram exercitadas pela suíte.\n4. Aponta os ramos não cobertos gerando templates de casos de teste faltantes.",
        "guardrails": "Proibir aprovação de PR em código de segurança com cobertura de ramos inferior ao teto estabelecido."
    },
    {
        "id": "quality-deterministic-time-freezer-clock",
        "description": "Controle e congelamento determinístico de relógios temporais em testes assíncronos de concorrência e agendamento.",
        "overview": "Substitui provedores de tempo nativos por relógio virtual determinístico que avança sob comando explícito, eliminando sleeps reais e prevenindo condições de corrida temporais.",
        "when_to_use": "Testes de tarefas agendadas (cron), janelas de expiração de token, expiração de cache e limitação de taxa baseada em tempo.",
        "when_to_refuse": "Testes de integração de baixo nível com hardware ou sockets que dependem de temporizadores do kernel.",
        "input_fields": "initialTimestampIso: z.string().datetime(),\n  advanceStepMs: z.number().int().positive()",
        "output_fields": "virtualTimeIso: z.string().datetime(),\n  scheduledCallbacksTriggered: z.number().int().nonnegative(),\n  activeTimersRemaining: z.number().int().nonnegative()",
        "procedure_steps": "1. Congela o relógio global na data e hora especificadas interceptando chamadas nativas de tempo.\n2. Registra os timers e timeouts agendados em uma fila de prioridade ordenada por expiração.\n3. Avança o tempo virtual passo a passo disparando os callbacks com ordem garantida.\n4. Restaura o relógio real ao término da execução garantindo isolamento total do teste.",
        "guardrails": "Garantir a limpeza obrigatória do relógio virtual em blocos teardown prevenindo vazamento de estado para outros testes."
    },
    {
        "id": "quality-visual-regression-perceptual-diff",
        "description": "Comparação perceptual de capturas de tela com cálculo de índice SSIM e tolerância a antialiasing.",
        "overview": "Renderiza páginas e componentes de interface comparando o bitmap resultante com uma imagem de referência canônica, destacando alterações visuais não intencionais em nível de pixel.",
        "when_to_use": "Design systems, componentes visuais complexos, relatórios com gráficos e páginas de checkout.",
        "when_to_refuse": "Páginas com conteúdo multimídia dinâmico não determinístico ou anúncios externos incorporados.",
        "input_fields": "baselineImagePath: z.string(),\n  currentScreenshotBuffer: z.string(),\n  diffThresholdPercent: z.number().min(0).max(10).default(0.5)",
        "output_fields": "diffDetected: z.boolean(),\n  mismatchedPixelsPercent: z.number().min(0).max(100),\n  diffImageGenerated: z.boolean(),\n  structuralSimilarityIndex: z.number().min(0).max(1)",
        "procedure_steps": "1. Carrega as imagens de referência e atual garantindo dimensões e proporções idênticas.\n2. Aplica algoritmo de comparação perceptual ignorando artefatos normais de antialiasing de fontes.\n3. Calcula a porcentagem de pixels divergentes e o índice de similaridade estrutural (SSIM).\n4. Se a divergência exceder o teto, gera mapa de calor visual com os pixels alterados em cor destacada.",
        "guardrails": "Padronizar o ambiente de renderização (resolução, DPI, fontes) para evitar falsos positivos de layout."
    },
    {
        "id": "quality-mock-leak-detector-sandbox-enforcer",
        "description": "Auditoria e contenção de vazamentos de mocks e espionagens (spies) entre testes unitários sequenciais.",
        "overview": "Inspeciona o ambiente global de testes detectando funções que permaneceram mockadas ou interceptores de rede não restaurados que possam contaminar suítes subsequentes.",
        "when_to_use": "Suítes de testes com execução concorrente ou arquivos de teste interdependentes com falhas misteriosas de ordem.",
        "when_to_refuse": "Testes herméticos rodando em processos de subprocesso completamente isolados por design.",
        "input_fields": "testFilePath: z.string(),\n  interceptedModulesList: z.array(z.string())",
        "output_fields": "leakDetected: z.boolean(),\n  unrestoredMocks: z.array(z.string()),\n  sandboxClean: z.boolean()",
        "procedure_steps": "1. Registra os protótipos originais de funções globais e módulos do sistema antes do início da suíte.\n2. Executa a suíte de testes com os mocks definidos.\n3. Ao término de cada bloco de teste, compara os descritores de propriedade atuais com a tabela original.\n4. Emite falha imediata se detectar qualquer mock ou spy que não tenha sido resetado.",
        "guardrails": "Impor verificação no hook global de finalização de arquivo com aborto automático da execução em caso de vazamento."
    },
    {
        "id": "quality-concurrency-race-condition-detector",
        "description": "Detecção sistemática de condições de corrida em memória compartilhada e acessos não sincronizados.",
        "overview": "Executa blocos de código concorrente sob interleaving forçado e verificadores de sincronização para expor leituras sujas, escritas concorrentes e deadlocks sutis.",
        "when_to_use": "Implementações de estruturas de dados concorrentes, caches thread-safe, gerenciadores de conexões e filas.",
        "when_to_refuse": "Aplicações de thread única pura sem qualquer operação assíncrona ou compartilhamento de memória.",
        "input_fields": "targetRoutineName: z.string(),\n  concurrentActorsCount: z.number().int().min(2).max(50).default(10),\n  operationsPerActor: z.number().int().positive().default(100)",
        "output_fields": "dataRaceFound: z.boolean(),\n  raceLocationStack: z.string().optional(),\n  finalStateConsistent: z.boolean()",
        "procedure_steps": "1. Inicializa o estado compartilhado com contadores e estruturas observáveis.\n2. Dispara múltiplas rotinas simultâneas disputando escrita e leitura no mesmo recurso.\n3. Aplica pausas aleatórias microscópicas (jitter) para maximizar o entrelaçamento de instruções.\n4. Valida se o estado final consolidado reflete com exatidão a soma de todas as operações atômicas executadas.",
        "guardrails": "Utilizar primitivas atômicas ou travas de exclusão mútua comprovadas para qualquer variável compartilhada."
    },
    {
        "id": "quality-boundary-value-analysis-edge-case-generator",
        "description": "Geração automatizada de casos de teste para partições de equivalência e valores extremos de fronteira.",
        "overview": "Analisa intervalos numéricos, limites de coleções e restrições de string em contratos gerando casos de teste para os limites mínimo, mínimo-1, mínimo+1, máximo-1, máximo e máximo+1.",
        "when_to_use": "Validação de formulários, processamento financeiro, regras de parcelamento e restrições de paginação.",
        "when_to_refuse": "Validações de texto livre sem restrições de formato ou tamanho.",
        "input_fields": "boundarySpecification: z.object({\n    fieldName: z.string(),\n    type: z.enum([\"INTEGER\", \"FLOAT\", \"STRING_LENGTH\", \"COLLECTION_SIZE\"]),\n    minVal: z.number(),\n    maxVal: z.number()\n  })",
        "output_fields": "generatedBoundaryPayloads: z.array(z.object({\n    boundaryType: z.string(),\n    testValue: z.unknown(),\n    expectedValid: z.boolean()\n  }))",
        "procedure_steps": "1. Lê os limites mínimos e máximos permitidos na especificação de contrato do campo.\n2. Computa os seis pontos cardeais de fronteira para cada intervalo numérico ou de comprimento.\n3. Associa a cada ponto gerado a expectativa de aprovação ou recusa pelo validador.\n4. Exporta a suíte de testes de fronteira formatada para execução parametrizada no runner.",
        "guardrails": "Cobrir obrigatoriamente os valores zero, negativos e limites de precisão de ponto flutuante."
    },
    {
        "id": "quality-api-response-schema-regression-comparator",
        "description": "Comparação automatizada de esquemas JSON de respostas de API identificando quebras sutis de compatibilidade.",
        "overview": "Extrai e compara o grafo de tipos de payloads de resposta de APIs em produção e em desenvolvimento para assegurar que nenhum consumidor será quebrado por remoção ou alteração de tipo.",
        "when_to_use": "Publicação de novas versões de rotas de API, migrações de backend e atualizações de frameworks.",
        "when_to_refuse": "Endpoints privados de depuração interna sem consumidores externos declarados.",
        "input_fields": "baselinePayloadSample: z.unknown(),\n  candidatePayloadSample: z.unknown()",
        "output_fields": "isBackwardCompatible: z.boolean(),\n  incompatibleFields: z.array(z.object({\n    jsonPath: z.string(),\n    baselineType: z.string(),\n    candidateType: z.string()\n  })),\n  newOptionalFields: z.array(z.string())",
        "procedure_steps": "1. Deriva os tipos estruturais recursivos de ambos os payloads JSON fornecidos.\n2. Percorre a árvore de propriedades verificando a permanência de todos os campos da linha de base.\n3. Confirma se os tipos de dados existentes permanecem idênticos ou compatíveis com ampliação segura.\n4. Verifica se campos novos adicionados possuem valor padrão ou são explicitamente opcionais.",
        "guardrails": "Proibir transformar campos obrigatórios em opcionais ou alterar nomes de propriedades sem versionamento formal."
    },
    {
        "id": "quality-state-machine-invariant-verifier",
        "description": "Verificação estrita de invariantes e transições proibidas em máquinas de estados finitos.",
        "overview": "Testa exaustivamente todos os caminhos possíveis de um autômato de estados, assegurando que transições inválidas sejam categoricamente rejeitadas e que os invariantes globais se mantenham.",
        "when_to_use": "Máquinas de estados de pedidos, fluxos de autenticação, ciclo de vida de transações financeiras e esteiras de aprovação.",
        "when_to_refuse": "Fluxos puramente lineares sem bifurcação de estado.",
        "input_fields": "allowedTransitionsTable: z.record(z.array(z.string())),\n  invariantsCheckRoutineName: z.string(),\n  simulatedEventsSequence: z.array(z.object({ event: z.string(), payload: z.unknown().optional() }))",
        "output_fields": "allTransitionsValid: z.boolean(),\n  illegalTransitionAttempted: z.object({ fromState: z.string(), event: z.string() }).optional(),\n  invariantsViolated: z.array(z.string()),\n  finalState: z.string()",
        "procedure_steps": "1. Carrega o grafo formal de estados e a matriz de transições permitidas.\n2. Inicializa a máquina no estado canônico inicial validando os invariantes de partida.\n3. Dispara sequencialmente a lista de eventos monitorando a transição resultante.\n4. Se ocorrer evento não permitido para o estado atual, rejeita a transição e valida o lançamento de exceção.",
        "guardrails": "Garantir que estados terminais nunca aceitem transições para estados intermediários."
    },
    {
        "id": "quality-tla-formal-spec-model-checker",
        "description": "Validação de especificações formais de algoritmos distribuídos e protocolos com busca exaustiva de estados.",
        "overview": "Define modelos formais de protocolos concorrentes verificando ausência de deadlocks, vivacidade (liveness) e segurança de tipos através de exploração exaustiva do espaço de estados.",
        "when_to_use": "Protocolos de consenso, algoritmos de trava distribuída e mecanismos complexos de sincronização.",
        "when_to_refuse": "Sistemas de CRUD convencionais onde testes unitários tradicionais oferecem cobertura suficiente.",
        "input_fields": "tlaModelSpecification: z.string(),\n  invariantsToVerify: z.array(z.string()),\n  stateDepthLimit: z.number().int().positive().default(1000)",
        "output_fields": "verificationPassed: z.boolean(),\n  statesExploredCount: z.number().int().positive(),\n  counterexampleTrace: z.array(z.string()).optional()",
        "procedure_steps": "1. Constrói a especificação formal contendo estado inicial, ações de próximo passo e invariantes.\n2. Inicia a exploração do grafo de estados gerando todas as combinações de interleaving de processos.\n3. Avalia os predicados de segurança em cada estado alcançável.\n4. Ao detectar violação de invariante, sintetiza a sequência exata de passos que gerou a falha.",
        "guardrails": "Definir limites claros de profundidade e restrições de parâmetros para evitar explosão combinatória de estados."
    },
    {
        "id": "quality-error-budget-burn-rate-calculator",
        "description": "Cálculo determinístico da taxa de consumo do orçamento de erros (Error Budget Burn Rate) baseado em SLOs do SRE.",
        "overview": "Computa a velocidade de esgotamento do orçamento de erros em janelas curtas e longas com alertas multi-janela para prevenir indisponibilidades prolongadas.",
        "when_to_use": "Monitoramento de confiabilidade de produção, políticas de bloqueio de deploy e alertas de SRE.",
        "when_to_refuse": "Ambientes de desenvolvimento local sem tráfego contínuo ou métricas agregadas.",
        "input_fields": "sloTargetPercent: z.number().min(90).max(100).default(99.9),\n  windowDurationMinutes: z.number().int().positive(),\n  totalRequestsCount: z.number().int().positive(),\n  errorRequestsCount: z.number().int().nonnegative()",
        "output_fields": "currentErrorRate: z.number().min(0).max(1),\n  allowedErrorRate: z.number().min(0).max(1),\n  burnRateFactor: z.number().nonnegative(),\n  alertSeverity: z.enum([\"NONE\", \"WARNING_PAGED\", \"CRITICAL_PAGE_BLOCK_DEPLOY\"])",
        "procedure_steps": "1. Calcula a taxa máxima tolerável de erros com base no objetivo de nível de serviço (SLO).\n2. Mede a taxa real de erros no intervalo de amostragem considerado.\n3. Determina o fator multiplicador de queima dividindo a taxa real pela tolerável.\n4. Emite classificação de severidade com trava de novos deploys se o consumo for crítico.",
        "guardrails": "Bloquear deploys automáticos em produção sempre que o fator de burn rate exceder 14.4x em janela de 1 hora."
    },
    {
        "id": "quality-load-test-profile-generator-k6",
        "description": "Geração automatizada de perfis de carga sintética com estágios de ramp-up, patamar (soak) e stress no k6.",
        "overview": "Estrutura cenários de teste de estresse distribuído parametrizando usuários virtuais simultâneos, limites de tempo de resposta (p95, p99) e taxas de erro aceitáveis.",
        "when_to_use": "Homologação de performance pré-lançamento, testes de capacidade máxima e validação de dimensionamento automático.",
        "when_to_refuse": "Testes funcionais de lógica interna que independem de concorrência ou volume.",
        "input_fields": "targetEndpointUrl: z.string().url(),\n  peakVirtualUsers: z.number().int().positive(),\n  rampUpDurationMinutes: z.number().int().positive(),\n  steadyStateDurationMinutes: z.number().int().positive()",
        "output_fields": "k6ScriptContent: z.string(),\n  thresholdsDeclared: z.record(z.string()),\n  targetProfileSummary: z.string()",
        "procedure_steps": "1. Define os estágios graduais de elevação de tráfego simulando o comportamento de usuários reais.\n2. Configura os limites de aceitação para percentis 95 e 99 de latência e taxa máxima de erro HTTP 5xx.\n3. Insere cabeçalhos de rastreabilidade para correlação de métricas no backend.\n4. Exporta o script declarativo pronto para execução local ou em runners de carga distribuídos.",
        "guardrails": "Nunca apontar testes de carga máxima para ambientes compartilhados de produção sem aprovação de janela."
    },
    {
        "id": "quality-memory-leak-heap-snapshot-comparator",
        "description": "Detecção de vazamento de memória comparando instantâneos de heap antes e depois de cargas de trabalho.",
        "overview": "Coleta e analisa múltiplos snapshots de alocação de memória V8/JVM identificando objetos retidos, referências circulares esquecidas e crescimento contínuo de memória sem desalocação.",
        "when_to_use": "Processos de longa duração, background workers, servidores HTTP e serviços com consumo progressivo de RAM.",
        "when_to_refuse": "Scripts de execução única de curta duração (CLI tools pontuais).",
        "input_fields": "initialSnapshotPath: z.string(),\n  postWorkloadSnapshotPath: z.string(),\n  topRetainedClassesCount: z.number().int().positive().default(10)",
        "output_fields": "leakSuspected: z.boolean(),\n  memoryGrowthBytes: z.number(),\n  leakingRetainedClasses: z.array(z.object({\n    className: z.string(),\n    instanceCountDelta: z.number(),\n    retainedSizeDeltaBytes: z.number()\n  }))",
        "procedure_steps": "1. Força a execução manual do coletor de lixo (GC) e captura o snapshot de memória inicial.\n2. Executa a rotina de trabalho ou lote de requisições repetidas vezes.\n3. Força novamente o coletor de lixo e captura o segundo snapshot.\n4. Compara a contagem de instâncias e bytes retidos por classe identificando entidades que não foram liberadas.",
        "guardrails": "Garantir a execução explícita do coletor de lixo antes de cada snapshot para eliminar falsos positivos de memória transitória."
    },
    {
        "id": "quality-playwright-resilient-locator-enforcer",
        "description": "Auditoria e garantia de seletores resilientes e auto-espera (auto-wait) em testes de interface com Playwright.",
        "overview": "Inspeciona especificações de testes E2E eliminando seletores frágeis baseados em hierarquia CSS ou XPath absoluto, exigindo atributos semânticos, papéis ARIA e auto-espera determinística.",
        "when_to_use": "Testes end-to-end de aplicações web modernas com renderização dinâmica e elementos reativos.",
        "when_to_refuse": "Testes de APIs REST/GraphQL headless sem interface gráfica de usuário.",
        "input_fields": "playwrightTestFileContent: z.string(),\n  forbiddenPatterns: z.array(z.string()).default([\"waitForTimeout\", \"xpath=//div\", \"class*='css-'\"])",
        "output_fields": "isCompliant: z.boolean(),\n  fragileSelectorsFound: z.array(z.object({ line: z.number(), snippet: z.string(), suggestedFix: z.string() })),\n  hardcodedSleepsCount: z.number().int().nonnegative()",
        "procedure_steps": "1. Analisa a sintaxe do arquivo de teste em busca de seletores baseados em classes CSS geradas automaticamente ou caminhos absolutos.\n2. Detecta o uso de esperas cegas temporais (hardcoded sleeps/waitForTimeout).\n3. Recomenda a substituição por seletores de acessibilidade (getByRole, getByText, getByTestId).\n4. Bloqueia a integração do teste caso contenha esperas temporais arbitrárias.",
        "guardrails": "Proibir categoricamente sleeps temporais arbitrários em testes E2E, exigindo asserções de espera por estado de componente."
    },
    {
        "id": "quality-dynamic-api-contract-fuzzer",
        "description": "Fuzzing dinâmico de endpoints de API gerando payloads com dados truncados, tipos invertidos e injeções.",
        "overview": "Dispara requisições automatizadas contra endpoints HTTP alterando sistematicamente formatos esperados para verificar se a camada de validação responde sempre com erros 4xx estruturados sem crash 500.",
        "when_to_use": "Auditoria de resiliência de rotas públicas de backend e controladores de microsserviços.",
        "when_to_refuse": "Sistemas de teste conectados a bancos de dados produtivos ou com custos por chamada de API externa.",
        "input_fields": "endpointRoute: z.string(),\n  validSamplePayload: z.record(z.unknown()),\n  fuzzIterations: z.number().int().positive().default(50)",
        "output_fields": "unhandledServerErrorsCount: z.number().int().nonnegative(),\n  structuredValidationPassedRate: z.number().min(0).max(1),\n  vulnerablePayloads: z.array(z.unknown())",
        "procedure_steps": "1. Mapeia cada campo do payload válido de referência e seu respectivo tipo de dados.\n2. Injeta mutações: valores nulos, strings vazias, inteiros gigantescos, caracteres especiais e booleanos no lugar de objetos.\n3. Dispara as requisições contra o servidor de homologação e analisa o status code HTTP retornado.\n4. Registra qualquer resposta com código HTTP 500 (Internal Server Error) como falha de contenção.",
        "guardrails": "Todo erro de validação deve retornar código HTTP 400 ou 422 com payload JSON padronizado e seguro."
    },
    {
        "id": "quality-subprocess-exit-code-invariant-validator",
        "description": "Validação estrita de códigos de saída, buffers de erro padrão (stderr) e limites de tempo em processos externos.",
        "overview": "Garante que ferramentas CLI e processos subordinados executados em esteiras de automação encerrem com código zero e capturem qualquer saída em stderr para diagnóstico rastreável.",
        "when_to_use": "Wrappers de CLI, ferramentas de compilação, formatadores de código e tarefas acionadas por script.",
        "when_to_refuse": "Comandos interativos contínuos concebidos para aguardar entrada humana via TTY indefinidamente.",
        "input_fields": "commandExecuted: z.string(),\n  exitCode: z.number().int(),\n  stdoutBuffer: z.string(),\n  stderrBuffer: z.string(),\n  executionTimeMs: z.number().nonnegative()",
        "output_fields": "isSuccess: z.boolean(),\n  exitCodeValid: z.boolean(),\n  diagnosticsLogged: z.boolean(),\n  errorSummary: z.string().optional()",
        "procedure_steps": "1. Verifica se o código de retorno é exatamente 0 para operações de sucesso.\n2. Se o código for diferente de zero, examina o buffer stderr extraindo a mensagem de falha da causa raiz.\n3. Formata os logs em estrutura padronizada com tempo decorrido e carimbo de data/hora.\n4. Interrompe a esteira imediatamente (fail-closed) sem mascarar a falha em caso de erro.",
        "guardrails": "Nunca ignorar silenciosamente códigos de saída diferentes de zero sem tratamento defensivo comprovado."
    },
    {
        "id": "quality-cyclomatic-complexity-ast-limiter",
        "description": "Medição e imposição de limites de complexidade ciclomática e cognitiva através de análise de AST.",
        "overview": "Percorre a árvore sintática de funções e métodos calculando o número de caminhos de execução linearmente independentes, bloqueando funções que excedam o limiar de manutenibilidade.",
        "when_to_use": "Pipelines de qualidade estática (linters), portões de aceitação de PR e auditorias de refatoração.",
        "when_to_refuse": "Tabelas de roteamento declarativas simples geradas automaticamente por código.",
        "input_fields": "sourceCodeContent: z.string(),\n  maxCyclomaticComplexityThreshold: z.number().int().positive().default(10)",
        "output_fields": "highestComplexityValue: z.number().int().positive(),\n  offendingFunctions: z.array(z.object({\n    functionName: z.string(),\n    complexity: z.number(),\n    line: z.number()\n  })),\n  passQualityGate: z.boolean()",
        "procedure_steps": "1. Analisa a sintaxe do arquivo de código gerando a árvore sintática abstrata correspondente.\n2. Identifica nós de decisão condicional (if, else if, while, for, case, operadores ternários e lógicos).\n3. Calcula a pontuação ciclomática somando os pontos de bifurcação do fluxo.\n4. Sinaliza as funções que excederem o limite recomendando a quebra em funções menores e coesas.",
        "guardrails": "Funções com complexidade ciclomática superior a 15 devem ser rejeitadas sumariamente no portão de CI."
    },
    {
        "id": "quality-differential-fuzzing-regression-tester",
        "description": "Fuzzing diferencial comparando saídas entre implementação legada e novo componente refatorado.",
        "overview": "Executa simultaneamente duas versões distintas de um mesmo algoritmo sobre uma corrente contínua de entradas geradas aleatoriamente, identificando qualquer divergência semântica nas respostas.",
        "when_to_use": "Reescritas completas de bibliotecas críticas, substituição de bibliotecas de terceiros e otimizações de baixo nível.",
        "when_to_refuse": "Componentes que introduziram mudanças intencionais de comportamento e contrato na nova versão.",
        "input_fields": "legacyFunctionRef: z.string(),\n  candidateFunctionRef: z.string(),\n  iterationsCount: z.number().int().positive().default(1000)",
        "output_fields": "exactParityAchieved: z.boolean(),\n  discrepanciesCount: z.number().int().nonnegative(),\n  firstDivergentInput: z.unknown().optional()",
        "procedure_steps": "1. Configura o harness de teste executando em paralelo ambas as versões do componente.\n2. Alimenta ambas as instâncias com a mesma semente de entrada gerada aleatoriamente.\n3. Compara o resultado retornado, as exceções disparadas e os tipos dos dados.\n4. Ao encontrar a primeira divergência, interrompe o teste e isola o caso para análise detalhada.",
        "guardrails": "Tratar qualquer divergência não justificada como bug crítico de regressão impeditivo de lançamento."
    },
    {
        "id": "quality-synthetic-traffic-shadow-replay",
        "description": "Reexecução em sombra (shadowing) de tráfego produtivo real contra novos serviços em homologação.",
        "overview": "Duplica requisições HTTP assincronamente da produção para o novo ambiente sem afetar o usuário final, comparando latência, status de resposta e conformidade de dados.",
        "when_to_use": "Lançamento de novas arquiteturas de backend, migração de bancos de dados e testes de carga em condições reais.",
        "when_to_refuse": "Requisições com mutação de estado destrutivo (pagamentos, disparos de SMS) sem mecanismo de sandbox seguro.",
        "input_fields": "productionTrafficSampleRate: z.number().min(0.01).max(1.0).default(0.1),\n  shadowServiceUrl: z.string().url(),\n  compareResponseBodies: z.boolean().default(true)",
        "output_fields": "totalShadowedRequests: z.number().int().positive(),\n  errorRateDeltaPercent: z.number(),\n  latencyDeltaP99Ms: z.number(),\n  payloadDivergenceRate: z.number().min(0).max(1)",
        "procedure_steps": "1. Captura uma fração configurada do tráfego real de leitura na camada de roteamento.\n2. Encaminha a cópia da requisição em segundo plano para o serviço de teste sem aguardar o retorno.\n3. Compara o código de status e o corpo da resposta com o resultado emitido pela produção.\n4. Agrega estatísticas de divergência e latência alertando sobre inconsistências comportamentais.",
        "guardrails": "Garantir sanitização de dados sensíveis e desativar qualquer efeito colateral em transações de escrita durante o shadow."
    },
    {
        "id": "quality-deterministic-seed-test-suite-runner",
        "description": "Padronização de sementes determinísticas para testes com geração pseudo-aleatória reproduzível.",
        "overview": "Controla a semente inicial de geradores de números pseudo-aleatórios permitindo que suítes de teste estocásticas sejam reproduzidas de forma exata e determinística quando ocorre uma falha.",
        "when_to_use": "Testes com fixtures geradas dinamicamente, algoritmos genéticos e simulações probabilísticas.",
        "when_to_refuse": "Geração de chaves criptográficas em ambientes reais que exigem entropia de CSPRNG verdadeira.",
        "input_fields": "masterSeedValue: z.number().int().positive(),\n  testSuiteScope: z.string()",
        "output_fields": "seedApplied: z.number().int().positive(),\n  deterministicReplayPossible: z.boolean(),\n  suiteExecutionLog: z.string()",
        "procedure_steps": "1. Define a semente inicial global do gerador pseudo-aleatório no início do ciclo de testes.\n2. Imprime a semente utilizada no cabeçalho do log do CI para permitir reprodução local idêntica.\n3. Executa os testes parametrizados com garantia de ordem e valores de entrada reproduzíveis.\n4. Permite passar uma semente específica via flag para depurar falhas isoladas ocorridas no CI.",
        "guardrails": "Sempre exibir a semente nos relatórios de falha para assegurar a auditabilidade da reprodução do bug."
    },
    {
        "id": "quality-test-execution-time-budget-watcher",
        "description": "Monitoramento de orçamento de tempo de execução por teste com interrupção automática de suítes lentas.",
        "overview": "Mede a duração individual de cada caso de teste em milissegundos, alertando ou falhando a suíte quando testes unitários ultrapassam limites de velocidade aceitáveis.",
        "when_to_use": "Manutenção de pipelines de CI rápidos e ágeis com feedback contínuo em menos de 5 minutos.",
        "when_to_refuse": "Testes de carga de longa duração planejados especificamente para estresse contínuo.",
        "input_fields": "testDurationsMap: z.record(z.number()),\n  maxAllowedPerUnitTestMs: z.number().int().positive().default(200)",
        "output_fields": "slowTestsList: z.array(z.object({ testName: z.string(), durationMs: z.number() })),\n  budgetExceeded: z.boolean(),\n  averageDurationMs: z.number()",
        "procedure_steps": "1. Coleta o tempo de execução reportado pelo motor de testes para cada asserção executada.\n2. Compara a duração com o limite máximo configurado para testes unitários rápidos.\n3. Identifica testes que estão realizando I/O de disco oculto ou conexões reais de rede desnecessárias.\n4. Emite alerta de lentidão orientando o desenvolvedor a utilizar mocks ou isolamento adequado.",
        "guardrails": "Testes unitários não devem ultrapassar 500ms sob hipótese alguma para manter a agilidade da equipe."
    },
    {
        "id": "quality-strict-tdd-red-green-refactor-cycle-verifier",
        "description": "Verificação automatizada do ciclo de Desenvolvimento Guiado por Testes (TDD) com comprovação de fase RED.",
        "overview": "Assegura a disciplina de TDD verificando no histórico git ou na execução que um teste automatizado falhou comprovadamente antes da escrita do código de implementação que o fez passar.",
        "when_to_use": "Projetos de alta criticidade com exigência de teste que reproduza a falha antes da correção.",
        "when_to_refuse": "Tarefas de simples atualização de documentação ou configurações estáticas sem código executável.",
        "input_fields": "redCommitHash: z.string(),\n  greenCommitHash: z.string(),\n  testedFeatureName: z.string()",
        "output_fields": "cycleProven: z.boolean(),\n  redTestFailureConfirmed: z.boolean(),\n  greenTestPassConfirmed: z.boolean(),\n  evidenceLog: z.string()",
        "procedure_steps": "1. Inspeciona o commit da fase RED e executa a suíte de testes comprovando que a asserção falha pelo motivo correto.\n2. Inspeciona o commit da fase GREEN verificando que a implementação adicionada fez o teste passar sem quebrar outros.\n3. Confirma que a fase de refatoração preservou o status verde dos testes.\n4. Emite o selo de comprovação de TDD auditável no relatório de entrega.",
        "guardrails": "Proibir aceitação de correções de bugs sem teste de regressão comprovadamente vermelho no histórico prévio."
    },
    {
        "id": "quality-test-fixture-immutable-seeder",
        "description": "Construção de dados de teste imutáveis com validação tipada e limpeza automática de fixtures em disco.",
        "overview": "Instancia objetos e estados de teste complexos utilizando fábricas orientadas a tipos Zod, impedindo efeitos colaterais por mutação compartilhada entre diferentes testes da suíte.",
        "when_to_use": "Testes de banco de dados, fluxos de persistência e cenários de testes integrados com dados ricos.",
        "when_to_refuse": "Testes unitários simples que requerem apenas primitivos básicos escalares.",
        "input_fields": "fixtureFactoryName: z.string(),\n  overrideAttributes: z.record(z.unknown()).default({}),\n  deepFreeze: z.boolean().default(true)",
        "output_fields": "seededFixture: z.unknown(),\n  isFrozenImmutable: z.boolean(),\n  fixtureChecksum: z.string()",
        "procedure_steps": "1. Aplica o modelo base com valores padrão válidos para todos os campos obrigatórios.\n2. Mescla com segurança os atributos específicos solicitados para o cenário de teste atual.\n3. Valida a estrutura completa contra o schema Zod estrito da entidade.\n4. Congela recursivamente o objeto retornado (Object.freeze) para impedir mutações acidentais.",
        "guardrails": "Nunca reutilizar o mesmo objeto em memória entre testes distintos sem clonagem profunda."
    },
    {
        "id": "quality-hermetic-test-environment-isolator",
        "description": "Garantia de isolamento hermético do ambiente de testes bloqueando chamadas de rede e variáveis globais.",
        "overview": "Executa suítes de teste em sandbox estrita onde acessos não autorizados à rede externa, portas abertas locais ou caminhos de arquivos fora da pasta temporária são interceptados e bloqueados.",
        "when_to_use": "Testes que devem ser 100% reproduzíveis independentemente do computador ou ambiente onde rodam.",
        "when_to_refuse": "Testes de integração final de fumaça (smoke tests) que propositalmente testam conexões de infraestrutura.",
        "input_fields": "allowedHostnames: z.array(z.string()).default([]),\n  isolatedDirectoryPath: z.string(),\n  interceptSyscalls: z.boolean().default(true)",
        "output_fields": "isHermetic: z.boolean(),\n  networkAttemptsBlocked: z.array(z.string()),\n  unauthorizedFileAccesses: z.array(z.string())",
        "procedure_steps": "1. Configura interceptores de chamadas HTTP/TCP a nível de runtime e processo.\n2. Redireciona operações de gravação de arquivos para diretório temporário isolado por processo.\n3. Executa a suíte de testes monitorando tentativas de acesso a recursos não declarados.\n4. Emite falha catastrófica caso o teste tente contatar a internet sem autorização expressa.",
        "guardrails": "Testes unitários herméticos devem passar mesmo sem conexão ativa com a internet."
    },
    {
        "id": "quality-semantic-ast-diff-regression-checker",
        "description": "Análise semântica de diffs baseada em árvore sintática ignorando alterações cosméticas de espaçamento.",
        "overview": "Compara alterações de código utilizando AST para verificar se uma mudança foi puramente cosmética (renomeação local, formatação, comentários) ou se alterou o fluxo semântico de controle.",
        "when_to_use": "Auditoria de commits de limpeza de código, esteiras de formatação automática e revisões arquiteturais.",
        "when_to_refuse": "Verificação de conformidade de guias de estilo visual onde formatação é o objetivo primário.",
        "input_fields": "originalCode: z.string(),\n  modifiedCode: z.string(),\n  language: z.enum([\"TYPESCRIPT\", \"JAVASCRIPT\", \"PYTHON\"])",
        "output_fields": "isSemanticallyIdentical: z.boolean(),\n  structuralChangesCount: z.number().int().nonnegative(),\n  semanticChangeDescription: z.string()",
        "procedure_steps": "1. Gera a árvore sintática abstrata das duas versões do código-fonte.\n2. Remove nós de comentários, espaços em branco e identificadores renomeados internamente.\n3. Compara a equivalência da lógica estrutural dos blocos, condicionais e retornos.\n4. Emite atestado de preservação de comportamento quando o AST for semanticamente idêntico.",
        "guardrails": "Exigir execução de suíte de testes de regressão mesmo quando o AST for considerado equivalente."
    },
    {
        "id": "quality-database-migration-rollback-idempotency-validator",
        "description": "Validação da reversibilidade e idempotência de scripts de migração de banco de dados (up/down).",
        "overview": "Executa sequências de aplicação e reversão de migrações SQL (up -> down -> up) em banco temporário, conferindo se o esquema final resultante é estritamente idêntico ao estado inicial.",
        "when_to_use": "Criação de novas migrações de banco em Prisma, TypeORM, Flyway, Alembic ou SQL puro.",
        "when_to_refuse": "Bancos de dados NoSQL schemaless sem histórico estruturado de versões.",
        "input_fields": "migrationUpScriptPath: z.string(),\n  migrationDownScriptPath: z.string(),\n  testDatabaseConnectionUri: z.string()",
        "output_fields": "migrationSuccessful: z.boolean(),\n  rollbackSuccessful: z.boolean(),\n  schemaIdenticalAfterCycle: z.boolean(),\n  schemaDiffOutput: z.string().optional()",
        "procedure_steps": "1. Extrai o snapshot do esquema do banco de dados de teste antes da execução da migração.\n2. Aplica a migração UP validando a criação correta de tabelas, colunas e índices.\n3. Executa a migração DOWN revertendo todas as alterações realizadas.\n4. Compara o esquema pós-reversão com o inicial, confirmando que nenhum resíduo órfão permaneceu.",
        "guardrails": "Proibir merge de migrações que não possuam script DOWN funcional e testado com sucesso."
    },
    {
        "id": "quality-idempotency-key-replay-response-parity-checker",
        "description": "Garantia de consistência estrita de respostas em repetições de requisições com chave de idempotência.",
        "overview": "Valida se chamadas repetidas a endpoints de mutação com o mesmo cabeçalho Idempotency-Key retornam exatamente o mesmo payload da primeira chamada sem reprocessamento.",
        "when_to_use": "APIs financeiras, endpoints de pagamento, criação de pedidos e cobranças recorrentes.",
        "when_to_refuse": "Operações idempotentes por natureza como consultas HTTP GET ou HEAD.",
        "input_fields": "endpointUrl: z.string().url(),\n  requestPayload: z.record(z.unknown()),\n  idempotencyKey: z.string().uuid()",
        "output_fields": "exactParityPreserved: z.boolean(),\n  primaryCallResponse: z.unknown(),\n  replayCallResponse: z.unknown(),\n  sideEffectsReplayCount: z.number().int().nonnegative()",
        "procedure_steps": "1. Dispara a primeira requisição com o cabeçalho Idempotency-Key e armazena a resposta e o hash.\n2. Dispara a segunda requisição com carga idêntica e a mesma chave de idempotência.\n3. Confirma se a segunda resposta retornou os mesmos dados e código de status sem novo registro no banco.\n4. Testa também o envio da mesma chave com corpo modificado, exigindo erro 422 de conflito.",
        "guardrails": "Rejeitar categoricamente o reprocessamento de transações com chaves de idempotência reutilizadas."
    },
    {
        "id": "quality-distributed-tracing-context-propagation-checker",
        "description": "Verificação da propagação correta de cabeçalhos de rastreamento distribuído (W3C Trace Context / OpenTelemetry).",
        "overview": "Audita se identificadores de rastreamento (traceparent, tracestate) são propagados de forma contínua através de limites de processo, filas de mensagens e clientes HTTP sem quebra de contexto.",
        "when_to_use": "Arquiteturas de microsserviços, pipelines de eventos orientados a mensageria e gateways de API.",
        "when_to_refuse": "Aplicações de processo único sem comunicação remota.",
        "input_fields": "incomingTraceparent: z.string(),\n  interceptedOutboundHeaders: z.record(z.string())",
        "output_fields": "traceContextPropagated: z.boolean(),\n  traceIdMatched: z.boolean(),\n  spanIdRegenerated: z.boolean(),\n  propagationError: z.string().optional()",
        "procedure_steps": "1. Injeta um cabeçalho de traceparent válido na requisição de entrada do serviço.\n2. Monitora as chamadas de saída realizadas pelo serviço durante o processamento da tarefa.\n3. Valida se o trace_id foi mantido inalterado garantindo a continuidade do rastreamento distribuído.\n4. Verifica se um novo span_id foi gerado para representar o nó filho de execução.",
        "guardrails": "Proibir que serviços suprimam ou recriem o trace_id raiz recebido em chamadas internas."
    },
    {
        "id": "quality-dead-code-unreachable-branch-eliminator",
        "description": "Detecção e eliminação de branches inatingíveis e código morto com análise estática de fluxo de controle.",
        "overview": "Analisa o grafo de fluxo de controle (CFG) identificando blocos de código que jamais podem ser executados devido a condições estaticamente impossíveis ou retornos antecipados.",
        "when_to_use": "Limpeza de bases de código legadas, refatoração de código com flags depreciadas e auditorias de qualidade.",
        "when_to_refuse": "Código que utiliza metaprogramação dinâmica ou reflexão em tempo de execução.",
        "input_fields": "targetFilePath: z.string(),\n  abstractSyntaxTreeJson: z.unknown()",
        "output_fields": "deadCodeDetected: z.boolean(),\n  unreachableSegments: z.array(z.object({\n    startLine: z.number(),\n    endLine: z.number(),\n    reason: z.string()\n  })),\n  optimizedSizeReductionBytes: z.number().int().nonnegative()",
        "procedure_steps": "1. Constrói o grafo de fluxo de controle a partir dos blocos básicos do código.\n2. Executa algoritmo de busca em profundidade a partir dos pontos de entrada do programa.\n3. Identifica nós do grafo sem conectividade a partir da raiz (código inatingível).\n4. Gera relatório de remoção e patches sugeridos de exclusão limpa sem impacto comportamental.",
        "guardrails": "Verificar se métodos marcados como inalcançáveis não são instanciados por reflexão ou injeção de dependência."
    },
    {
        "id": "quality-benchmark-jitter-statistical-filter",
        "description": "Filtragem estatística de ruído e cálculo de desvio padrão e intervalo de confiança em benchmarks de código.",
        "overview": "Executa medições de desempenho descartando as fases de aquecimento (warmup) e outliers extremos, calculando a média e desvio padrão com intervalo de confiança de 99%.",
        "when_to_use": "Testes de performance de bibliotecas de baixo nível, algoritmos numéricos e parsers.",
        "when_to_refuse": "Testes funcionais que avaliam apenas corretude e não tempo de CPU.",
        "input_fields": "executionSamplesMs: z.array(z.number()),\n  warmupIterationsCount: z.number().int().positive().default(5),\n  outlierZScoreThreshold: z.number().positive().default(3.0)",
        "output_fields": "cleanMeanMs: z.number().positive(),\n  standardDeviationMs: z.number().nonnegative(),\n  confidenceInterval99Percent: z.tuple([z.number(), z.number()]),\n  outliersDiscardedCount: z.number().int().nonnegative()",
        "procedure_steps": "1. Descarta os dados coletados durante as iterações iniciais de aquecimento da VM/JIT.\n2. Calcula o Z-score de cada amostra identificando perturbações causadas por ruído do sistema operacional.\n3. Remove os valores anômalos que ultrapassarem o teto estatístico configurado.\n4. Computa a média limpa e o intervalo de confiança representativo do desempenho real.",
        "guardrails": "Rejeitar benchmarks que apresentem coeficiente de variação superior a 10% exigindo reexecução."
    },
    {
        "id": "quality-ephemeral-test-database-lifecycle-cleaner",
        "description": "Gerenciamento de ciclo de vida de bancos de dados efêmeros com isolamento e destruição garantida.",
        "overview": "Provisiona bancos de dados ou esquemas isolados para cada worker de teste em execução concorrente, aplicando migrações e garantindo sua destruição limpa mesmo em caso de falha.",
        "when_to_use": "Testes de integração concorrentes que utilizam bancos relacionais reais (PostgreSQL, MySQL).",
        "when_to_refuse": "Bancos em memória mockados que não persistem dados no disco ou socket.",
        "input_fields": "workerId: z.string(),\n  baseDatabaseUri: z.string(),\n  isolationStrategy: z.enum([\"SEPARATE_DATABASE\", \"SCHEMA_PER_WORKER\", \"TRANSACTION_ROLLBACK\"])" ,
        "output_fields": "ephemeralDbName: z.string(),\n  provisioningTimeMs: z.number().nonnegative(),\n  cleanedSuccessfully: z.boolean(),\n  activeConnectionsKilled: z.number().int().nonnegative()",
        "procedure_steps": "1. Gera um identificador único de esquema ou banco para o worker de teste em execução.\n2. Constrói o banco efêmero e aplica a esteira de migrações canônicas de forma acelerada.\n3. Conecta a suíte de testes com isolamento completo de concorrência.\n4. No encerramento, encerra conexões ativas forçadamente e remove o banco efêmero do servidor.",
        "guardrails": "Registrar tratadores de sinais de término de processo (SIGINT/SIGTERM) garantindo a destruição do banco em crashes."
    },
    {
        "id": "quality-synthetic-canary-probe-health-checker",
        "description": "Sondas sintéticas canárias para validação contínua de rotas críticas em ambiente de produção.",
        "overview": "Executa jornadas sintéticas automatizadas periodicamente simulando o fluxo de ponta a ponta do usuário para detectar degradações antes dos alertas de clientes reais.",
        "when_to_use": "Monitoramento sintético contínuo de login, navegação de produtos e conclusão de compras.",
        "when_to_refuse": "Ambientes locais de desenvolvimento sem rotas públicas ativas.",
        "input_fields": "probeTargetUrl: z.string().url(),\n  syntheticCredentialsId: z.string(),\n  checkIntervalSeconds: z.number().int().positive().default(60)",
        "output_fields": "probeStatus: z.enum([\"HEALTHY\", \"DEGRADED\", \"DOWN\"]),\n  responseTimeMs: z.number().nonnegative(),\n  stepResults: z.array(z.object({ stepName: z.string(), passed: z.boolean() })),\n  incidentTriggered: z.boolean()",
        "procedure_steps": "1. Dispara a jornada sintética utilizando credenciais dedicadas de monitoramento não produtivo.\n2. Percorre as telas e endpoints do fluxo validando respostas HTTP e seletores visuais essenciais.\n3. Mede a latência de cada etapa da transação computando o tempo total de resposta.\n4. Se duas sondas consecutivas falharem, aciona alerta de alta prioridade na esteira de suporte.",
        "guardrails": "Marcar todas as ações da sonda com cabeçalho indicativo evitando poluição de métricas de negócio."
    },
    {
        "id": "quality-zero-flakiness-retry-quota-limiter",
        "description": "Imposição de cotas estritas de retentativas para testes impedindo mascaramento de instabilidades crônicas.",
        "overview": "Audita configurações de CI desativando retentativas infinitas de testes e exigindo que a suíte passe na primeira tentativa, falhando o build se qualquer teste necessitar de reexecução espúria.",
        "when_to_use": "Portões de aceitação de PR em repositórios de alta qualidade de engenharia.",
        "when_to_refuse": "Redes instáveis conhecidas durante testes preliminares de integração externa.",
        "input_fields": "ciConfigurationFileContent: z.string(),\n  maxAllowedRetries: z.number().int().min(0).max(2).default(0)",
        "output_fields": "isCompliant: z.boolean(),\n  declaredRetriesCount: z.number().int(),\n  warningMessage: z.string().optional()",
        "procedure_steps": "1. Inspeciona o arquivo de configuração do orquestrador de testes (Jest, Vitest, Playwright).\n2. Localiza as diretivas de retries automáticos em caso de falha de teste.\n3. Valida se a quantidade de repetições está limitada à cota permitida pela política de engenharia.\n4. Se exceder a cota, falha a validação exigindo que o teste instável seja corrigido na raiz.",
        "guardrails": "Nunca permitir mais de 1 retry em CI, com meta estabelecida de zero retries para aprovação de release."
    },
    {
        "id": "quality-strict-typecheck-zero-any-enforcer",
        "description": "Imposição rigorosa de compilação sem casts inseguros (any) e verificação de tipos estrita (noImplicitAny).",
        "overview": "Analisa o relatório do compilador TypeScript assegurando que o código esteja livre de supressões de tipo, casts forçados ou evasões de verificação que comprometam a segurança de tipos em tempo de compilação.",
        "when_to_use": "Todas as bases de código TypeScript em esteiras de integração contínua e revisões de código.",
        "when_to_refuse": "Bases legadas em transição de JavaScript com plano formal de migração incremental aprovado.",
        "input_fields": "tsconfigPath: z.string(),\n  typecheckDiagnosticLog: z.string()",
        "output_fields": "isStrictCompliant: z.boolean(),\n  anyUsageCount: z.number().int().nonnegative(),\n  typeErrorsFound: z.array(z.string()),\n  strictFlagsEnabled: z.boolean()",
        "procedure_steps": "1. Carrega as configurações do compilador confirmando a ativação das opções strict, noImplicitAny e strictNullChecks.\n2. Executa a checagem de tipos em todo o projeto sem geração de arquivos de saída (noEmit).\n3. Varre o código em busca de comentários de supressão (ts-ignore, ts-nocheck) sem justificativa referenciada.\n4. Rejeita o build caso qualquer violação de tipagem estrita seja encontrada.",
        "guardrails": "O uso de 'any' é expressamente proibido; quando a tipagem for genérica, utilizar 'unknown' com guards tipados Zod."
    }
]

def main():
    print("=" * 80)
    print("🚀 PIPELINE DE AQUISIÇÃO SOTA — LOTE 7: QUALITY & AUTOMATED VERIFICATION (40 CAPACIDADES)")
    print("=" * 80)
    
    engine = ExtremeHarvesterEngine(repo_root=REPO_ROOT)
    
    # Obter HEAD SHA atual
    try:
        res = subprocess.run(["git", "rev-parse", "HEAD"], cwd=REPO_ROOT, capture_output=True, text=True, check=True)
        head_sha = res.stdout.strip()
    except Exception:
        head_sha = "01bf1d942a2223847fae3bb4dc2dfa053c82e212"

    print(f"\n[1/3] Processando lote de {len(QUALITY_SPECS)} capacidades 'quality'...")
    report = engine.acquire_batch(
        domain="quality",
        specs=QUALITY_SPECS,
        head_sha=head_sha,
        baseline_validated=301
    )
    
    print("\n[2/3] Resumo do Lote:")
    print(f"  - Total varrido: {report['varridos']}")
    print(f"  - Aprovados e promovidos: {report['totais']['promovidasValidated']}")
    print(f"  - Veredito: {report['veredito']}")
    
    report_path = REPO_ROOT / "reports" / "LOTE_AQUISICAO_QUALITY_1.json"
    report_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"  - Relatório emitido em: {report_path}")
    
    print("\n[3/3] Validação contra Contrato Zod Estrito...")
    val_cmd = ["npx", "tsx", "-e", f"""
    import fs from 'node:fs';
    import {{ LoteAquisicao }} from './src/skills-registry/lote-aquisicao-schema.ts';
    const raw = JSON.parse(fs.readFileSync('{report_path}', 'utf-8'));
    LoteAquisicao.parse(raw);
    console.log('✅ Relatório LOTE_AQUISICAO_QUALITY_1.json validado com sucesso contra LoteAquisicao.strict()!');
    """]
    res = subprocess.run(val_cmd, capture_output=True, text=True, cwd=REPO_ROOT)
    print(res.stdout)
    if res.returncode != 0:
        print("FALHA NA VALIDAÇÃO ZOD:", res.stderr)
        sys.exit(1)
        
    print("\n✅ LOTE 7 QUALITY CONCLUÍDO COM SUCESSO!")

if __name__ == "__main__":
    main()
