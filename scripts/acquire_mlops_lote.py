#!/usr/bin/env python3
"""
🚀 Pipeline de Aquisição em Escala — Lote 3: MLOps & Governança de Modelos (40 Capacidades SOTA)
Identidade Canônica: kreftamarcio/q1-agent-stack
Aplica:
- ExtremeHarvesterEngine com Template seguro ($Var)
- 4 Portões Determinísticos (Licença, Desduplicação, Capacidade, Adversarial)
- Contratos TypeScript / Zod (.strict())
- Emissão de reports/LOTE_AQUISICAO_MLOPS_1.json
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

MLOPS_SPECS = [
    {
        "id": "mlops-feature-store-point-in-time-correctness",
        "description": "Junção temporal pontual (ASOF joins) em feature stores evitando vazamento de dados futuros (data leakage) entre features offline e online.",
        "overview": "Garante que ao treinar modelos supervisionados, as features computadas correspondam estritamente ao estado exato do mundo no momento em que a observação ocorreu.",
        "when_to_use": "Criação de datasets de treinamento para modelos de fraude, crédito, churn e previsão de séries temporais.",
        "when_to_refuse": "Sistemas de busca estática onde atributos são imutáveis ao longo do tempo.",
        "input_fields": "entityId: z.string(),\n  eventTimestamp: z.string().datetime(),\n  featureTable: z.string(),\n  maxLookbackMs: z.number().int().positive().default(86400000)",
        "output_fields": "joinedFeatures: z.record(z.any()),\n  featureTimestamp: z.string().datetime(),\n  leakagePrevented: z.boolean()",
        "procedure_steps": "1. Localiza a observação e seu timestamp exato de corte (cutoff).\n2. Executa busca regressiva (ASOF join) na tabela histórica de features por timestamp <= eventTimestamp.\n3. Descarta qualquer registro de feature gravado após o timestamp da observação.\n4. Retorna o vetor de features auditado.",
        "guardrails": "Proibido utilizar features com timestamps posteriores ao evento alvo sob qualquer pretexto."
    },
    {
        "id": "mlops-covariate-drift-kolmogorov-smirnov",
        "description": "Detecção contínua de desvio de covariáveis nas variáveis de entrada via teste estatístico de Kolmogorov-Smirnov e distância de Wasserstein.",
        "overview": "Compara a distribuição empírica cumulativa das features de inferência em produção contra a distribuição da partição de validação.",
        "when_to_use": "Monitoramento de drift de features contínuas em pipelines de inferência de missão crítica.",
        "when_to_refuse": "Variáveis puramente categóricas de cardinalidade discreta (usar teste Chi-quadrado).",
        "input_fields": "featureName: z.string(),\n  baselineDistribution: z.array(z.number()).min(50),\n  productionSample: z.array(z.number()).min(50),\n  alphaSignificance: z.number().min(0.001).max(0.1).default(0.05)",
        "output_fields": "hasDrift: z.boolean(),\n  ksStatistic: z.number().min(0).max(1),\n  pValue: z.number().min(0).max(1),\n  wassersteinDistance: z.number().nonnegative()",
        "procedure_steps": "1. Ordena os vetores de referência e de produção.\n2. Computa as distribuições empíricas cumulativas (eCDF).\n3. Calcula a diferença máxima absoluta (estatística D de KS).\n4. Se pValue < alphaSignificance, declara deriva estatística de covariáveis.",
        "guardrails": "Se p-valor indicar drift significativo, o sistema deve emitir alerta para re-treinamento de modelo."
    },
    {
        "id": "mlops-concept-drift-adaptive-windowing",
        "description": "Detecção adaptativa de desvio de conceito (Concept Drift) em fluxos contínuos de dados usando o algoritmo ADWIN.",
        "overview": "Ajusta dinamicamente a janela de amostragem temporal e detecta mudanças na taxa de erro ou relação de features quando a média de duas subjanelas diverge.",
        "when_to_use": "Streaming de predições e monitoramento de performance com rótulos atrasados em tempo real.",
        "when_to_refuse": "Processamentos pontuais estáticos em lote com janelas fixas pré-definidas.",
        "input_fields": "streamErrorValues: z.array(z.number().min(0).max(1)),\n  confidenceDelta: z.number().min(0.0001).max(0.1).default(0.002)",
        "output_fields": "driftDetected: z.boolean(),\n  windowSize: z.number().int().positive(),\n  meanBefore: z.number(),\n  meanAfter: z.number()",
        "procedure_steps": "1. Adiciona novos valores de perda/erro à cauda da janela adaptativa.\n2. Testa iterativamente todos os cortes possíveis da janela em duas subjanelas W0 e W1.\n3. Se a diferença de médias exceder o threshold derivado do limitante de Hoeffding, declara drift.\n4. Remove elementos obsoletos de W0 e encolhe a janela.",
        "guardrails": "Detectado o drift de conceito, o modelo em produção deve acionar fallback para modelo robusto ou re-treinamento emergencial."
    },
    {
        "id": "mlops-model-shadow-deployment-mirroring",
        "description": "Roteamento e espelhamento de tráfego de produção para modelo sombra (Shadow Deployment) com comparação assíncrona de latência e saída.",
        "overview": "Duplica requisições reais sem afetar o usuário final, enviando cópia para o modelo candidato para validar estabilidade operacional em escala real.",
        "when_to_use": "Validação pré-lançamento de novas versões de modelos antes de expô-las ao tráfego do usuário.",
        "when_to_refuse": "Sistemas de escrita com efeitos colaterais mutáveis em banco de dados compartilhado.",
        "input_fields": "primaryModelEndpoint: z.string().url(),\n  shadowModelEndpoint: z.string().url(),\n  payload: z.record(z.any())",
        "output_fields": "primaryResponse: z.record(z.any()),\n  shadowSucceeded: z.boolean(),\n  latencyDeltaMs: z.number(),\n  divergenceDetected: z.boolean()",
        "procedure_steps": "1. Dispara a chamada para o modelo primário em rota crítica síncrona.\n2. Dispara paralelamente de forma não bloqueante a chamada para o modelo sombra.\n3. Retorna a resposta primária imediatamente ao cliente.\n4. Grava logs comparativos de performance e saída entre ambos os modelos.",
        "guardrails": "Falhas no modelo sombra nunca devem impactar a latência ou o sucesso da requisição do modelo primário."
    },
    {
        "id": "mlops-canary-rollout-bayesian-stopping-rule",
        "description": "Rollout progressivo canário com teste estatístico Bayesiano e regra de parada antecipada perante degradação de métricas de conversão.",
        "overview": "Aumenta gradativamente a porcentagem de tráfego (1%, 5%, 25%, 50%, 100%) monitorando a probabilidade de que o modelo candidato seja inferior ao atual.",
        "when_to_use": "Substituição de modelos de recomendação, ranking e conversão com impacto direto em receita.",
        "when_to_refuse": "Trocas de infraestrutura puramente binárias que não admitem divisão fracionária de tráfego.",
        "input_fields": "baselineSuccesses: z.number().int().nonnegative(),\n  baselineTrials: z.number().int().positive(),\n  canarySuccesses: z.number().int().nonnegative(),\n  canaryTrials: z.number().int().positive()",
        "output_fields": "canaryTrafficPercent: z.number().min(0).max(100),\n  probCanaryBetter: z.number().min(0).max(1),\n  action: z.enum([\"EXPAND\", \"MAINTAIN\", \"ROLLBACK\", \"PROMOTE\"])",
        "procedure_steps": "1. Modela distribuições Beta posteriores para baseline e canário.\n2. Calcula a probabilidade P(Canary > Baseline) via simulação de Monte Carlo ou integração analítica.\n3. Se P(Canary < Baseline) > 0.95, dispara regra de parada antecipada com rollback imediato.\n4. Se P(Canary > Baseline) > 0.95 com volume estatístico suficiente, expande ou promove o modelo.",
        "guardrails": "Degradações estatisticamente comprovadas acionam rollback imediato sem esperar término do período planejado."
    },
    {
        "id": "mlops-model-lineage-artifact-provenance-dag",
        "description": "Grafo acíclico dirigido (DAG) de proveniência conectando dados brutos, código de treino, hiperparâmetros, pesos e endpoint de serving.",
        "overview": "Rastreia a linhagem completa de cada modelo gerando metadados imutáveis que garantem reprodutibilidade exata de ponta a ponta.",
        "when_to_use": "Governança corporativa, auditorias de conformidade EU AI Act e rastreabilidade forense.",
        "when_to_refuse": "Experimentos descartáveis de prototipagem em notebooks locais sem intenção de deploy.",
        "input_fields": "modelId: z.string(),\n  gitCommitSha: z.string().regex(/^[0-9a-f]{40}$/),\n  datasetSnapshotUri: z.string().url(),\n  weightsSha256: z.string().regex(/^[0-9a-f]{64}$/)",
        "output_fields": "lineageDagJson: z.record(z.any()),\n  isReproducible: z.boolean(),\n  provenanceId: z.string().uuid()",
        "procedure_steps": "1. Captura o hash do commit do código de treinamento e o ambiente de runtime (dependências congeladas).\n2. Vincula o hash SHA-256 do dataset imutável utilizado.\n3. Grava as métricas de treino, hiperparâmetros e digest dos pesos finais.\n4. Serializa o grafo de linhagem em formato aberto de proveniência.",
        "guardrails": "Modelos sem hash de dataset ou código vinculado não podem ser promovidos para produção."
    },
    {
        "id": "mlops-quantization-awq-activation-aware",
        "description": "Quantização inteira de 4 bits ponderada por ativações críticas (AWQ) preservando a perplexidade e raciocínio de LLMs.",
        "overview": "Identifica o 1% dos pesos com maiores ativações de canal e os protege da quantização ruidosa, quantizando o restante em INT4.",
        "when_to_use": "Compactação de modelos de linguagem para execução de alta vazão em GPUs com memória restrita.",
        "when_to_refuse": "Modelos pequenos onde o ganho de memória de INT4 não justifica o custo computacional de quantização.",
        "input_fields": "modelWeightsPath: z.string(),\n  targetBits: z.literal(4),\n  salientWeightRatio: z.number().min(0.001).max(0.05).default(0.01)",
        "output_fields": "quantizedEnginePath: z.string(),\n  memoryFootprintReductionRatio: z.number().min(0.5).max(0.85),\n  perplexityDelta: z.number().nonnegative()",
        "procedure_steps": "1. Passa conjunto de calibração para capturar matrizes de ativação por camada.\n2. Computa a magnitude de ativação por canal identificando pesos salientes.\n3. Aplica escalonamento de pesos para minimizar erro de quantização relativo.\n4. Grava pesos quantizados em formato de engine acelerado.",
        "guardrails": "Se o aumento de perplexidade após a quantização exceder o limite aceitável, o processo é abortado."
    },
    {
        "id": "mlops-kv-cache-paged-attention-tuning",
        "description": "Otimização de alocação de memória de KV-cache estilo PagedAttention para eliminar fragmentação externa e maximizar throughput.",
        "overview": "Mapeia blocos virtuais de KV-cache para páginas de memória física não contíguas na VRAM, permitindo compartilhamento de prefixos e batching dinâmico.",
        "when_to_use": "Engines de serving de LLMs (vLLM, TGI) com alta concorrência de requisições simultâneas.",
        "when_to_refuse": "Inferência de batch estático offline sem concorrência dinâmica.",
        "input_fields": "blockSize: z.number().int().min(8).max(64).default(16),\n  gpuMemoryUtilization: z.number().min(0.5).max(0.98).default(0.9),\n  maxNumSeqs: z.number().int().positive()",
        "output_fields": "totalBlocksAllocated: z.number().int().positive(),\n  fragmentationRatio: z.number().min(0).max(0.1),\n  throughputGainMultiplier: z.number().positive()",
        "procedure_steps": "1. Calcula a tabela de alocação de páginas de memória baseada no total de VRAM disponível.\n2. Configura o tamanho ideal de bloco para balancear latência de paginação e sobrecarga de alocação.\n3. Habilita o compartilhamento de páginas de cache para prompts com prefixos comuns.\n4. Ajusta o escalonador preemptivo de requisições.",
        "guardrails": "A utilização de VRAM não deve ultrapassar 95% para prevenir travamento de alocação CUDA."
    },
    {
        "id": "mlops-speculative-decoding-draft-tuning",
        "description": "Calibração e monitoramento de modelos rascunho (draft models) em decodificação especulativa para redução de TTFT e latência.",
        "overview": "Mede a taxa média de aceitação de tokens produzidos pelo modelo draft no modelo target e otimiza o número de tokens especulados por passo (gamma).",
        "when_to_use": "Aceleração de inferência de modelos de grande porte onde o custo por token e a latência de decodificação são gargalos.",
        "when_to_refuse": "Geração com modelos pequenos onde a latência de invocação do modelo draft supera os ganhos do paralelismo.",
        "input_fields": "draftModelId: z.string(),\n  targetModelId: z.string(),\n  observedAcceptanceRate: z.number().min(0).max(1)",
        "output_fields": "optimalGamma: z.number().int().min(1).max(8),\n  effectiveSpeedup: z.number().positive(),\n  recommendedAction: z.enum([\"KEEP\", \"REPLACE_DRAFT\", \"ADJUST_GAMMA\"])\n",
        "procedure_steps": "1. Coleta a taxa empírica de aceitação de tokens do modelo draft.\n2. Computa a curva de speedup teórico baseada na relação de latência target/draft.\n3. Ajusta o parâmetro gamma para maximizar o throughput efetivo.\n4. Se a taxa de aceitação cair abaixo de 50%, sugere alinhamento ou substituição do modelo draft.",
        "guardrails": "Se a taxa de aceitação for inferior a 40%, a decodificação especulativa deve ser desligada automaticamente."
    },
    {
        "id": "mlops-gpu-memory-fragmentation-monitor",
        "description": "Monitoramento em tempo real de alocações CUDA, fragmentação de VRAM e prevenção de falhas de Out-Of-Memory (OOM).",
        "overview": "Interroga o driver NVIDIA/ROCm capturando memória reservada, alocada e livre para detectar acúmulo de fragmentação de memória.",
        "when_to_use": "Serviços de inferência e clusters de treino de longa duração sujeitos a vazamentos de tensores.",
        "when_to_refuse": "Execuções em CPU padrão ou servidores sem acelerador de hardware dedicado.",
        "input_fields": "gpuDeviceId: z.number().int().nonnegative(),\n  allocatedBytes: z.number().int().nonnegative(),\n  reservedBytes: z.number().int().nonnegative(),\n  totalBytes: z.number().int().positive()",
        "output_fields": "fragmentationRatio: z.number().min(0).max(1),\n  oomRiskLevel: z.enum([\"LOW\", \"MODERATE\", \"HIGH\", \"CRITICAL\"]),\n  suggestEmptyCache: z.boolean()",
        "procedure_steps": "1. Calcula a proporção entre memória reservada e memória efetivamente alocada.\n2. Mede a maior faixa de bloco livre contíguo disponível.\n3. Se a fragmentação exceder o limiar seguro com risco de OOM iminente, sugere execução de limpeza de cache de alocador.\n4. Dispara alerta de esgotamento de VRAM.",
        "guardrails": "Ao atingir nível crítico de OOM, novas requisições devem sofrer descarte com backpressure ou roteamento para outro nó."
    },
    {
        "id": "mlops-model-sbom-ai-bill-of-materials",
        "description": "Geração automatizada de Software Bill of Materials para IA (AI-BOM) mapeando dependências, pesos, datasets e licenças.",
        "overview": "Gera manifesto padronizado compatível com CycloneDX/SPDX detalhando a procedência de cada componente de software e modelo de machine learning.",
        "when_to_use": "Homologação de conformidade regulatória, auditoria de segurança de supply-chain e inventário de modelos corporativos.",
        "when_to_refuse": "Scripts temporários de análise de dados sem artefatos publicados.",
        "input_fields": "modelName: z.string(),\n  modelVersion: z.string(),\n  baseWeightsUri: z.string().url(),\n  licenseSpdx: z.string()",
        "output_fields": "sbomJson: z.record(z.any()),\n  sbomSha256: z.string().regex(/^[0-9a-f]{64}$/),\n  complianceApproved: z.boolean()",
        "procedure_steps": "1. Escaneia os componentes da pilha de modelo (tokenizers, pesos, checkpoints LoRA, bibliotecas de runtime).\n2. Valida licenças SPDX de cada dependência.\n3. Compila o documento SBOM em JSON estruturado imutável.\n4. Assina o digest SHA-256 do manifesto para preservação auditável.",
        "guardrails": "Proibido promover modelos para release de produção sem manifesto AI-BOM homologado."
    },
    {
        "id": "mlops-continuous-training-trigger-pipeline",
        "description": "Disparador de pipelines de re-treinamento contínuo ou fine-tuning adaptativo baseado em métricas de deriva e volume de novos dados.",
        "overview": "Avalia o acúmulo de novas amostras rotuladas e alertas de degradação de acurácia para disparar pipelines de treino de forma autônoma.",
        "when_to_use": "Modelos operando em domínios dinâmicos com fluxo contínuo de feedback e novos dados.",
        "when_to_refuse": "Modelos fundacionais gigantes cujo custo de re-treino é proibitivo para acionamento automático.",
        "input_fields": "accumulatedSamplesCount: z.number().int().nonnegative(),\n  driftSeverityScore: z.number().min(0).max(1),\n  minSamplesForRetrain: z.number().int().positive()",
        "output_fields": "triggerRetraining: z.boolean(),\n  triggerReason: z.string().nullable(),\n  pipelineJobId: z.string().uuid().nullable()",
        "procedure_steps": "1. Verifica se o volume de novas amostras homologadas atingiu a cota mínima.\n2. Avalia se a severidade de drift acumulado justifica a computação de treino.\n3. Se os critérios forem satisfeitos, provisiona job em fila de execução de treino.\n4. Registra evento de trigger nos logs de MLOps.",
        "guardrails": "Disparos automáticos devem possuir travas de rate-limiting diário para prevenir explosão de custos em nuvem."
    },
    {
        "id": "mlops-triton-ensemble-pipeline-orchestrator",
        "description": "Orquestração de pipelines em ensemble no Triton Inference Server com pré-processamento, modelo central e pós-processamento com passagem de tensores in-memory.",
        "overview": "Conecta múltiplos nós de processamento sem cópias desnecessárias de dados entre host e device utilizando CUDA Shared Memory.",
        "when_to_use": "Pipelines complexos de visão computacional, áudio e NLP que exigem processamento multi-modelo com latência ultra-baixa.",
        "when_to_refuse": "Modelos isolados que aceitam payloads brutos sem transformação intermediária.",
        "input_fields": "pipelineName: z.string(),\n  stepModels: z.array(z.string()).min(2),\n  useCudaSharedMemory: z.boolean().default(true)",
        "output_fields": "configPbtxt: z.string(),\n  pipelineValidated: z.boolean(),\n  estimatedLatencyMs: z.number().positive()",
        "procedure_steps": "1. Mapeia as conexões de tensores entre a saída de cada etapa e a entrada da subsequente.\n2. Aloca buffers em memória compartilhada CUDA eliminando tráfego IPC e serialização JSON.\n3. Gera o arquivo de configuração config.pbtxt do ensemble do Triton.\n4. Testa o ciclo completo de ponta a ponta.",
        "guardrails": "Modelos subsequentes devem ter tipos e formatos de dimensões de tensores perfeitamente compatíveis no contrato de interface."
    },
    {
        "id": "mlops-tensorrt-llm-engine-builder",
        "description": "Compilação e otimização de pesos de LLMs em motores TensorRT-LLM acelerados com fusão de camadas e quantização FP8/INT8.",
        "overview": "Transforma checkpoints HuggingFace em binários otimizados de GPU com kernels customizados de atenção e GEMM.",
        "when_to_use": "Maximização de throughput e minimização de latência em clusters de GPUs NVIDIA Hopper/Ada/Blackwell.",
        "when_to_refuse": "Ambientes de desenvolvimento experimental com frequentes alterações de arquitetura de modelo.",
        "input_fields": "modelFormat: z.enum([\"huggingface\", \"safetensors\"]),\n  precision: z.enum([\"fp16\", \"bf16\", \"fp8\", \"int8\", \"int4\"]),\n  tensorParallelSize: z.number().int().positive().default(1)",
        "output_fields": "engineArtifactPath: z.string(),\n  buildSuccessful: z.boolean(),\n  compilationLog: z.string()",
        "procedure_steps": "1. Converte os pesos do modelo para o formato intermediário de tensores estruturados.\n2. Aplica calibração de escala e otimização de kernels GEMM específicos da GPU alvo.\n3. Executa a compilação do motor TensorRT gerando o arquivo serializado.\n4. Valida a integridade do motor com uma passagem de inferência de teste.",
        "guardrails": "A compilação deve ser refeita caso o modelo seja executado em família de GPU diferente daquela utilizada no build."
    },
    {
        "id": "mlops-distributed-training-gradient-checkpointing",
        "description": "Redução drástica de consumo de VRAM em treinamento distribuído através de recomputação estratégica de ativações no backward pass.",
        "overview": "Descarta a maioria das ativações intermediárias na passagem forward e as recomputa sob demanda na passagem backward para permitir lotes maiores.",
        "when_to_use": "Fine-tuning e treinamento de modelos de linguagem que excedem a capacidade de VRAM em batch sizes desejados.",
        "when_to_refuse": "Modelos pequenos que cabem confortavelmente na memória sem risco de OOM.",
        "input_fields": "modelTotalLayers: z.number().int().positive(),\n  checkpointInterval: z.number().int().positive().default(2),\n  currentBatchSize: z.number().int().positive()",
        "output_fields": "vramSavedPercent: z.number().min(20).max(70),\n  computationalOverheadPercent: z.number().min(10).max(35),\n  enabledLayersCount: z.number().int().positive()",
        "procedure_steps": "1. Seleciona os módulos de atenção e feed-forward onde as ativações têm maior pegada de memória.\n2. Envolve os blocos de camadas com decorators de checkpointing.\n3. Configura a rotina de descarte e recomputação automática no runtime PyTorch.\n4. Ajusta o batch size para explorar a memória liberada.",
        "guardrails": "O overhead computacional adicional não deve exceder 35% do tempo total de execução por época."
    },
    {
        "id": "mlops-model-registry-immutable-sha-signing",
        "description": "Assinatura criptográfica e trava imutável de pesos de modelos em Model Registry impedindo adulteração de checkpoints.",
        "overview": "Calcula o hash SHA-256 de todos os shards de tensores e assina com chave de infraestrutura antes de transitar o modelo para status 'Production'.",
        "when_to_use": "Lançamento oficial de versões de modelos em registries corporativos.",
        "when_to_refuse": "Checkpoints intermediários efêmeros salvos a cada época de treino.",
        "input_fields": "modelRegistryUri: z.string().url(),\n  weightsFiles: z.array(z.string()).min(1),\n  signerIdentity: z.string()",
        "output_fields": "manifestSignature: z.string(),\n  isIntegrityVerified: z.boolean(),\n  signedAt: z.string().datetime()",
        "procedure_steps": "1. Computa o digest SHA-256 independente de cada arquivo de pesos (.safetensors, .bin).\n2. Gera o digest combinado em árvore de Merkle.\n3. Assina o digest com a chave privada de infraestrutura de MLOps.\n4. Grava os metadados no Model Registry com trava de escrita permanente.",
        "guardrails": "Modelos com discrepância de hash de pesos têm seu deployment imediatamente bloqueado."
    },
    {
        "id": "mlops-data-quality-great-expectations-suite",
        "description": "Validação de esquemas, distribuições estatísticas e integridade de dados em pipelines de treino usando suites de expectativas.",
        "overview": "Executa conjunto de asserções declarativas sobre os dados de entrada (não nulos, limites numéricos, regex, completude) antes do treino.",
        "when_to_use": "Etapa de ingestão de dados e pré-processamento de datasets de treinamento e avaliação.",
        "when_to_refuse": "Inspeção manual exploratória ad-hoc de dados.",
        "input_fields": "datasetPath: z.string(),\n  suiteName: z.string(),\n  failFast: z.boolean().default(true)",
        "output_fields": "allExpectationsMet: z.boolean(),\n  failedExpectations: z.array(z.object({\n    expectationType: z.string(),\n    column: z.string(),\n    observedValue: z.any()\n  })),\n  evaluatedExpectationsCount: z.number().int().positive()",
        "procedure_steps": "1. Carrega o suite de validação de qualidade de dados configurado.\n2. Executa cada expectativa contra a partição de dados.\n3. Compila relatório de conformidade e falhas.\n4. Se failFast=true e houver falha, aborta o pipeline de treino imediatamente.",
        "guardrails": "Datasets de treino reprovados em qualidade de dados são impedidos de iniciar o treinamento."
    },
    {
        "id": "mlops-outlier-detection-isolation-forest",
        "description": "Detecção não supervisionada de registros anômalos em dados de inferência usando algoritmo de Floresta de Isolamento (Isolation Forest).",
        "overview": "Isola anomalias construindo árvores de decisão aleatórias onde pontos discrepantes possuem caminhos de isolamento significativamente mais curtos.",
        "when_to_use": "Filtragem de requisições maliciosas, ataques de evasão e dados corrompidos de sensores.",
        "when_to_refuse": "Dados onde a distribuição das classes anômalas é perfeitamente balanceada e conhecida a priori.",
        "input_fields": "featureVector: z.array(z.number()),\n  contaminationRate: z.number().min(0.001).max(0.2).default(0.01)",
        "output_fields": "isAnomaly: z.boolean(),\n  anomalyScore: z.number().min(-1).max(1),\n  averagePathLength: z.number().nonnegative()",
        "procedure_steps": "1. Passa o vetor de features pelas árvores da floresta de isolamento.\n2. Calcula a média do comprimento de caminho de isolamento de cada registro.\n3. Computa o score de anomalia normalizado.\n4. Classifica registros com score negativo como anomalias.",
        "guardrails": "Registros anômalos são isolados em fila de quarentena para inspeção técnica."
    },
    {
        "id": "mlops-explainability-integrated-gradients-audit",
        "description": "Atribuição de relevância de features em modelos de rede neural via método axiomático de Gradientes Integrados.",
        "overview": "Calcula a integral dos gradientes da saída do modelo ao longo do caminho linear entre um ponto de baseline neutro e a entrada real.",
        "when_to_use": "Auditoria de explicabilidade de modelos de deep learning para conformidade regulatória e detecção de viés.",
        "when_to_refuse": "Modelos baseados em árvores de decisão simples onde SHAP TreeExplainer é analiticamente exato e mais veloz.",
        "input_fields": "inputTensor: z.array(z.number()),\n  baselineTensor: z.array(z.number()),\n  targetClassIndex: z.number().int().nonnegative(),\n  interpolationSteps: z.number().int().min(20).default(50)",
        "output_fields": "featureAttributions: z.array(z.number()),\n  convergenceDelta: z.number().nonnegative(),\n  isAttributionReliable: z.boolean()",
        "procedure_steps": "1. Gera N pontos interpolados linearmente entre o baseline e a entrada.\n2. Computa os gradientes da classe alvo com relação à entrada em cada ponto.\n3. Aplica aproximação numérica da integral (regra de Riemann ou trapézio).\n4. Multiplica pelo desvio (input - baseline) para obter as atribuições finais.",
        "guardrails": "Se o erro de convergência da integral (delta) for superior a 5%, a atribuição deve ser recalculada com mais passos."
    },
    {
        "id": "mlops-offline-online-feature-store-parity-check",
        "description": "Verificação contínua de paridade estatística de features entre banco offline analítico e cache online de inferência de baixa latência.",
        "overview": "Compara os valores das mesmas chaves de entidades nos dois repositórios para detectar discrepâncias causadas por atrasos de sincronização.",
        "when_to_use": "Auditoria diária de integridade de feature stores de produção (Feast, Hopsworks).",
        "when_to_refuse": "Sistemas que utilizam apenas armazenamento unificado em memória.",
        "input_fields": "sampleEntityIds: z.array(z.string()).min(10),\n  toleranceThresholdPercent: z.number().min(0).max(5).default(0.1)",
        "output_fields": "discrepantKeysCount: z.number().int().nonnegative(),\n  parityPercentage: z.number().min(0).max(100),\n  isParityMaintained: z.boolean()",
        "procedure_steps": "1. Amostra N entidades representativas no banco offline.\n2. Consulta os valores correspondentes no cache online de baixa latência.\n3. Calcula a diferença relativa de valor entre cada par de features.\n4. Se a discrepância exceder a tolerância permitida, emite alerta de dessincronia.",
        "guardrails": "Se a paridade cair abaixo de 99.5%, o pipeline de sincronização é colocado em estado de alerta com re-sincronização forçada."
    },
    {
        "id": "mlops-adversarial-robustness-fgsm-probe",
        "description": "Sondagem de robustez adversarial em modelos de classificação via Fast Gradient Sign Method (FGSM).",
        "overview": "Adiciona ruído mínimo na direção do gradiente da função de perda para testar a resistência do modelo a perturbações maliciosas.",
        "when_to_use": "Testes de penetração em modelos de segurança, biometria e direção autônoma.",
        "when_to_refuse": "Modelos textuais que operam em espaço discreto de tokens onde gradiente direto contínuo não se aplica.",
        "input_fields": "inputData: z.array(z.number()),\n  trueLabel: z.number().int().nonnegative(),\n  epsilonPerturbation: z.number().positive().default(0.01)",
        "output_fields": "isVulnerable: z.boolean(),\n  adversarialPrediction: z.number().int().nonnegative(),\n  confidenceDrop: z.number().min(0).max(1)",
        "procedure_steps": "1. Calcula o gradiente da perda com relação aos tensores de entrada.\n2. Extrai o sinal do gradiente: sign(grad).\n3. Aplica a perturbação multiplicada por epsilon: x_adv = x + epsilon * sign(grad).\n4. Avalia se a predição do modelo se inverte com perturbação imperceptível.",
        "guardrails": "Modelos cuja acurácia colapsar sob perturbações com epsilon mínimo devem passar por treinamento adversarial."
    },
    {
        "id": "mlops-model-pruning-magnitude-structured",
        "description": "Poda estruturada de canais e cabeças de atenção por magnitude preservando performance e acelerando inferência de hardware.",
        "overview": "Remove canais inteiros de convolução ou cabeças de atenção completas cuja norma L1/L2 é negligenciável para reduzir FLOPs reais.",
        "when_to_use": "Otimização de modelos para edge devices, dispositivos móveis e aceleração de latência.",
        "when_to_refuse": "Poda não estruturada esparsa em hardware que não possui aceleração nativa de matrizes esparsas.",
        "input_fields": "targetPruningRatio: z.number().min(0.05).max(0.5),\n  normType: z.enum([\"L1\", \"L2\"]).default(\"L1\"),\n  fineTuningEpochsAfterPrune: z.number().int().min(1).default(3)",
        "output_fields": "actualPrunedRatio: z.number().min(0).max(1),\n  flopsReductionPercent: z.number().positive(),\n  accuracyRetainedPercent: z.number().min(0).max(100)",
        "procedure_steps": "1. Avalia a magnitude média dos pesos de cada canal ou cabeça de atenção.\n2. Ordena os canais por relevância e zera as conexões do percentual de menor impacto.\n3. Compacta as matrizes eliminando os canais podados da arquitetura física.\n4. Executa fine-tuning rápido de calibração para recuperar estabilidade.",
        "guardrails": "Se a perda de acurácia pós-poda e fine-tuning exceder 2%, a taxa de poda deve ser reduzida."
    },
    {
        "id": "mlops-batch-inference-chunk-backpressure-controller",
        "description": "Controle dinâmico de backpressure e particionamento em lotes para pipelines de inferência massiva em lote.",
        "overview": "Modula dinamicamente a taxa de envio de registros para o cluster de GPUs monitorando a latência de fila e temperatura dos aceleradores.",
        "when_to_use": "Pipelines ETL de enriquecimento em larga escala com milhões de registros diários.",
        "when_to_refuse": "APIs síncronas de atendimento pontual em tempo real.",
        "input_fields": "totalRecordsCount: z.number().int().positive(),\n  currentQueueDepth: z.number().int().nonnegative(),\n  maxAllowedLatencyMs: z.number().int().positive()",
        "output_fields": "recommendedChunkSize: z.number().int().positive(),\n  throttleSleepMs: z.number().int().nonnegative(),\n  isThrottled: z.boolean()",
        "procedure_steps": "1. Mede a taxa de esvaziamento da fila de inferência.\n2. Se a latência média ultrapassar o teto tolerável, reduz o tamanho do lote e aplica atraso adaptativo.\n3. Se o cluster apresentar folga de VRAM e vazão estável, expande gradualmente o chunk.\n4. Mantém a taxa de processamento no ponto ideal de saturação térmica.",
        "guardrails": "O controlador nunca deve enfileirar mais registros do que o limite seguro de memória RAM do nó orquestrador."
    },
    {
        "id": "mlops-lora-adapter-hot-swapping-router",
        "description": "Roteamento e troca a quente de adaptadores LoRA sobre um modelo base compartilhado em memória de GPU.",
        "overview": "Permite que um único modelo base carregado na VRAM atenda múltiplos domínios ou clientes diferentes aplicando pesos de adaptadores sob demanda.",
        "when_to_use": "Arquiteturas multi-tenant onde cada cliente possui especialização própria sem custo de manter instâncias dedicadas.",
        "when_to_refuse": "Modelos que exigiram fine-tuning completo de todos os pesos e não utilizam arquitetura LoRA/PEFT.",
        "input_fields": "tenantId: z.string(),\n  adapterUri: z.string().url(),\n  baseModelId: z.string()",
        "output_fields": "adapterLoadedInMemory: z.boolean(),\n  swapLatencyMs: z.number().nonnegative(),\n  activeAdaptersCount: z.number().int().positive()",
        "procedure_steps": "1. Verifica se o adaptador solicitado já reside no cache de VRAM da GPU.\n2. Se presente, direciona a inferência para o tensor do adaptador correspondente.\n3. Se ausente, descarrega o adaptador menos recentemente utilizado (LRU) e faz streaming dos pesos via PCIe.\n4. Executa a inferência com fusão dinâmica de matrizes de rank baixo.",
        "guardrails": "Trocas de adaptador devem utilizar travas atômicas para evitar condições de corrida entre requisições concorrentes."
    },
    {
        "id": "mlops-embedding-space-drift-mmd",
        "description": "Medição de desvio de distribuição em espaços vetoriais densos de embeddings via Maximum Mean Discrepancy (MMD).",
        "overview": "Detecta alterações semânticas globais no corpus de consultas ou documentos projetando os vetores no espaço de Hilbert de kernel reprodutor (RKHS).",
        "when_to_use": "Monitoramento de drift semântico em sistemas de busca vetorial, RAG e clusters de representação.",
        "when_to_refuse": "Dados univariados ou tabulares esparsos sem projeção densa contínua.",
        "input_fields": "referenceEmbeddings: z.array(z.array(z.number())).min(20),\n  productionEmbeddings: z.array(z.array(z.number())).min(20),\n  rbfKernelGamma: z.number().positive().default(1.0)",
        "output_fields": "mmdScore: z.number().nonnegative(),\n  driftDetected: z.boolean(),\n  confidenceLevel: z.string()",
        "procedure_steps": "1. Aplica o kernel Gaussiano RBF sobre pares de vetores dentro da partição de referência.\n2. Aplica o kernel sobre pares da partição de produção e sobre pares cruzados.\n3. Computa a diferença entre as médias das distâncias no espaço de Hilbert.\n4. Se o score MMD for estatisticamente superior à permutação nula, declara drift vetorial.",
        "guardrails": "Embeddings de teste devem possuir a mesma dimensionalidade e normalização unitária dos vetores de referência."
    },
    {
        "id": "mlops-automated-hyperparameter-bayesian-optuna",
        "description": "Otimização autônoma de hiperparâmetros com estimador TPE e poda antecipada de tentativas estagnadas.",
        "overview": "Explora o espaço de hiperparâmetros (taxa de aprendizado, peso de decaimento, dropout) maximizando a métrica alvo com parada rápida de runs ruins.",
        "when_to_use": "Treinamento automatizado de modelos com espaço de busca complexo e custo computacional significativo.",
        "when_to_refuse": "Buscas com apenas 2 hiperparâmetros discretos onde grid search exaustivo é trivial.",
        "input_fields": "metricName: z.string(),\n  direction: z.enum([\"maximize\", \"minimize\"]),\n  totalTrials: z.number().int().min(5).max(100).default(20)",
        "output_fields": "bestParams: z.record(z.any()),\n  bestScore: z.number(),\n  prunedTrialsCount: z.number().int().nonnegative()",
        "procedure_steps": "1. Inicializa o estimador bayesiano de Parzen com amostragem inicial aleatória.\n2. Sugere o próximo conjunto de parâmetros baseado nas tentativas de melhor resultado.\n3. Inicia o treino e avalia a métrica de validação a cada época.\n4. Aciona podador assíncrono perante tentativas cujo resultado intermediário fique abaixo da mediana histórica.",
        "guardrails": "O otimizador deve respeitar o limite máximo estrito de tentativas e horas de GPU pré-alocadas."
    },
    {
        "id": "mlops-model-latency-p99-circuit-breaker",
        "description": "Circuit breaker de latência P99 com interceptação de requisições lentas e acionamento de réplicas redundantes.",
        "overview": "Calcula a latência no percentil 99 em janela móvel de 60 segundos e abre o circuito se o tempo de resposta degradar de forma anômala.",
        "when_to_use": "SLA de missão crítica onde atrasos de cauda comprometem o ecossistema de microserviços clientes.",
        "when_to_refuse": "Processamentos de batch em lote sem exigência de tempo real.",
        "input_fields": "observedLatenciesMs: z.array(z.number().positive()).min(20),\n  slaThresholdP99Ms: z.number().int().positive().default(500)",
        "output_fields": "currentP99Ms: z.number().positive(),\n  circuitState: z.enum([\"CLOSED\", \"OPEN\", \"HALF_OPEN\"]),\n  shouldThrottleTraffic: z.boolean()",
        "procedure_steps": "1. Ordena a lista de latências observadas na janela móvel.\n2. Computa o percentil 99 exato da amostra.\n3. Se o P99 exceder o SLA de latência, abre o circuito e redireciona tráfego excedente para nós de reserva.\n4. Retorna a estado normal quando a média P99 estabilizar.",
        "guardrails": "Ao abrir o circuito, o gateway deve retornar resposta de fallback ou erro 503 com cabeçalho Retry-After claro."
    },
    {
        "id": "mlops-model-fairness-disparate-impact-analyzer",
        "description": "Auditoria de equidade algorítmica e cálculo da razão de impacto disparatado (Disparate Impact Ratio) para grupos protegidos.",
        "overview": "Verifica se a taxa de seleção favorável de um grupo protegido é proporcional à taxa de seleção do grupo de controle conforme a regra dos 4/5 (80%).",
        "when_to_use": "Modelos de pontuação de crédito, admissão, recrutamento e precificação de seguros.",
        "when_to_refuse": "Tarefas técnicas de visão computacional de objetos inanimados ou compressão de dados.",
        "input_fields": "protectedGroupFavorableCount: z.number().int().nonnegative(),\n  protectedGroupTotal: z.number().int().positive(),\n  controlGroupFavorableCount: z.number().int().nonnegative(),\n  controlGroupTotal: z.number().int().positive()",
        "output_fields": "disparateImpactRatio: z.number().nonnegative(),\n  violatesEightyPercentRule: z.boolean(),\n  fairnessVerdict: z.enum([\"FAIR\", \"POTENTIAL_BIAS\", \"SEVERE_DISPARITY\"])\n",
        "procedure_steps": "1. Calcula a taxa de aprovação do grupo protegido: R_p = F_p / T_p.\n2. Calcula a taxa de aprovação do grupo de controle: R_c = F_c / T_c.\n3. Computa a razão de impacto disparatado: DI = R_p / R_c.\n4. Se DI < 0.80, declara violação da regra de equidade dos 80% e emite relatório de desconformidade.",
        "guardrails": "Modelos que violam a regra dos 80% são reprovados para implantação em produção até re-balanceamento."
    },
    {
        "id": "mlops-data-leakage-target-correlation-scanner",
        "description": "Scanner de vazamento de dados pré-treino que detecta correlações anômalas e mutual information espúria entre features e variável alvo.",
        "overview": "Identifica colunas que contêm informação futura ou proxies perfeitos da variável alvo que mascaram a generalização real do modelo.",
        "when_to_use": "Fase de preparação de dados antes de treinar qualquer modelo preditivo supervisionado.",
        "when_to_refuse": "Modelos não supervisionados de agrupamento ou redução de dimensionalidade sem rótulos.",
        "input_fields": "featureTargetCorrelations: z.record(z.number().min(-1).max(1)),\n  maxSuspiciousCorrelation: z.number().min(0.9).max(1.0).default(0.98)",
        "output_fields": "leakedFeatures: z.array(z.string()),\n  hasDataLeakage: z.boolean(),\n  recommendedActions: z.array(z.string())",
        "procedure_steps": "1. Calcula a correlação de Pearson, Spearman ou Information Value entre cada feature e o target.\n2. Sinaliza variáveis cujo poder preditivo seja anormalmente perfeito (|r| > maxSuspiciousCorrelation).\n3. Inspeciona a semântica da coluna para atestar se é preenchida após o evento acontecer.\n4. Remove automaticamente a feature contaminada da matriz de treino.",
        "guardrails": "Variáveis com correlação suspeita acima do threshold de vazamento devem ser expurgadas da base de modelagem."
    },
    {
        "id": "mlops-distributed-checkpoint-sharding-zero3",
        "description": "Particionamento total de estados de otimizador, gradientes e parâmetros com DeepSpeed ZeRO-3 para treinamento em larga escala.",
        "overview": "Distribui uniformemente os tensores em todos os nós do cluster, realizando all-gather apenas na camada em execução para viabilizar modelos gigantes.",
        "when_to_use": "Treinamento distribuído multi-nó de modelos com mais de 10 bilhões de parâmetros.",
        "when_to_refuse": "Treinamento em uma única GPU onde o particionamento ZeRO adiciona overhead de comunicação inútil.",
        "input_fields": "totalParametersBillions: z.number().positive(),\n  gpuClusterNodes: z.number().int().positive(),\n  gpusPerNode: z.number().int().positive()",
        "output_fields": "vramPerGpuGb: z.number().positive(),\n  networkBandwidthRequiredGbps: z.number().positive(),\n  zeroStageConfig: z.record(z.any())",
        "procedure_steps": "1. Calcula a pegada de memória do modelo particionado em todos os aceleradores.\n2. Configura a política de all-gather e reduce-scatter em ring-allreduce.\n3. Habilita o offloading de estados de otimizador para a memória host (RAM) se necessário.\n4. Valida a sincronização de gradientes no cluster.",
        "guardrails": "A rede entre nós deve possuir suporte a RDMA/InfiniBand para sustentar a vazão de all-gather sem estagnação."
    },
    {
        "id": "mlops-training-loss-divergence-auto-kill",
        "description": "Monitor de convergência com interrupção automática de jobs de treino perante divergência de loss ou aparecimento de gradientes NaN/Inf.",
        "overview": "Inspeciona as métricas de loss a cada N passos e mata o processo antes de desperdiçar horas de computação perante instabilidade numérica.",
        "when_to_use": "Treinamento contínuo em nuvem de modelos caros com checkpoints frequentes.",
        "when_to_refuse": "Execuções de depuração local com passo a passo manual.",
        "input_fields": "currentLoss: z.number(),\n  previousLoss: z.number(),\n  gradientNorm: z.number(),\n  stepIndex: z.number().int().nonnegative()",
        "output_fields": "shouldAbortTraining: z.boolean(),\n  failureReason: z.string().nullable(),\n  lastGoodCheckpointStep: z.number().int().nullable()",
        "procedure_steps": "1. Checa se o valor de loss é NaN ou infinito.\n2. Mede se a norma do gradiente explodiu além do limiar seguro de corte.\n3. Se o loss subir abruptamente por múltiplos passos consecutivos indicando divergência catastrófica, envia sinal SIGTERM ao job.\n4. Restaura o job a partir do último checkpoint estável com taxa de aprendizado reduzida.",
        "guardrails": "Jobs que emitem gradientes NaN devem ser interrompidos no exato passo da falha para conter desperdício de recursos."
    },
    {
        "id": "mlops-inference-payload-pii-tokenization-scrubber",
        "description": "Detecção, anonimização e tokenização de dados pessoais sensíveis (PII) em payloads de inferência e logs de auditoria de IA.",
        "overview": "Identifica CPFs, números de cartão de crédito, e-mails e registros médicos nos prompts e os substitui por tokens anônimos irreversíveis nos logs.",
        "when_to_use": "Sistemas de IA corporativos em conformidade estrita com LGPD e GDPR.",
        "when_to_refuse": "Processamento de dados totalmente sintéticos desprovidos de vínculo com pessoas reais.",
        "input_fields": "rawPayloadText: z.string(),\n  anonymizationPolicy: z.enum([\"MASK\", \"HASH_TOKEN\", \"REDACT\"]).default(\"HASH_TOKEN\")",
        "output_fields": "scrubbedText: z.string(),\n  detectedEntitiesCount: z.number().int().nonnegative(),\n  detectedTypes: z.array(z.string()),\n  isSafeForLogging: z.boolean()",
        "procedure_steps": "1. Executa regex determinísticos e modelo de NER treinado em entidades sensíveis.\n2. Localiza as coordenadas de cada menção a dados identificáveis.\n3. Substitui os valores sensíveis pelo token anônimo formatado conforme a política.\n4. Libera o texto sanitizado para armazenamento seguro de telemetria.",
        "guardrails": "Proibido gravar payloads com dados sensíveis sem higienização nos logs de produção."
    },
    {
        "id": "mlops-model-cold-start-pre-warming-manager",
        "description": "Pré-aquecimento preditivo de pods de inferência em GPU antecipando picos de tráfego baseados em histórico sazonal.",
        "overview": "Provisiona e pré-aquece modelos na VRAM antes do início de horários de pico, eliminando a latência de partida a frio de minutos.",
        "when_to_use": "Infraestruturas serverless ou escaláveis de GPU onde modelos grandes levam 30-120 segundos para carregar pesos.",
        "when_to_refuse": "Serviços com alocação estática 24/7 sem autoscaling.",
        "input_fields": "clusterCurrentReplicas: z.number().int().positive(),\n  projectedTrafficMultiplier: z.number().positive(),\n  timeToPeakMinutes: z.number().positive()",
        "output_fields": "targetReplicasCount: z.number().int().positive(),\n  preWarmingActionTriggered: z.boolean(),\n  readyAtMinute: z.number().positive()",
        "procedure_steps": "1. Cruza a telemetria em tempo real com o padrão histórico sazonal daquele dia e horário.\n2. Se a projeção de tráfego indicar salto iminente, calcula o número de réplicas necessárias.\n3. Dispara o provisionamento dos pods 10 minutos antes do pico projetado.\n4. Dispara requisições de dummy forward pass para carregar pesos e compilar kernels CUDA.",
        "guardrails": "Pods pré-aquecidos devem validar readiness probe antes de receber tráfego real de produção."
    },
    {
        "id": "mlops-onnx-runtime-kernel-optimization",
        "description": "Otimização de kernels de inferência e quantização estática INT8 com runtime aberto ONNX para portabilidade de hardware.",
        "overview": "Converte grafos de modelos para o padrão ONNX, aplicando fusão de nós, eliminação de constantes e quantização estática.",
        "when_to_use": "Deploy de modelos em ambientes de CPU Intel/AMD com aceleração AVX-512 ou em ambientes cross-cloud agnósticos.",
        "when_to_refuse": "Modelos que utilizam operadores customizados de PyTorch sem implementação no padrão ONNX.",
        "input_fields": "onnxModelPath: z.string(),\n  optimizationLevel: z.enum([\"basic\", \"extended\", \"all\"]).default(\"all\"),\n  enableInt8Quantization: z.boolean().default(true)",
        "output_fields": "optimizedModelPath: z.string(),\n  speedupFactor: z.number().positive(),\n  optimizationSuccessful: z.boolean()",
        "procedure_steps": "1. Valida o grafo ONNX contra o spec oficial.\n2. Executa o otimizador de grafos fundindo camadas lineares e ativações consecutivas.\n3. Executa calibração com dados representativos se INT8 estiver habilitado.\n4. Salva o artefato otimizado pronto para execução rápida.",
        "guardrails": "Modelos convertidos devem passar em teste de paridade numérica contra o modelo original garantindo erro relativo < 0.1%."
    },
    {
        "id": "mlops-cross-validation-purged-time-series",
        "description": "Validação cruzada com expurgo de sobreposição temporal (Purged & Embargoed K-Fold) para dados financeiros e séries temporais.",
        "overview": "Elimina dados adjacentes às fronteiras de treino e teste para impedir que a persistência de autocorrelação gere métricas de performance ilusórias.",
        "when_to_use": "Modelagem quantitativa financeira, previsão de demanda e sinais de mercado com alta dependência temporal.",
        "when_to_refuse": "Dados independentes e identicamente distribuídos (i.i.d.) de classificação de imagem ou texto comum.",
        "input_fields": "totalTimeSteps: z.number().int().positive(),\n  nSplits: z.number().int().min(2).default(5),\n  embargoPeriodSteps: z.number().int().nonnegative().default(10)",
        "output_fields": "splitsIndices: z.array(z.object({\n    splitIndex: z.number().int(),\n    trainIndicesCount: z.number().int(),\n    testIndicesCount: z.number().int(),\n    purgedIndicesCount: z.number().int()\n  })),\n  leakageImmune: z.boolean()",
        "procedure_steps": "1. Segmenta o eixo temporal em K dobras ordenadas.\n2. Para cada dobra de teste, identifica os dados de treino cujos horizontes de previsão se sobrepõem.\n3. Remove (purga) os registros sobrepostos da base de treino.\n4. Aplica período adicional de embargo temporal após o fim do conjunto de teste.",
        "guardrails": "Proibido utilizar validação cruzada aleatória tradicional (K-Fold padrão) em dados de séries temporais."
    },
    {
        "id": "mlops-semantic-cache-similarity-dedup",
        "description": "Cache semântico de respostas de LLMs com deduplicação por similaridade cosseno de embeddings e expiração dinâmica.",
        "overview": "Compara o embedding da nova consulta com consultas previamente respondidas no cache, retornando o resultado cached se a similaridade superar o corte.",
        "when_to_use": "Redução drástica de custo e latência em perguntas frequentes de helpdesks e assistentes corporativos.",
        "when_to_refuse": "Consultas dependentes de tempo real absoluto ou respostas personalizadas para cada usuário.",
        "input_fields": "queryText: z.string(),\n  similarityThreshold: z.number().min(0.8).max(0.99).default(0.92),\n  maxCacheTtlSeconds: z.number().int().positive().default(86400)",
        "output_fields": "cacheHit: z.boolean(),\n  cachedResponse: z.string().nullable(),\n  similarityScore: z.number().min(0).max(1),\n  savedTokensEstimate: z.number().int().nonnegative()",
        "procedure_steps": "1. Gera o embedding vetorial da consulta recebida.\n2. Executa busca aproximada no banco vetorial de cache.\n3. Se a similaridade do vizinho mais próximo exceder similarityThreshold e o TTL for válido, atesta cacheHit=true.\n4. Retorna a resposta em cache economizando invocação do modelo.",
        "guardrails": "Consultas que contêm variáveis dinâmicas ou datas explícitas devem desviar do cache semântico."
    },
    {
        "id": "mlops-model-card-automated-generator",
        "description": "Geração automatizada de Model Cards técnicos e éticos a partir de metadados extraídos de runs de treinamento e validação.",
        "overview": "Compila detalhes de arquitetura, métricas de avaliação, limitações declaradas, viéses conhecidos e casos de recusa em Markdown padronizado.",
        "when_to_use": "Documentação e governança de novos modelos promovidos no registry da organização.",
        "when_to_refuse": "Testes rápidos e protótipos descartáveis.",
        "input_fields": "modelMetadata: z.object({\n    modelId: z.string(),\n    architecture: z.string(),\n    license: z.string(),\n    intendedUse: z.string(),\n    limitations: z.array(z.string()),\n    metrics: z.record(z.number())\n  })",
        "output_fields": "modelCardMarkdown: z.string(),\n  isStandardCompliant: z.boolean(),\n  generatedAt: z.string().datetime()",
        "procedure_steps": "1. Extrai métricas e hiperparâmetros diretamente do registrador de experimentos.\n2. Preenche as seções obrigatórias de limitações, uso pretendido e usos inadequados.\n3. Formata o Model Card em conformidade com o padrão de Mitchell et al.\n4. Publica o documento junto ao pacote do modelo.",
        "guardrails": "O Model Card deve conter obrigatoriamente seções explícitas de limitações e casos em que o modelo não deve ser utilizado."
    },
    {
        "id": "mlops-active-learning-uncertainty-sampler",
        "description": "Amostragem ativa por incerteza (Active Learning) selecionando as predições de menor confiança para rotulagem humana prioritária.",
        "overview": "Identifica registros onde a entropia de predição é máxima para enriquecer o conjunto de treino onde o modelo tem maior ganho marginal.",
        "when_to_use": "Otimização de orçamento de anotação humana em bases não rotuladas massivas.",
        "when_to_refuse": "Conjuntos de dados onde todos os dados já possuem rótulos confiáveis.",
        "input_fields": "predictionProbabilities: z.array(z.number().min(0).max(1)).min(2),\n  samplingBudget: z.number().int().positive()",
        "output_fields": "uncertaintyScore: z.number().nonnegative(),\n  shouldSendToHumanAnnotator: z.boolean(),\n  priorityRank: z.number().int().positive()",
        "procedure_steps": "1. Calcula a incerteza de margem (diferença entre as duas maiores probabilidades).\n2. Calcula a entropia de Shannon sobre a distribuição de probabilidades das classes.\n3. Ordena os registros não rotulados pela maior entropia.\n4. Aloca as N amostras prioritárias para a fila dos anotadores humanos.",
        "guardrails": "Apenas amostras que agregam ganho informacional comprovado são enviadas para anotação humana paga."
    },
    {
        "id": "mlops-distributed-inference-tensor-parallelism-slice",
        "description": "Fatiamento de camadas de atenção e MLP em Tensor Parallelism distribuído entre múltiplas GPUs locais conectadas via NVLink.",
        "overview": "Divide multiplicações de matrizes em colunas e linhas simultaneamente em N GPUs, recombinando ativações com All-Reduce para viabilizar inferência de baixa latência.",
        "when_to_use": "Execução de modelos maiores que a memória de uma única GPU ou para reduzir o tempo por token.",
        "when_to_refuse": "GPUs conectadas apenas por barramento PCIe lento sem NVLink de alta velocidade.",
        "input_fields": "tensorParallelDegree: z.number().int().min(2).max(8),\n  modelHiddenDim: z.number().int().positive(),\n  numAttentionHeads: z.number().int().positive()",
        "output_fields": "headsPerGpu: z.number().int().positive(),\n  matrixSliceShape: z.array(z.number().int()),\n  isPartitioningValid: z.boolean()",
        "procedure_steps": "1. Valida se o número de cabeças de atenção é divisível pelo grau de paralelismo.\n2. Fatia as matrizes de projeção Q, K, V por colunas entre os aceleradores.\n3. Fatia a matriz de projeção de saída por linhas.\n4. Insere a operação de All-Reduce coletiva após cada bloco de atenção.",
        "guardrails": "O número de cabeças de atenção deve ser estritamente divisível pelo número de GPUs alocadas."
    },
    {
        "id": "mlops-model-cost-per-token-telemetry-aggregator",
        "description": "Agregação de telemetria contínua de custo financeiro por token e uso de VRAM atribuído por tenant, modelo e caso de uso.",
        "overview": "Mede consumo de tokens de entrada e saída, tempo de GPU e custo de computação para auditoria financeira e billing de IA.",
        "when_to_use": "FinOps de IA, alocação de centros de custo e cobrança de serviços baseados em modelos de linguagem.",
        "when_to_refuse": "Projetos acadêmicos sem cobrança de custos ou controle orçamentário.",
        "input_fields": "promptTokens: z.number().int().nonnegative(),\n  completionTokens: z.number().int().nonnegative(),\n  gpuDurationMs: z.number().nonnegative(),\n  costPerMillionInputTokens: z.number().positive(),\n  costPerMillionOutputTokens: z.number().positive()",
        "output_fields": "totalCostUsd: z.number().nonnegative(),\n  costPerTokenAverage: z.number().nonnegative(),\n  budgetExceeded: z.boolean()",
        "procedure_steps": "1. Multiplica a quantidade de tokens consumidos pelas tarifas contratuais de entrada e saída.\n2. Adiciona o custo rateado de infraestrutura de hardware pelo tempo de ocupação da GPU.\n3. Consolida o valor total em dólares.\n4. Verifica se a conta do tenant atingiu o teto de orçamento mensal.",
        "guardrails": "Tenants que excederem a cota financeira devem sofrer corte ou downgrade imediato para modelo econômico."
    }
]

def main():
    print("================================================================================")
    print("🚀 AQUISIÇÃO EM ESCALA — LOTE 3: MLOPS & GOVERNANÇA (40 CAPACIDADES)")
    print("Identidade: kreftamarcio/q1-agent-stack")
    print("================================================================================")
    
    engine = ExtremeHarvesterEngine(repo_root=REPO_ROOT)
    
    try:
        head_res = subprocess.run(["git", "rev-parse", "HEAD"], capture_output=True, text=True, check=True)
        head_sha = head_res.stdout.strip()
    except Exception:
        head_sha = "1b359a22266ee4cbd73ae6c7d288d726b172d417"

    print(f"\n[1/3] Processando lote de {len(MLOPS_SPECS)} capacidades 'mlops'...")
    report = engine.acquire_batch(
        domain="mlops",
        specs=MLOPS_SPECS,
        head_sha=head_sha,
        baseline_validated=141
    )
    
    print("\n[2/3] Resumo do Lote:")
    print(f"  - Total varrido: {report['varridos']}")
    print(f"  - Aprovados e promovidos: {report['totais']['promovidasValidated']}")
    print(f"  - Veredito: {report['veredito']}")
    
    report_path = REPO_ROOT / "reports" / "LOTE_AQUISICAO_MLOPS_1.json"
    report_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"  - Relatório emitido em: {report_path}")
    
    print("\n[3/3] Validação contra Contrato Zod Estrito...")
    val_cmd = ["npx", "tsx", "-e", f"""
    import fs from 'node:fs';
    import {{ LoteAquisicao }} from './src/skills-registry/lote-aquisicao-schema.ts';
    const raw = JSON.parse(fs.readFileSync('{report_path}', 'utf-8'));
    LoteAquisicao.parse(raw);
    console.log('✅ Relatório LOTE_AQUISICAO_MLOPS_1.json validado com sucesso contra LoteAquisicao.strict()!');
    """]
    res = subprocess.run(val_cmd, capture_output=True, text=True, cwd=REPO_ROOT)
    print(res.stdout)
    if res.returncode != 0:
        print("FALHA NA VALIDAÇÃO ZOD:", res.stderr)
        sys.exit(1)
        
    print("\n✅ LOTE 3 MLOPS CONCLUÍDO COM SUCESSO!")

if __name__ == "__main__":
    main()
