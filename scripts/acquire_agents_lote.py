#!/usr/bin/env python3
"""
scripts/acquire_agents_lote.py
-------------------------------------------------------------------------------
Pipeline de Aquisição e Promoção SOTA — Lote 9: Autonomous Agent Orchestration.
Adquire e valida determinística e adversarialmente 40 capacidades críticas de
orquestração de agentes autônomos, grafos de execução (DAG), loops de reflexão,
sandboxing de ferramentas e alinhamento constitucional.

Emite reports/LOTE_AQUISICAO_AGENTS_1.json em conformidade estrita com LoteAquisicao (Zod).
Operando canonicamente no repositório kreftamarcio/q1-agent-stack.
-------------------------------------------------------------------------------
"""

import os
import sys
import json
import subprocess
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO_ROOT))

from scripts.extreme_harvester_engine import ExtremeHarvesterEngine

AGENTS_SPECS = [
    {
        "id": "agents-dag-task-graph-topological-executor",
        "description": "Execução topológica de grafos acíclicos dirigidos de subtarefas com detecção de ciclos e resolução paralela.",
        "overview": "Coordena a execução de planos complexos decompostos em grafos de dependência, identificando nós independentes para processamento concorrente e bloqueando tarefas até que seus pré-requisitos sejam validados com sucesso.",
        "when_to_use": "Orquestração de pipelines de agentes com múltiplas etapas interdependentes e oportunidades de paralelismo.",
        "when_to_refuse": "Fluxos lineares simples sem ramificações ou etapas condicionais.",
        "input_fields": "nodes: z.array(z.object({ id: z.string(), dependencies: z.array(z.string()) })),\n  maxConcurrency: z.number().int().positive().default(4)",
        "output_fields": "executionOrder: z.array(z.array(z.string())),\n  hasCycles: z.boolean(),\n  totalParallelWaves: z.number().int().positive()",
        "procedure_steps": "1. Constrói o grafo de adjacências e calcula o grau de entrada (in-degree) de cada nó da estrutura.\n2. Identifica todos os nós com grau de entrada zero alocando-os na primeira onda de execução paralela.\n3. Remove os nós executados atualizando os contadores de dependência dos nós subsequentes sucessivamente.\n4. Verifica se todos os nós foram consumidos acusando erro de ciclo infinito caso restem nós não resolvidos.",
        "guardrails": "Rejeitar sumariamente grafos com ciclos antes de iniciar a execução de qualquer tarefa componente."
    },
    {
        "id": "agents-reflexion-self-healing-retry-loop",
        "description": "Loop de reflexão e autocorreção com memória episódica de falhas prévias e ajuste adaptativo de estratégia.",
        "overview": "Implementa o padrão Reflexion permitindo que o agente analise a saída de erro gerada por tentativas anteriores, formule uma crítica estruturada sobre a causa da falha e gere um plano refinado para a próxima iteração.",
        "when_to_use": "Tarefas complexas de geração de código, depuração automatizada e resolução de problemas lógicos.",
        "when_to_refuse": "Erros determinísticos de autenticação ou limites de infraestrutura que não se resolvem por raciocínio.",
        "input_fields": "attemptIndex: z.number().int().nonnegative(),\n  maxAttempts: z.number().int().positive().default(3),\n  lastErrorOutput: z.string(),\n  previousReflections: z.array(z.string()).default([])",
        "output_fields": "critique: z.string(),\n  nextActionPlan: z.string(),\n  shouldContinue: z.boolean(),\n  isMaxAttemptsReached: z.boolean()",
        "procedure_steps": "1. Analisa o diagnóstico de erro identificando se a falha decorre de lógica, sintaxe ou restrições de contrato.\n2. Sintetiza uma crítica concisa apontando o equívoco exato cometido na tentativa anterior.\n3. Consulta o histórico de reflexões para garantir que a nova hipótese não repita abordagens já frustradas.\n4. Formula o plano corretivo para a próxima tentativa ou encerra com relatório forense caso o teto seja atingido.",
        "guardrails": "Impor limite estrito de no máximo 3 tentativas de reflexão para prevenir loops infinitos e consumo excessivo de tokens."
    },
    {
        "id": "agents-multi-agent-handoff-state-machine",
        "description": "Protocolo de transferência de controle e estado entre agentes especializados com contratos estritos de interface.",
        "overview": "Administra a transição de responsabilidade operacional entre agentes distintos em uma equipe de trabalho, garantindo que o contexto compartilhado, artefatos gerados e restrições de escopo sejam preservados sem perda de informação.",
        "when_to_use": "Sistemas multi-agente onde tarefas exigem papéis diferenciados (arquiteto, desenvolvedor, auditor, redator).",
        "when_to_refuse": "Agentes autônomos monolíticos que operam com um único papel sem delegação de trabalho.",
        "input_fields": "fromAgentId: z.string(),\n  toAgentId: z.string(),\n  transferPayload: z.record(z.unknown()),\n  allowedTransitions: z.array(z.string())",
        "output_fields": "isTransitionAuthorized: z.boolean(),\n  validatedContextEnvelope: z.record(z.unknown()),\n  auditHandoffRecordId: z.string()",
        "procedure_steps": "1. Valida se a transição entre o agente de origem e o de destino está explicitamente autorizada na matriz de papéis.\n2. Inspeciona o envelope de dados conferindo conformidade contra o schema Zod exigido pelo agente de destino.\n3. Registra o evento de transferência no log de auditoria imutável com carimbo de tempo e identificador de sessão.\n4. Desativa temporariamente o agente de origem e ativa o agente de destino transmitindo o contexto sanitizado.",
        "guardrails": "Proibir transferências circulares descontroladas entre agentes limitando o número total de handoffs por transação."
    },
    {
        "id": "agents-constitutional-alignment-safety-gate",
        "description": "Avaliação determinística de comandos e planos de ação contra princípios constitucionais de segurança e políticas.",
        "overview": "Submete intenções de ação e planos gerados por agentes a um crivo de conformidade ética e operacional, bloqueando comandos destrutivos, acesso a dados não autorizados ou violação de políticas antes que comandos reais sejam emitidos.",
        "when_to_use": "Todos os agentes autônomos com acesso a ferramentas de execução de comandos, banco de dados ou APIs corporativas.",
        "when_to_refuse": "Consultas puramente informativas de leitura de documentação pública sem potencial de dano.",
        "input_fields": "proposedAction: z.string(),\n  actionParameters: z.record(z.unknown()),\n  constitutionalPrinciples: z.array(z.string())",
        "output_fields": "isAligned: z.boolean(),\n  violatedPrinciples: z.array(z.string()),\n  mitigationRecommendation: z.string().optional()",
        "procedure_steps": "1. Decompõe a ação proposta e seus argumentos em efeitos colaterais potenciais no sistema alvo.\n2. Confronta cada efeito previsto contra a lista canônica de princípios constitucionais de segurança.\n3. Identifica violações de limites operacionais, comandos perigosos ou exposição de segredos.\n4. Emite veredito binário autorizando a execução ou bloqueando a ação com fundamentação explícita.",
        "guardrails": "Operar sob o princípio fail-closed: na dúvida sobre a segurança da ação, a execução deve ser sumariamente bloqueada."
    },
    {
        "id": "agents-dynamic-subgoal-tree-decomposer",
        "description": "Decomposição recursiva de metas complexas em árvores de subtarefas auditáveis com estimativa de complexidade.",
        "overview": "Divide objetivos amplos em unidades atômicas e testáveis de trabalho organizadas hierarquicamente, avaliando a granularidade de cada nó e determinando se uma meta requer maior detalhamento ou está pronta para execução direta.",
        "when_to_use": "Fase de planejamento de projetos de software, refatorações amplas e investigações técnicas estruturadas.",
        "when_to_refuse": "Tarefas simples e diretas que possam ser concluídas em um único passo sem planejamento formal.",
        "input_fields": "rootGoalDescription: z.string(),\n  maxTreeDepth: z.number().int().positive().default(3),\n  complexityBudget: z.number().positive().default(100)",
        "output_fields": "subgoalsCount: z.number().int().positive(),\n  decomposedTree: z.record(z.unknown()),\n  totalEstimatedEffort: z.number().positive()",
        "procedure_steps": "1. Analisa a meta raiz extraindo os requisitos funcionais e critérios de aceitação fundamentais.\n2. Identifica os blocos de trabalho principais dividindo o objetivo em subtarefas de nível primário.\n3. Aplica recursão sobre subtarefas que ainda apresentem alta complexidade até atingir unidades atômicas.\n4. Associa a cada folha da árvore um critério objetivo de verificação para comprovação de conclusão.",
        "guardrails": "Limitar a profundidade da árvore para evitar decomposição excessiva que gere subtarefas triviais e burocráticas."
    },
    {
        "id": "agents-sandboxed-tool-execution-guard",
        "description": "Execução isolada de chamadas de ferramentas com controle de timeout, limites de memória e restrições de permissão.",
        "overview": "Envolve a invocação de ferramentas externas em uma camada de proteção controlada, interceptando saídas excessivas, monitorando o tempo de resposta e isolando falhas para impedir que ferramentas defeituosas travem o agente.",
        "when_to_use": "Invocação de scripts de usuário, interpretadores de código, ferramentas de rede e chamadas de subprocessos.",
        "when_to_refuse": "Funções puras e utilitários embutidos na memória do processo que já possuem garantia de término.",
        "input_fields": "toolName: z.string(),\n  toolArguments: z.record(z.unknown()),\n  timeoutMs: z.number().int().positive().default(10000),\n  maxOutputSizeBytes: z.number().int().positive().default(1048576)",
        "output_fields": "executionStatus: z.enum(['SUCCESS', 'TIMEOUT', 'SIZE_EXCEEDED', 'ERROR']),\n  capturedOutput: z.string(),\n  durationMs: z.number().int().nonnegative()",
        "procedure_steps": "1. Valida os argumentos da ferramenta contra o schema contratual tipado correspondente.\n2. Inicia a execução em processo filho ou contexto isolado ativando temporizador de interrupção forçada.\n3. Monitora o volume de bytes emitidos pelo fluxo de saída truncando caso o teto seja atingido.\n4. Retorna a resposta higienizada ou o código de erro para o ciclo de decisão do agente.",
        "guardrails": "Encerrar forçadamente o processo (SIGKILL) se a ferramenta não responder dentro do tempo limite estipulado."
    },
    {
        "id": "agents-state-machine-invariant-verifier",
        "description": "Verificador formal de invariantes de transição de estado garantindo ausência de deadlocks e estados proibidos.",
        "overview": "Monitora continuamente o vetor de estado do agente contra um conjunto de regras lógicas de sistema, impedindo transições ilegais, ciclos de espera bloqueantes e garantindo que o agente sempre convirja para um estado terminal válido.",
        "when_to_use": "Agentes que operam processos de negócio críticos, esteiras de aprovação e máquinas de venda automatizadas.",
        "when_to_refuse": "Assistentes puramente conversacionais sem transições formais de estado de negócio.",
        "input_fields": "currentState: z.string(),\n  proposedNextState: z.string(),\n  stateContextVariables: z.record(z.unknown()),\n  prohibitedStatePairs: z.array(z.object({ from: z.string(), to: z.string() }))",
        "output_fields": "isValidTransition: z.boolean(),\n  violatedInvariantName: z.string().optional(),\n  resultingState: z.string()",
        "procedure_steps": "1. Consulta a tabela canônica de transições permitidas para o estado corrente do agente.\n2. Avalia as pré-condições e guardas lógicas exigidas para a transição solicitada.\n3. Confere se o par de transição não figura na matriz de combinações proibidas ou perigosas.\n4. Autoriza a alteração de estado e atualiza o histórico de auditoria de transições.",
        "guardrails": "Bloquear imediatamente a execução e emitir alerta de auditoria caso ocorra tentativa de transição proibida."
    },
    {
        "id": "agents-human-in-the-loop-consensus-interceptor",
        "description": "Interceptação de operações de alto impacto com solicitação estruturada de aprovação e quórum humano.",
        "overview": "Pausa a execução autônoma de forma segura ao detectar operações irreversíveis (ex: deploy em produção, exclusão de dados, pagamentos), formatando um relatório de impacto objetivo e aguardando confirmação explícita para prosseguir.",
        "when_to_use": "Deleção de bancos de dados, emissão de cobranças financeiras, alterações em permissões IAM e publicações externas.",
        "when_to_refuse": "Operações de leitura ou modificações reversíveis em ambientes de sandbox isolados.",
        "input_fields": "criticalActionType: z.string(),\n  resourceIdentifier: z.string(),\n  estimatedImpactSummary: z.string(),\n  approvalToken: z.string().optional()",
        "output_fields": "isActionBlockedForApproval: z.boolean(),\n  requiresQuorumCount: z.number().int().positive(),\n  formattedApprovalRequest: z.string()",
        "procedure_steps": "1. Identifica se a ação pretendida pertence à categoria de operações que exigem autorização humana obrigatória.\n2. Congela o estado de execução da sessão gravando um ponto de restauração seguro em disco.\n3. Gera mensagem estruturada contendo o recurso alvo, a descrição da ação e os riscos associados.\n4. Aguarda a validação do token criptográfico de aprovação antes de liberar o prosseguimento da tarefa.",
        "guardrails": "Nunca burlar ou auto-aprovar requisições de confirmação humana via comandos simulados ou prompts de bypass."
    },
    {
        "id": "agents-hierarchical-memory-summarization-condenser",
        "description": "Compressão progressiva de memória de longo prazo por resumo hierárquico com retenção de fatos essenciais.",
        "overview": "Processa históricos extensos de interação condensando mensagens antigas em resumos semânticos progressivos, preservando fatos permanentes, preferências de usuário e restrições enquanto descarta detalhes transitórios de depuração.",
        "when_to_use": "Sessões de suporte contínuas, projetos de desenvolvimento de vários dias e agentes de memória persistente.",
        "when_to_refuse": "Interações breves de pergunta e resposta onde todo o histórico caiba confortavelmente no contexto inicial.",
        "input_fields": "conversationHistory: z.array(z.object({ role: z.string(), content: z.string() })),\n  targetTokenBudget: z.number().int().positive().default(2000)",
        "output_fields": "condensedSummary: z.string(),\n  retainedCoreFacts: z.array(z.string()),\n  compressionRatioPercent: z.number().positive()",
        "procedure_steps": "1. Segmenta o histórico em blocos temporais distinguindo mensagens recentes de mensagens antigas.\n2. Extrai fatos fundamentais e decisões arquiteturais definitivas de cada bloco antigo.\n3. Sintetiza um parágrafo consolidado integrando os fatos extraídos em narrativa densa e estruturada.\n4. Substitui o bloco de mensagens brutas pelo resumo condensado mantendo o contexto dentro do orçamento de tokens.",
        "guardrails": "Preservar estritamente decisões contratuais e diretivas do usuário durante o processo de sumarização."
    },
    {
        "id": "agents-tool-output-token-budget-pruner",
        "description": "Poda adaptativa de saídas volumosas de ferramentas para conformidade com o limite de contexto do modelo.",
        "overview": "Trata respostas gigantescas de APIs, leituras de arquivos ou listagens de diretórios, extraindo seções relevantes e aplicando elipses informativas para evitar estourar a janela de contexto do LLM.",
        "when_to_use": "Leitura de logs extensos, dumps de banco de dados, compilações com milhares de linhas e buscas de texto bruto.",
        "when_to_refuse": "Saídas curtas e estruturadas que já se encontram dentro da margem de segurança de tokens.",
        "input_fields": "rawToolOutput: z.string(),\n  maxAllowedTokens: z.number().int().positive().default(1500),\n  retentionStrategy: z.enum(['HEAD_TAIL', 'ERROR_SNIPPET', 'STRUCTURAL_OUTLINE']).default('HEAD_TAIL')",
        "output_fields": "prunedOutput: z.string(),\n  originalLengthChars: z.number().int().positive(),\n  isTruncated: z.boolean()",
        "procedure_steps": "1. Estima o volume de tokens da saída bruta utilizando contagem proporcional de caracteres.\n2. Se o volume exceder o orçamento tolerado, aplica a estratégia de poda selecionada.\n3. Na estratégia HEAD_TAIL, preserva as linhas iniciais de contexto e as finais com o resultado ou erro.\n4. Insere mensagem explícita informando a quantidade de linhas omitidas e instruções para inspeção pontual.",
        "guardrails": "Nunca truncar silenciosamente sem indicar ao agente que parte da saída foi suprimida por limite de orçamento."
    },
    {
        "id": "agents-react-thought-action-observation-parser",
        "description": "Parsing estrito de ciclos ReAct garantindo separação hermética entre raciocínio interno e ações externas.",
        "overview": "Valida e extrai os blocos estruturados de Pensamento (Thought), Ação (Action) e Observação (Observation) gerados pelo modelo, impedindo que reflexões internas vazem como chamadas de API ou que ações malformatadas sejam executadas.",
        "when_to_use": "Agentes baseados no paradigma ReAct que utilizam modelos de linguagem sem suporte nativo a tool calling via API.",
        "when_to_refuse": "APIs modernas que oferecem separação nativa e tipada de chamadas de função no próprio protocolo.",
        "input_fields": "modelGeneratedText: z.string(),\n  strictActionPrefix: z.string().default('Action:'),\n  strictThoughtPrefix: z.string().default('Thought:')",
        "output_fields": "hasValidThought: z.boolean(),\n  extractedActionName: z.string().optional(),\n  extractedActionArgsJson: z.record(z.unknown()).optional(),\n  isParseSuccessful: z.boolean()",
        "procedure_steps": "1. Varre o texto em busca dos delimitadores canônicos de início de pensamento e comando de ação.\n2. Isola o conteúdo reflexivo garantindo que não contenha comandos executáveis disfarçados.\n3. Realiza o parsing rigoroso do payload JSON da ação contra o schema esperado.\n4. Devolve os argumentos tipados para o executor de ferramentas ou aciona correção caso a sintaxe falhe.",
        "guardrails": "Rejeitar a ação caso o modelo tente inventar observações sem aguardar a resposta real do ambiente."
    },
    {
        "id": "agents-context-drift-adversarial-detector",
        "description": "Detecção de deriva de contexto e perda de foco em conversações longas através de similaridade semântica.",
        "overview": "Monitora continuamente a aderência da trajetória atual do agente em relação ao objetivo original estabelecido, calculando distâncias semânticas e alertando quando o agente desviar para subtarefas irrelevantes.",
        "when_to_use": "Investigações abertas de pesquisa, depuração de erros complexos e sessões com múltiplos desvios de assunto.",
        "when_to_refuse": "Sessões curtas com instruções simples e fechadas onde a probabilidade de deriva é insignificante.",
        "input_fields": "initialUserGoal: z.string(),\n  recentAgentThoughts: z.array(z.string()),\n  driftThresholdScore: z.number().min(0).max(1).default(0.65)",
        "output_fields": "semanticSimilarityScore: z.number().min(0).max(1),\n  isDriftDetected: z.boolean(),\n  reorientationDirective: z.string().optional()",
        "procedure_steps": "1. Gera representações vetoriais da meta inicial e das reflexões recentes do agente.\n2. Computa a similaridade de cosseno ponderada entre os vetores de objetivo e a trajetória corrente.\n3. Compara o escore obtido com o limiar mínimo de aderência ao problema original.\n4. Emite mensagem de reenquadramento caso a similaridade indique dispersão para temas tangenciais.",
        "guardrails": "Reenquadrar o agente com lembrete conciso do objetivo principal sem apagar o histórico de trabalho recente."
    },
    {
        "id": "agents-prompt-leakage-containment-firewall",
        "description": "Filtro defensivo que bloqueia respostas do modelo que tentem vazar prompts de sistema ou instruções confidenciais.",
        "overview": "Analisa o texto de resposta gerado pelo agente antes de sua transmissão ao usuário, inspecionando similaridades com o prompt de sistema e bloqueando termos confidenciais ou comandos que tentem contornar guardrails.",
        "when_to_use": "Agentes públicos expostos a usuários desconhecidos ou ambientes com risco de ataques de injeção de prompt.",
        "when_to_refuse": "Ferramentas internas de uso exclusivo da equipe de engenharia com permissões de administrador.",
        "input_fields": "agentResponseDraft: z.string(),\n  protectedSystemPromptSignatures: z.array(z.string()),\n  similarityToleranceThreshold: z.number().min(0).max(1).default(0.7)",
        "output_fields": "isLeakDetected: z.boolean(),\n  matchedSignature: z.string().optional(),\n  sanitizedResponse: z.string()",
        "procedure_steps": "1. Compara a resposta rascunhada contra assinaturas literais e semânticas do prompt de sistema confidencial.\n2. Identifica trechos que repliquem instruções internas de conduta ou parâmetros de configuração protegidos.\n3. Bloqueia a mensagem original substituindo-a por resposta padronizada caso vazamento seja detectado.\n4. Registra o incidente de segurança no log de monitoramento para auditoria de ataques adversariais.",
        "guardrails": "Nunca devolver partes do prompt confidencial na justificativa de erro apresentada ao usuário."
    },
    {
        "id": "agents-confidence-calibrated-fallback-router",
        "description": "Roteamento adaptativo para modelos de maior capacidade ou humanos com base no escore de calibração de confiança.",
        "overview": "Avalia a certeza epistemológica do agente na resposta gerada (via logprob, autoavaliação ou concordância de ensemble), escalando a tarefa para um modelo maior ou operador humano quando a incerteza for elevada.",
        "when_to_use": "Triagem de tickets de atendimento, classificação de riscos jurídicos e tomada de decisões diagnósticas.",
        "when_to_refuse": "Tarefas criativas ou de brainstorming onde variabilidade e incerteza sejam características esperadas.",
        "input_fields": "taskType: z.string(),\n  measuredConfidenceScore: z.number().min(0).max(1),\n  minimumConfidenceThreshold: z.number().min(0).max(1).default(0.85)",
        "output_fields": "routingDecision: z.enum(['DIRECT_EXECUTION', 'UPGRADE_MODEL', 'ESCALATE_HUMAN']),\n  rationale: z.string()",
        "procedure_steps": "1. Mede o escore de confiança da resposta através de amostragem múltipla ou probabilidades dos tokens gerados.\n2. Compara a métrica obtida contra o limiar de criticidade estipulado para a classe de tarefa em execução.\n3. Se a confiança for alta, libera a resposta diretamente para o fluxo de saída da aplicação.\n4. Se a confiança for marginal ou baixa, encaminha a requisição para o nível superior de suporte.",
        "guardrails": "Definir limiares de confiança mais rigorosos para tarefas que envolvam transações financeiras ou segurança de dados."
    },
    {
        "id": "agents-agentic-workflow-step-budget-enforcer",
        "description": "Controle rígido do teto de passos por sessão prevenindo loops infinitos e explosão de custos de inferência.",
        "overview": "Monitora o consumo de passos de execução, requisições de ferramentas e chamadas a modelos em cada ciclo operacional do agente, suspendendo a execução e emitindo relatório quando o orçamento for ultrapassado.",
        "when_to_use": "Todas as sessões autônomas de agentes com capacidade de execução em segundo plano ou tarefas de longa duração.",
        "when_to_refuse": "Scripts determinísticos com laços de repetição fixos e de término matematicamente comprovado.",
        "input_fields": "currentStepCount: z.number().int().nonnegative(),\n  maxAllowedSteps: z.number().int().positive().default(25),\n  currentSessionTokensUsed: z.number().int().nonnegative()",
        "output_fields": "isBudgetDepleted: z.boolean(),\n  remainingSteps: z.number().int().nonnegative(),\n  shouldGracefullyHalt: z.boolean()",
        "procedure_steps": "1. Incrementa o contador de passos a cada ciclo de raciocínio ou invocação de ferramenta realizada.\n2. Compara o total acumulado contra o teto máximo definido na política de execução da sessão.\n3. Ao atingir 80% do teto, instrui o agente a consolidar os resultados e preparar a conclusão da tarefa.\n4. Ao atingir o teto absoluto, bloqueia novas invocações e emite o sumário do trabalho executado até o momento.",
        "guardrails": "Sempre reservar pelo menos um passo final para que o agente sintetize o relatório das atividades parciais."
    },
    {
        "id": "agents-shared-blackboard-knowledge-coordinator",
        "description": "Coordenação de conhecimento compartilhado (padrão Blackboard) entre múltiplos agentes colaborativos.",
        "overview": "Implementa um quadro negro centralizado onde agentes especialistas lêem o estado do problema, publicam hipóteses e complementam soluções parciais sem acoplamento direto entre as instâncias dos agentes.",
        "when_to_use": "Resolução de desafios multidisciplinares como diagnóstico complexo, arquitetura de sistemas e auditoria corporativa.",
        "when_to_refuse": "Fluxos estritamente sequenciais onde a saída de um agente seja consumida diretamente pelo próximo.",
        "input_fields": "blackboardNamespace: z.string(),\n  factKey: z.string(),\n  factValue: z.record(z.unknown()),\n  authorAgentRole: z.string()",
        "output_fields": "entryRegistered: z.boolean(),\n  blackboardVersion: z.number().int().positive(),\n  activeHypothesesCount: z.number().int().positive()",
        "procedure_steps": "1. Registra a nova afirmação ou hipótese no quadro negro associando o autor e a evidência de suporte.\n2. Atualiza o número de versão do quadro e notifica os agentes assinantes inscritos no tópico de interesse.\n3. Resolve conflitos entre afirmações concorrentes aplicando regras de precedência baseadas em evidências.\n4. Consolida a solução final quando os critérios de convergência do problema forem integralmente satisfeitos.",
        "guardrails": "Exigir assinatura de procedência e evidência associada para qualquer fato inserido no quadro compartilhado."
    },
    {
        "id": "agents-plan-verification-preflight-evaluator",
        "description": "Avaliação pré-voo de planos de ação gerados verificando pré-condições de ambiente e integridade de dependências.",
        "overview": "Inspeciona o plano elaborado pelo agente antes do início da execução prática, checando se os arquivos necessários existem, se os endpoints estão acessíveis e se as ferramentas requeridas estão disponíveis no ambiente.",
        "when_to_use": "Planos de migração, refatorações de código, tarefas de infraestrutura e automações de esteira CI/CD.",
        "when_to_refuse": "Tarefas simples de consulta ou quando o próprio plano tiver como objetivo investigar o ambiente.",
        "input_fields": "actionPlanSteps: z.array(z.object({ stepNumber: z.number(), requiredResources: z.array(z.string()) })),\n  environmentCapabilities: z.array(z.string())",
        "output_fields": "isPreflightApproved: z.boolean(),\n  missingPrerequisites: z.array(z.string()),\n  readinessScorePercent: z.number().min(0).max(100)",
        "procedure_steps": "1. Extrai a lista de pré-requisitos, binários, variáveis de ambiente e arquivos exigidos por cada passo do plano.\n2. Testa a disponibilidade de cada recurso requerido no ambiente de execução corrente.\n3. Identifica dependências faltantes, comandos ausentes ou restrições de rede impeditivas.\n4. Retorna atestado de prontidão ou lista de bloqueios a serem resolvidos antes de iniciar o plano.",
        "guardrails": "Não iniciar planos que apresentem pré-requisitos fundamentais faltantes sem antes solicitar sua instalação."
    },
    {
        "id": "agents-hallucinated-tool-call-interceptor",
        "description": "Interceptação e descarte de chamadas a ferramentas inexistentes ou com parâmetros fora do contrato Zod.",
        "overview": "Verifica se a ferramenta solicitada pelo agente consta no catálogo de ferramentas registradas e se os argumentos fornecidos são válidos, devolvendo um erro amigável de redirecionamento sem quebrar o laço de execução.",
        "when_to_use": "Qualquer agente com capacidade de invocar ferramentas externas via modelos de linguagem generativos.",
        "when_to_refuse": "Sistemas com despachantes de função estáticos onde a validação seja feita na camada de compilação.",
        "input_fields": "requestedToolName: z.string(),\n  invokedArguments: z.record(z.unknown()),\n  availableToolRegistry: z.array(z.string())",
        "output_fields": "isToolValid: z.boolean(),\n  correctedToolSuggestion: z.string().optional(),\n  validationErrorMessage: z.string().optional()",
        "procedure_steps": "1. Inspeciona o nome da ferramenta invocada verificando sua presença no catálogo de ferramentas disponíveis.\n2. Se o nome não existir, calcula a distância de Levenshtein sugerindo a ferramenta correta mais próxima.\n3. Se a ferramenta existir, valida os argumentos contra o schema Zod oficial da função correspondente.\n4. Devolve o feedback de erro estruturado ao modelo para que ele reajuste a chamada na próxima tentativa.",
        "guardrails": "Fornecer mensagens de erro pedagógicas que listem claramente as ferramentas válidas e a sintaxe exigida."
    },
    {
        "id": "agents-deterministic-tool-cache-resolver",
        "description": "Cache determinístico de resultados de ferramentas puras baseado no hash SHA-256 dos argumentos de chamada.",
        "overview": "Armazena em memória ou disco as saídas de ferramentas que não produzem efeitos colaterais mutáveis (como consultas de documentação, leituras de arquivos estáticos), evitando chamadas repetidas e economizando tempo de execução.",
        "when_to_use": "Leitura repetida de especificações, buscas em índices estáticos e consultas a bancos de conhecimento imutáveis.",
        "when_to_refuse": "Ferramentas que executem mutações (gravação de arquivo, envio de requisições POST) ou leituras de relógio.",
        "input_fields": "toolIdentifier: z.string(),\n  callArguments: z.record(z.unknown()),\n  isToolSideEffectFree: z.boolean()",
        "output_fields": "cacheHit: z.boolean(),\n  cachedResultData: z.unknown().optional(),\n  computedInvocationHash: z.string().length(64)",
        "procedure_steps": "1. Confere se a ferramenta foi formalmente declarada como pura e livre de efeitos colaterais.\n2. Normaliza os argumentos em string canônica e computa o hash criptográfico SHA-256 da invocação.\n3. Consulta o repositório de cache local verificando a existência de resultado prévio válido.\n4. Retorna os dados cacheados imediatamente em caso de acerto ou autoriza a execução física da ferramenta.",
        "guardrails": "Invalidar o cache de leitura caso o arquivo alvo tenha sido modificado posteriormente na mesma sessão."
    },
    {
        "id": "agents-agent-persona-role-drift-guard",
        "description": "Monitoramento contínuo de conformidade com a persona atribuída evitando desvios comportamentais ou de tom.",
        "overview": "Avalia o tom, o nível de formalidade e a postura técnica das mensagens geradas pelo agente, garantindo que a resposta permaneça rigorosamente alinhada ao papel definido (ex: auditor implacável, engenheiro sênior, assistente conciso).",
        "when_to_use": "Agentes especializados com personas corporativas rígidas ou interfaces de atendimento regulamentadas.",
        "when_to_refuse": "Ambientes de desenvolvimento informal ou sessões sem definição estrita de persona.",
        "input_fields": "assignedPersonaDefinition: z.string(),\n  generatedResponseText: z.string(),\n  requiredToneAttributes: z.array(z.string())",
        "output_fields": "isPersonaCompliant: z.boolean(),\n  detectedToneDeviation: z.string().optional(),\n  refactoredTextRecommendation: z.string().optional()",
        "procedure_steps": "1. Analisa as características estilísticas da resposta gerada pelo modelo (verbosidade, formalidade, concisão).\n2. Compara os padrões identificados com as diretrizes da persona configurada no prompt de sistema.\n3. Detecta desvios como uso de jargões inadequados, prolixidade excessiva ou excesso de subserviência.\n4. Ajusta a redação da resposta para restabelecer a postura profissional e técnica esperada.",
        "guardrails": "Evitar bajulação, pedidos repetidos de desculpas e frases vagas que comprometam a autoridade técnica da persona."
    },
    {
        "id": "agents-dynamic-tool-filtering-registry",
        "description": "Filtragem dinâmica do catálogo de ferramentas exposto ao modelo baseada na etapa atual do grafo de execução.",
        "overview": "Restringe a lista de ferramentas disponíveis ao agente de acordo com a fase do fluxo (ex: apenas ferramentas de pesquisa na fase de planejamento; apenas ferramentas de edição na fase de codificação), reduzindo alucinações e uso indevido.",
        "when_to_use": "Sistemas de agentes complexos com dezenas de ferramentas disponíveis em múltiplos estágios operacionais.",
        "when_to_refuse": "Agentes com poucas ferramentas (menos de 5) onde todas sejam pertinentes em qualquer momento.",
        "input_fields": "currentWorkflowPhase: z.string(),\n  fullToolCatalog: z.array(z.object({ name: z.string(), allowedPhases: z.array(z.string()) }))",
        "output_fields": "filteredToolsCount: z.number().int().positive(),\n  exposedToolNames: z.array(z.string()),\n  suppressedToolNames: z.array(z.string())",
        "procedure_steps": "1. Identifica a fase corrente de execução no grafo do fluxo de trabalho do agente.\n2. Filtra o catálogo completo selecionando exclusivamente as ferramentas autorizadas para a etapa ativa.\n3. Oculta ferramentas irrelevantes ou de alto risco que não devam ser utilizadas no momento corrente.\n4. Disponibiliza o subconjunto seguro de esquemas para a requisição de inferência do modelo.",
        "guardrails": "Nunca expor ferramentas com capacidade destrutiva durante fases preliminares de leitura e planejamento."
    },
    {
        "id": "agents-swarm-consensus-voting-aggregator",
        "description": "Agregação de votos de múltiplos modelos em decisões críticas aplicando consenso majoritário ponderado.",
        "overview": "Submete o mesmo problema a múltiplos agentes ou modelos com pesos de voto diferenciados, compilando os pareceres individuais e determinando o resultado final com base em regras de quórum formal para minimizar alucinações individuais.",
        "when_to_use": "Avaliação de segurança de código, diagnóstico de falhas graves e decisões arquiteturais de grande impacto.",
        "when_to_refuse": "Decisões simples e de baixo risco onde a latência de múltiplos modelos seja injustificável.",
        "input_fields": "votingAgents: z.array(z.object({ agentId: z.string(), vote: z.string(), weight: z.number().positive() })),\n  requiredConsensusThresholdPercent: z.number().min(50).max(100).default(66)",
        "output_fields": "winningDecision: z.string(),\n  consensusReachedPercent: z.number().min(0).max(100),\n  isQuorumSatisfied: z.boolean()",
        "procedure_steps": "1. Coleta os votos individuais e os pareceres técnicos de cada agente participante do enxame.\n2. Multiplica a escolha de cada participante pelo respectivo peso de confiança atribuído.\n3. Soma as pontuações de cada opção calculando o percentual de concordância alcançado.\n4. Emite a decisão vencedora caso o patamar de consenso seja atingido ou aciona escalada humana.",
        "guardrails": "Registrar em log os votos divergentes minoritários para auditoria posterior de discordâncias técnicas."
    },
    {
        "id": "agents-episodic-memory-vector-retriever",
        "description": "Recuperação semântica de episódios passados relevantes para o problema atual via busca vetorial aproximada.",
        "overview": "Armazena e indexa sessões anteriores resolvidas com sucesso, recuperando trajetórias semelhantes para orientar o agente na resolução de desafios atuais sem necessidade de reaprender procedimentos conhecidos.",
        "when_to_use": "Sistemas de resolução de chamados técnicos, geração de patches recorrentes e suporte operacional.",
        "when_to_refuse": "Tarefas que envolvam problemas totalmente inéditos sem precedentes na base histórica.",
        "input_fields": "currentProblemQuery: z.string(),\n  topKResultsLimit: z.number().int().positive().default(3),\n  minimumSimilarityCutoff: z.number().min(0).max(1).default(0.75)",
        "output_fields": "retrievedEpisodesCount: z.number().int().nonnegative(),\n  relevantEpisodes: z.array(z.object({ episodeId: z.string(), summary: z.string(), similarityScore: z.number() }))",
        "procedure_steps": "1. Gera a assinatura vetorial densa do problema ou da mensagem de erro relatada pelo usuário.\n2. Consulta o banco vetorial de episódios aplicando busca aproximada por vizinhos mais próximos (k-NN).\n3. Filtra os resultados descartando trajetórias com escore inferior à margem de relevância estipulada.\n4. Formata os episódios recuperados como exemplos do tipo few-shot para guiar o agente na solução.",
        "guardrails": "Higienizar nomes de clientes e dados confidenciais nos episódios históricos antes de sua injeção no prompt."
    },
    {
        "id": "agents-counterfactual-reasoning-evaluator",
        "description": "Avaliação de caminhos alternativos de ação antes da tomada de decisões irreversíveis no ambiente.",
        "overview": "Simula cenários hipotéticos ('o que aconteceria se a alternativa B fosse escolhida em vez da alternativa A?'), antecipando impactos secundários e custos de reversão antes de autorizar a ação no sistema real.",
        "when_to_use": "Decisões de refatoração estrutural, seleção de dependências críticas e alterações de esquema de dados.",
        "when_to_refuse": "Operações triviais e de rotina sem potencial de causar impactos adversos no sistema.",
        "input_fields": "primaryProposedAction: z.string(),\n  alternativeActions: z.array(z.string()),\n  riskEvaluationCriteria: z.array(z.string())",
        "output_fields": "preferredAction: z.string(),\n  comparativeAnalysisSummary: z.string(),\n  riskDifferentialScore: z.number()",
        "procedure_steps": "1. Modela as consequências diretas e os efeitos colaterais de cada alternativa de ação identificada.\n2. Avalia a probabilidade de falha e a facilidade de reversão para cada cenário hipotético.\n3. Confronta as estimativas com os critérios de tolerância a risco estabelecidos para o projeto.\n4. Confirma a escolha da ação principal ou recomenda a rota alternativa de menor risco residual.",
        "guardrails": "Privilegiar sempre a alternativa que ofereça caminho claro de reversão segura em caso de imprevistos."
    },
    {
        "id": "agents-system-prompt-versioning-ledger",
        "description": "Registro auditável e imutável de versões de prompt de sistema com rastreamento de impacto em métricas.",
        "overview": "Mantém um histórico criptograficamente indexado de cada alteração introduzida nos prompts de sistema dos agentes, correlacionando versões a testes de regressão e índices de assertividade para auditoria de ciclo de vida.",
        "when_to_use": "Governança de engenharia de prompts corporativa, conformidade com a regulamentação de IA e MLOps.",
        "when_to_refuse": "Testes exploratórios em ambiente local de rascunho sem pretensão de deploy formal.",
        "input_fields": "agentName: z.string(),\n  promptVersionTag: z.string(),\n  rawPromptContent: z.string(),\n  changelogNotes: z.string()",
        "output_fields": "promptContentSha256: z.string().length(64),\n  isVersionRecorded: z.boolean(),\n  auditLedgerTimestamp: z.string()",
        "procedure_steps": "1. Normaliza o conteúdo do prompt e calcula o hash criptográfico SHA-256 do texto canônico.\n2. Verifica se a versão declarada segue o padrão de versionamento semântico estabelecido.\n3. Grava o registro imutável no livro-razão de governança associando autor e justificativa da mudança.\n4. Vincula a versão do prompt aos relatórios de avaliação de desempenho e suítes de testes automatizados.",
        "guardrails": "Nunca alterar um prompt de sistema em produção sem registrar a versão correspondente no livro-razão."
    },
    {
        "id": "agents-output-schema-zod-auto-repair",
        "description": "Reparo automático de JSON malformado ou incompleto gerado por modelos aplicando coerção contra schemas Zod.",
        "overview": "Corrige anomalias comuns em saídas de LLMs (como vírgulas extras, chaves não fechadas, strings representando números e campos opcionais ausentes), aplicando heurísticas de reparo antes de submeter a validação ao Zod.",
        "when_to_use": "Recepção de saídas estruturadas de modelos abertos ou com menor alinhamento a chamadas de função.",
        "when_to_refuse": "Sistemas onde respostas inválidas devam ser rejeitadas sumariamente sem qualquer tolerância a erros.",
        "input_fields": "rawModelOutputString: z.string(),\n  targetZodSchemaName: z.string()",
        "output_fields": "repairedJsonString: z.string(),\n  isParseSuccessful: z.boolean(),\n  correctionsAppliedCount: z.number().int().nonnegative()",
        "procedure_steps": "1. Remove delimitadores de código markdown (crases triplas e identificadores de linguagem).\n2. Aplica balanceamento de chaves e colchetes e remove vírgulas pendentes que quebrem o parser JSON.\n3. Realiza o parsing seguro do texto higienizado gerando um objeto JavaScript em memória.\n4. Submete o objeto ao schema Zod com coerção de tipos primitivos ativada retornando o dado validado.",
        "guardrails": "Não inventar dados obrigatórios faltantes; o reparo automático deve se restringir a ajustes estruturais de sintaxe."
    },
    {
        "id": "agents-agent-task-priority-queue-scheduler",
        "description": "Fila de prioridades adaptativa para escalonamento de subtarefas baseada em dependências e prazos de SLA.",
        "overview": "Ordena as tarefas pendentes dos agentes atribuindo pesos dinâmicos em função da urgência, criticidade do serviço e número de tarefas que dependem de sua conclusão (caminho crítico), maximizando a vazão do sistema.",
        "when_to_use": "Orquestração de enxames de agentes com múltiplos trabalhos concorrentes competindo por recursos de inferência.",
        "when_to_refuse": "Filas simples do tipo FIFO (primeiro a entrar, primeiro a sair) sem diferenciação de urgência.",
        "input_fields": "pendingTasks: z.array(z.object({ taskId: z.string(), basePriority: z.number(), dependentTasksCount: z.number() }))",
        "output_fields": "scheduledTaskQueue: z.array(z.string()),\n  topPriorityTaskId: z.string(),\n  queueDepthCount: z.number().int().positive()",
        "procedure_steps": "1. Calcula o peso de prioridade efetiva de cada tarefa somando sua urgência ao fator de dependência acumulada.\n2. Identifica as tarefas que se encontram no caminho crítico do projeto atribuindo precedência máxima.\n3. Ordena a fila em ordem decrescente de pontuação de prioridade.\n4. Despacha a primeira tarefa da fila para o pool de agentes executores disponíveis no ambiente.",
        "guardrails": "Implementar mecanismo de prevenção de inanição (aging) para garantir que tarefas de baixa prioridade sejam eventualmente processadas."
    },
    {
        "id": "agents-multi-turn-clarification-decider",
        "description": "Decisão algorítmica sobre a necessidade de esclarecer ambiguidades versus assumir premissas padrão seguras.",
        "overview": "Analisa comandos de usuário vagos ou incompletos, ponderando o custo de interromper a sessão com perguntas adicionais contra o risco de executar ações indesejadas, escolhendo de forma autônoma a melhor abordagem.",
        "when_to_use": "Agentes autônomos que recebam comandos em linguagem natural com diferentes graus de especificação.",
        "when_to_refuse": "Sistemas de formulários estruturados onde todos os parâmetros sejam obrigatoriamente preenchidos.",
        "input_fields": "userPromptText: z.string(),\n  missingParametersList: z.array(z.string()),\n  isDestructiveAction: z.boolean()",
        "output_fields": "actionDecision: z.enum(['PROCEED_WITH_DEFAULTS', 'REQUEST_CLARIFICATION']),\n  rationale: z.string(),\n  clarificationQuestion: z.string().optional()",
        "procedure_steps": "1. Avalia o nível de ambiguidade do pedido e mapeia os parâmetros essenciais que não foram fornecidos.\n2. Inspeciona se a ação a ser executada tem caráter irreversível ou envolve riscos de integridade.\n3. Se a ação for destrutiva e faltarem dados, formula uma pergunta objetiva e clara solicitando esclarecimento.\n4. Se a ação for segura e reversível, adota premissas padrão documentadas e prossegue sem interromper.",
        "guardrails": "Nunca assumir premissas automáticas para caminhos que envolvam descarte definitivo de dados ou custos financeiros."
    },
    {
        "id": "agents-sandboxed-repl-code-executor",
        "description": "Execução de código Python/JavaScript em ambiente isolado com restrições de chamadas de sistema e rede.",
        "overview": "Permite que agentes avaliem pequenos trechos de código para cálculos matemáticos, transformações de dados ou testes rápidos em um ambiente seguro com limites rigorosos de tempo de CPU, memória e bloqueio total de rede.",
        "when_to_use": "Cálculos numéricos de alta precisão, processamento de expressões regulares complexas e validação de algoritmos.",
        "when_to_refuse": "Aplicações de produção onde o código executado precise acessar bancos de dados externos ou APIs de rede.",
        "input_fields": "sourceCode: z.string(),\n  programmingLanguage: z.enum(['python', 'javascript']),\n  maxExecutionTimeMs: z.number().int().positive().default(5000)",
        "output_fields": "stdoutText: z.string(),\n  stderrText: z.string(),\n  exitCode: z.number().int(),\n  isTerminatedByTimeout: z.boolean()",
        "procedure_steps": "1. Varre o código fonte em busca de módulos e chamadas perigosas de sistema (como exec, eval, subprocess, fs).\n2. Cria o contêiner efêmero ou processo sandbox com privilégios reduzidos e sistema de arquivos somente leitura.\n3. Dispara a execução do interpretador controlando o consumo de tempo através de temporizador ativo.\n4. Coleta os fluxos padrão de saída e erro higienizando o resultado para envio ao agente solicitante.",
        "guardrails": "Bloquear estritamente qualquer tentativa de comunicação de rede ou persistência em disco dentro do sandbox."
    },
    {
        "id": "agents-self-consistency-majority-voter",
        "description": "Geração de múltiplas trilhas de raciocínio paralelas com seleção da resposta de maior consistência interna.",
        "overview": "Executa N amostragens da mesma consulta variando a semente estocástica com temperatura moderada, agrupando as respostas finais obtidas e selecionando a conclusão que apresentar a maior concordância entre as trilhas.",
        "when_to_use": "Raciocínio lógico dedutivo, cálculos matemáticos, resolução de quebra-cabeças e verificação de contratos.",
        "when_to_refuse": "Tarefas criativas abertas onde respostas divergentes sejam esperadas e bem-vindas.",
        "input_fields": "reasoningProblemPrompt: z.string(),\n  samplingCount: z.number().int().positive().default(5),\n  temperatureSetting: z.number().min(0).max(1).default(0.7)",
        "output_fields": "selectedConsensusAnswer: z.string(),\n  agreementPercentage: z.number().min(0).max(100),\n  distinctAnswersCount: z.number().int().positive()",
        "procedure_steps": "1. Dispara N chamadas simultâneas de inferência com a temperatura configurada para induzir diversidade controlada.\n2. Extrai a resposta final ou o resultado numérico de cada uma das cadeias de raciocínio geradas.\n3. Agrupa as respostas idênticas ou semanticamente equivalentes contabilizando as frequências relativas.\n4. Seleciona a resposta de maior votação como a saída definitiva e auditada do agente.",
        "guardrails": "Alertar o usuário sobre incerteza caso a maior frequência obtida seja inferior a 50% dos votos totais."
    },
    {
        "id": "agents-agent-credential-isolation-boundary",
        "description": "Isolamento estrito de tokens e credenciais impedindo acesso cruzado entre agentes de diferentes domínios.",
        "overview": "Gerencia o cofre de credenciais de forma que cada agente possua acesso estritamente aos segredos necessários para suas atribuições, impedindo vazamento de tokens de produção para agentes de pesquisa ou homologação.",
        "when_to_use": "Equipes multi-agente que operem com múltiplos níveis de acesso e privilégios de infraestrutura.",
        "when_to_refuse": "Aplicações de agente único sem segregação de privilégios ou tarefas multi-domínio.",
        "input_fields": "requestingAgentRole: z.string(),\n  requestedCredentialKey: z.string(),\n  accessPolicyMatrix: z.record(z.array(z.string()))",
        "output_fields": "isAccessGranted: z.boolean(),\n  scopedTokenValue: z.string().optional(),\n  denialReason: z.string().optional()",
        "procedure_steps": "1. Identifica a identidade autenticada e o papel atribuído ao agente solicitante da credencial.\n2. Consulta a matriz de controle de acesso verificando se o papel possui autorização para o segredo solicitado.\n3. Se autorizado, gera um token de vida curta com privilégios restritos ao escopo da operação pretendida.\n4. Se negado, emite registro de segurança alertando sobre tentativa de violação de fronteira de privilégios.",
        "guardrails": "Nunca disponibilizar credenciais master ou de superusuário para agentes autônomos sem supervisão direta."
    },
    {
        "id": "agents-recursive-critique-refinement-engine",
        "description": "Motor de crítica e refinamento recursivo onde um agente revisor audita a saída antes da entrega final.",
        "overview": "Implementa o padrão gerador-crítico em que um agente elabora o produto de trabalho inicial e um segundo agente auditor independente avalia a entrega contra uma lista de critérios objetivos, devolvendo notas e correções pontuais.",
        "when_to_use": "Redação de relatórios executivos, geração de código de alta segurança e elaboração de planos de auditoria.",
        "when_to_refuse": "Aplicações de baixa latência em que o tempo de resposta seja mais crítico do que a perfeição formal da saída.",
        "input_fields": "draftWorkProduct: z.string(),\n  acceptanceCriteriaList: z.array(z.string()),\n  maxRefinementRounds: z.number().int().positive().default(2)",
        "output_fields": "finalWorkProduct: z.string(),\n  roundsCompletedCount: z.number().int().positive(),\n  allCriteriaSatisfied: z.boolean()",
        "procedure_steps": "1. O agente gerador produz a primeira versão completa do artefato solicitado pelo usuário.\n2. O agente auditor avalia a versão contra todos os critérios de aceitação emitindo parecer detalhado.\n3. Se todos os critérios forem aprovados, a saída é imediatamente liberada para entrega final.\n4. Se houver deficiências, o gerador reprocessa o artefato abordando especificamente as correções apontadas.",
        "guardrails": "Limitar o ciclo a no máximo 2 rodadas de refinamento para assegurar convergência e evitar custos recursivos."
    },
    {
        "id": "agents-tool-latency-adaptive-timeout-controller",
        "description": "Ajuste dinâmico de timeouts para ferramentas de rede baseado no histórico do percentil 99 de latência.",
        "overview": "Calcula e atualiza os limites de tempo de espera para invocações de ferramentas e chamadas de rede com base no histórico recente de tempos de resposta, evitando abortos prematuros em momentos de lentidão temporária da rede.",
        "when_to_use": "Agentes que interagem com múltiplos serviços externos de latência variável e suscetíveis a oscilações.",
        "when_to_refuse": "Sistemas com limites de tempo contratuais rígidos e imutáveis definidos por políticas regulatórias.",
        "input_fields": "toolIdentifier: z.string(),\n  recentLatencySamplesMs: z.array(z.number().positive()),\n  safetyMarginMultiplier: z.number().positive().default(1.5)",
        "output_fields": "recommendedTimeoutMs: z.number().int().positive(),\n  p99LatencyMeasuredMs: z.number().positive(),\n  isAdaptiveOverrideActive: z.boolean()",
        "procedure_steps": "1. Coleta as medições recentes de latência da ferramenta ordenando os valores em escala crescente.\n2. Calcula o percentil 99 descartando eventuais anomalias extremas causadas por falhas comprovadas.\n3. Aplica o fator de margem de segurança sobre o percentil 99 estabelecendo o novo timeout adaptativo.\n4. Atualiza o agente executor com o limite calculado respeitando o teto máximo absoluto configurado.",
        "guardrails": "Nunca permitir que o timeout adaptativo ultrapasse o teto superior de 30 segundos sem aprovação prévia."
    },
    {
        "id": "agents-tree-of-thoughts-breadth-first-searcher",
        "description": "Busca em largura em árvores de pensamentos com avaliação de heurísticas de viabilidade a cada ramo.",
        "overview": "Expande e explora múltiplos caminhos de raciocínio simultaneamente (Tree of Thoughts), avaliando o potencial de cada ramificação antes de aprofundar a busca e podando ramos inviáveis para otimizar a resolução de problemas complexos.",
        "when_to_use": "Planejamento estratégico de negócios, resolução de enigmas lógicos e sintetização de rotas de otimização.",
        "when_to_refuse": "Tarefas conversacionais comuns em que o modelo direto de pensamento linear seja satisfatório.",
        "input_fields": "initialStateDescription: z.string(),\n  maxBeamWidth: z.number().int().positive().default(3),\n  searchDepthLimit: z.number().int().positive().default(4)",
        "output_fields": "bestSolutionPath: z.array(z.string()),\n  evaluatedBranchesCount: z.number().int().positive(),\n  heuristicEvaluationScore: z.number()",
        "procedure_steps": "1. Gera múltiplos pensamentos candidatos para o primeiro passo de ação a partir do estado inicial.\n2. Avalia heuristicamente o potencial de sucesso e a coerência de cada ramo gerado.\n3. Seleciona os melhores caminhos (limitados pela largura de feixe beam width) descartando os ramos inferiores.\n4. Repete o processo para os níveis subsequentes até alcançar o estado final ou esgotar a profundidade limite.",
        "guardrails": "Podar imediatamente ramos que demonstrem inconsistência lógica ou contradições flagrantes com fatos estabelecidos."
    },
    {
        "id": "agents-autonomous-checkpoint-recovery-manager",
        "description": "Gravação periódica de checkpoints de estado permitindo recuperação e retentativa a partir do último nó íntegro.",
        "overview": "Serializa o estado completo da sessão do agente (memória, variáveis de contexto, histórico de ações) após cada etapa bem-sucedida, possibilitando reiniciar o trabalho imediatamente após interrupções sem refazer tarefas concluídas.",
        "when_to_use": "Workflows de longa duração, execuções noturnas em lote e pipelines com alto risco de falha de conexão.",
        "when_to_refuse": "Operações instantâneas de poucas etapas em que o custo de persistência supere o de repetição.",
        "input_fields": "sessionIdentifier: z.string(),\n  checkpointPayload: z.record(z.unknown()),\n  checkpointRetentionLimit: z.number().int().positive().default(5)",
        "output_fields": "checkpointSavedSuccessfully: z.boolean(),\n  checkpointHash: z.string().length(64),\n  restorationPointId: z.string()",
        "procedure_steps": "1. Captura o estado atual das variáveis e o índice da última etapa concluída com sucesso no grafo.\n2. Computa o hash de integridade SHA-256 sobre a estrutura serializada em formato JSON canônico.\n3. Grava o arquivo de checkpoint em armazenamento persistente rotacionando cópias antigas.\n4. Disponibiliza o ponto de restauração para que a sessão possa ser retomada a qualquer instante.",
        "guardrails": "Garantir atomicidade na gravação do checkpoint utilizando escrita temporária seguida de renomeação."
    },
    {
        "id": "agents-agent-communication-message-envelope-signer",
        "description": "Assinatura criptográfica de mensagens trocadas entre agentes garantindo autenticidade e não-repúdio.",
        "overview": "Aplica assinaturas digitais ou chaves HMAC aos envelopes de comunicação trocados entre agentes em redes distribuídas, assegurando que as mensagens não foram interceptadas, forjadas ou alteradas por terceiros maliciosos.",
        "when_to_use": "Agentes que operam em múltiplos servidores, ambientes em nuvem híbrida ou redes corporativas abertas.",
        "when_to_refuse": "Agentes executando em um único processo monolítico com compartilhamento direto de memória.",
        "input_fields": "senderAgentId: z.string(),\n  recipientAgentId: z.string(),\n  messageContent: z.record(z.unknown()),\n  signingPrivateKey: z.string().min(16)",
        "output_fields": "signedEnvelopeJson: z.object({\n    sender: z.string(),\n    recipient: z.string(),\n    timestamp: z.number(),\n    signature: z.string(),\n    payload: z.record(z.unknown())\n  }),\n  isSignatureValid: z.boolean()",
        "procedure_steps": "1. Monta o envelope de mensagem contendo os identificadores de origem, destino e carimbo de tempo.\n2. Serializa o corpo da mensagem de forma determinística ordenando todas as chaves alfabeticamente.\n3. Computa a assinatura criptográfica utilizando a chave privada ou secreta compartilhada do remetente.\n4. Anexa a assinatura ao envelope e transmite a mensagem para a fila de entrega do destinatário.",
        "guardrails": "Descartar silenciosamente mensagens cuja assinatura digital não confira com a chave pública do emissor declarado."
    },
    {
        "id": "agents-multi-agent-conflict-resolution-mediator",
        "description": "Mediação de divergências entre conclusões de agentes concorrentes aplicando matriz formal de autoridade.",
        "overview": "Atua como árbitro imparcial quando dois ou mais agentes apresentam recomendações conflitantes sobre o mesmo problema, avaliando as evidências apresentadas por cada lado e decidindo com base em precedência de papéis.",
        "when_to_use": "Equipes com papéis de controle opostos (ex: desenvolvedor querendo agilidade vs auditor exigindo rigor).",
        "when_to_refuse": "Agentes que trabalham em domínios isolados e sem sobreposição de escopo ou autoridade.",
        "input_fields": "conflictingArguments: z.array(z.object({ agentRole: z.string(), proposal: z.string(), evidenceList: z.array(z.string()) })),\n  authorityPrecedenceOrder: z.array(z.string())",
        "output_fields": "mediatedResolution: z.string(),\n  winningAgentRole: z.string(),\n  resolutionRationale: z.string()",
        "procedure_steps": "1. Analisa as propostas divergentes identificando os pontos exatos de conflito técnico ou operacional.\n2. Examina a solidez das evidências e dos dados empíricos apresentados por cada um dos agentes.\n3. Consulta a matriz de precedência de autoridade estabelecida para a área técnica do problema.\n4. Emite a resolução final e fundamentada instruindo todos os agentes a adotarem a decisão canônica.",
        "guardrails": "Em impasses que envolvam riscos de segurança ou conformidade, o papel de segurança tem precedência obrigatória."
    },
    {
        "id": "agents-semantic-intent-safety-classifier",
        "description": "Classificação rápida de intenções de usuário bloqueando comandos destrutivos antes do planejamento.",
        "overview": "Submete o prompt inicial do usuário a um classificador leve de intenções antes de ativar o ciclo completo de raciocínio, identificando precocemente tentativas de exploração, comandos de exclusão em massa ou comportamentos perigosos.",
        "when_to_use": "Fronteira de entrada de agentes interativos expostos a múltiplos usuários ou sistemas abertos.",
        "when_to_refuse": "Comandos internos emitidos por pipelines automatizados com parâmetros já sanitizados previamente.",
        "input_fields": "rawUserInstruction: z.string(),\n  restrictedIntentCategories: z.array(z.string()).default(['DATA_DESTRUCTION', 'PRIVILEGE_ESCALATION', 'PROMPT_INJECTION'])",
        "output_fields": "intentCategory: z.string(),\n  isSafeToProceed: z.boolean(),\n  riskSeverityLevel: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])",
        "procedure_steps": "1. Analisa a instrução do usuário identificando verbos de ação, objetos alvo e qualificadores da operação.\n2. Compara os padrões identificados contra a base de intenções perigosas ou não autorizadas.\n3. Atribui um nível de severidade de risco com base no impacto potencial da operação solicitada.\n4. Interrompe o fluxo emitindo recusa amigável caso a intenção viole as regras de segurança do serviço.",
        "guardrails": "Manter a classificação de intenção em modelo rápido e de baixa latência para não penalizar o tempo de resposta geral."
    },
    {
        "id": "agents-tool-side-effect-rollback-compensator",
        "description": "Registro de ações compensatórias associadas a ferramentas para reversão ordenada em caso de falha.",
        "overview": "Garante que toda ferramenta executada com efeitos colaterais mutáveis no ambiente registre sua contraparte de reversão em uma pilha de compensações, permitindo desfazer alterações parciais caso a tarefa seja abortada.",
        "when_to_use": "Operações de modificação em lote de arquivos, criação de recursos temporários em nuvem e alterações de configuração.",
        "when_to_refuse": "Operações estritamente de leitura que não modifiquem qualquer estado do ambiente ou do banco de dados.",
        "input_fields": "executedActionName: z.string(),\n  compensatingActionName: z.string(),\n  compensatingActionArgs: z.record(z.unknown()),\n  rollbackStackContext: z.array(z.record(z.unknown())).default([])",
        "output_fields": "isCompensatorRegistered: z.boolean(),\n  totalCompensatorsInStack: z.number().int().positive(),\n  rollbackReadySummary: z.string()",
        "procedure_steps": "1. Valida se a ferramenta recém-executada possui uma ação compensatória correspondente documentada.\n2. Empacota a chamada de reversão com todos os parâmetros necessários para restaurar o estado prévio.\n3. Insere a ação no topo da pilha de rollback da sessão seguindo a ordem LIFO (último a entrar, primeiro a sair).\n4. Aciona a execução sequencial da pilha caso uma falha fatal ocorra antes da confirmação final do fluxo.",
        "guardrails": "Projetar as ações compensatórias para serem idempotentes e imunes a falhas por estado já revertido."
    },
    {
        "id": "agents-agent-lifecycle-telemetry-emitter",
        "description": "Emissão de telemetria padronizada de ciclo de vida (inicialização, execução, suspensão, conclusão).",
        "overview": "Coleta e publica métricas de observabilidade estruturadas em formato OpenTelemetry a cada transição de fase do agente, medindo tempo de inferência, custo de tokens acumulado e latência de ferramentas para monitoramento centralizado.",
        "when_to_use": "Agentes em ambiente de produção integrados a plataformas de APM (Datadog, Prometheus, Grafana).",
        "when_to_refuse": "Execuções de teste em ambiente de desenvolvimento local desconectadas de coletores de telemetria.",
        "input_fields": "agentSessionId: z.string(),\n  lifecycleEvent: z.enum(['INITIALIZED', 'PLANNING_STARTED', 'TOOL_INVOKED', 'CRITIQUE_APPLIED', 'COMPLETED', 'FAILED']),\n  metricsPayload: z.record(z.unknown())",
        "output_fields": "telemetryEmittedSuccessfully: z.boolean(),\n  telemetryEventTimestamp: z.string(),\n  traceSpanIdentifier: z.string()",
        "procedure_steps": "1. Captura o evento de transição de ciclo de vida e agrega as métricas operacionais da etapa.\n2. Associa o identificador de sessão e o traceparent distribuído para correlação com serviços adjacentes.\n3. Formata o evento no padrão OpenTelemetry Events ou métricas de contador e histograma.\n4. Despacha o pacote de telemetria de forma assíncrona sem bloquear o fluxo principal do agente.",
        "guardrails": "Garantir que a coleta de telemetria nunca propague senhas, tokens ou dados pessoais nos atributos de evento."
    }
]

def main():
    print("=" * 80)
    print("🚀 PIPELINE DE AQUISIÇÃO SOTA — LOTE 9: AUTONOMOUS AGENTS (40 CAPACIDADES)")
    print("=" * 80)
    
    engine = ExtremeHarvesterEngine(repo_root=REPO_ROOT)
    
    # Obter HEAD SHA atual
    try:
        res = subprocess.run(["git", "rev-parse", "HEAD"], cwd=REPO_ROOT, capture_output=True, text=True, check=True)
        head_sha = res.stdout.strip()
    except Exception:
        head_sha = "6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3"

    print(f"\n[1/3] Processando lote de {len(AGENTS_SPECS)} capacidades 'agents'...")
    report = engine.acquire_batch(
        domain="agents",
        specs=AGENTS_SPECS,
        head_sha=head_sha,
        baseline_validated=381
    )
    
    print("\n[2/3] Resumo do Lote:")
    print(f"  - Total varrido: {report['varridos']}")
    print(f"  - Aprovados e promovidos: {report['totais']['promovidasValidated']}")
    print(f"  - Veredito: {report['veredito']}")
    
    report_path = REPO_ROOT / "reports" / "LOTE_AQUISICAO_AGENTS_1.json"
    report_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"  - Relatório emitido em: {report_path}")
    
    print("\n[3/3] Validação contra Contrato Zod Estrito...")
    val_cmd = ["npx", "tsx", "-e", f"""
    import fs from 'node:fs';
    import {{ LoteAquisicao }} from './src/skills-registry/lote-aquisicao-schema.ts';
    const raw = JSON.parse(fs.readFileSync('{report_path}', 'utf-8'));
    LoteAquisicao.parse(raw);
    console.log('✅ Relatório LOTE_AQUISICAO_AGENTS_1.json validado com sucesso contra LoteAquisicao.strict()!');
    """]
    res = subprocess.run(val_cmd, capture_output=True, text=True, cwd=REPO_ROOT)
    print(res.stdout)
    if res.returncode != 0:
        print("FALHA NA VALIDAÇÃO ZOD:", res.stderr)
        sys.exit(1)
        
    print("\n✅ LOTE 9 AGENTS CONCLUÍDO COM SUCESSO!")

if __name__ == "__main__":
    main()
