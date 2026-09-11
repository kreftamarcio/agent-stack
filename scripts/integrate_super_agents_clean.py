#!/usr/bin/env python3
import os
import json

skills_to_create = [
    {
        'id': 'clickup-duplicate-detector',
        'name': 'ClickUp Duplicate Detector',
        'domain': 'automation',
        'description': 'Identificação semântica e resolução determinística de tarefas redundantes no ClickUp Brain antes de consumirem tempo da equipe.',
        'content': """---
name: clickup-duplicate-detector
description: Identificação semântica e resolução determinística de tarefas redundantes no ClickUp Brain antes de consumirem tempo da equipe.
---

# 🤖 Q1 Skill: ClickUp Duplicate Detector

> **Origem:** ClickUp University — ClickUp Super Agents (Agents for Triaging)  
> **Objetivo:** Detectar duplicidades em tempo real em listas e backlogs, relacionando tarefas e evitando retrabalho.

## Quando Usar (Triggers de Ativação)
- Ative sempre que uma nova tarefa for criada ou alterada na Lista de Triagem ou Backlog.
- Ative ao importar listas de tarefas ou tickets em lote para desduplicação semântica.
- Ative quando um usuário relatar suspeita de tarefas repetidas no espaço de trabalho.

## Quando NÃO Usar
- Não use em tarefas marcadas explicitamente como recorrentes (Daily, Sprint Review).
- Não use quando a lista for de histórico arquivado.

## Procedimento de Execução (Idempotente)
1. **Extração de Vetor Semântico:** Extrair título, descrição e tags da nova tarefa.
2. **Busca na Lista:** Executar consulta no ClickUp Brain nas tarefas abertas nos últimos 30 dias na mesma pasta/espaço.
3. **Cálculo de Similaridade:** Comparar escopo, objetivo e componentes técnicos. Se a similaridade for superior a 80%:
   - Marcar a nova tarefa como duplicada.
   - Criar relação de link `relates_to` ou `waiting_on` com a tarefa canônica original.
   - Postar comentário formal citando a URL da tarefa original e solicitando confirmação humana.
4. Se similaridade < 80%, liberar tarefa para o nó seguinte (Missing Info Check).

## Contratos Zod & Circuit Breakers
```typescript
import { z } from "zod";

export const DuplicateCheckInputSchema = z.object({
  taskId: z.string(),
  taskTitle: z.string().min(3),
  taskDescription: z.string(),
  listId: z.string(),
});

export const DuplicateCheckOutputSchema = z.object({
  isDuplicate: z.boolean(),
  canonicalTaskId: z.string().optional(),
  similarityScore: z.number().min(0).max(1),
  reasoning: z.string(),
  actionTaken: z.enum(["LINKED_AND_COMMENTED", "PASSED_TO_NEXT_NODE"]),
});
```
- **Circuit Breaker:** Max 50 tarefas avaliadas por lote; se o modelo retornar escore ambíguo (0.75-0.82), não fechar a tarefa, apenas criar link sugestivo sem alterar status.
"""
    },
    {
        'id': 'clickup-missing-info-notifier',
        'name': 'ClickUp Missing Info Notifier',
        'domain': 'quality',
        'description': 'Auditoria de Definition of Ready (DoR) e notificação automatizada de campos e contextos ausentes em tarefas no ClickUp Brain.',
        'content': """---
name: clickup-missing-info-notifier
description: Auditoria de Definition of Ready (DoR) e notificação automatizada de campos e contextos ausentes em tarefas no ClickUp Brain.
---

# 🛡️ Q1 Skill: ClickUp Missing Info Notifier

> **Origem:** ClickUp University — ClickUp Super Agents (Agents for Triaging)  
> **Objetivo:** Auditar se a tarefa possui todos os dados necessários antes de entrar na fila de desenvolvimento.

## Quando Usar (Triggers de Ativação)
- Ative sempre que uma tarefa for movida para o status "To Do", "Ready for Dev" ou "Sprint Backlog".
- Ative quando um ticket de suporte técnico for aberto sem anexos, logs ou passos de reprodução.
- Ative em triagens automáticas de requisitos de produto.

## Quando NÃO Usar
- Não use em tarefas de rascunho pessoal ou notas individuais.
- Não use em reuniões rápidas ou checklists informais.

## Procedimento de Execução (Idempotente)
1. **Auditoria de Critérios Mínimos:**
   - Para Bugs: Passos para reproduzir, comportamento esperado, comportamento atual, ambiente/logs.
   - Para Features: Critérios de aceitação, persona de usuário, contexto de negócio.
2. **Avaliação de Faltas:** Se faltar qualquer informação crítica:
   - Bloquear a transição para "In Progress".
   - Aplicar tag `needs-info`.
   - Adicionar comentário marcando o criador da tarefa com checklist específico do que precisa ser preenchido.
3. Se todos os critérios forem atendidos, remover tag `needs-info` e passar para atribuição.

## Contratos Zod & Circuit Breakers
```typescript
import { z } from "zod";

export const MissingInfoSchema = z.object({
  taskId: z.string(),
  taskType: z.enum(["BUG", "FEATURE", "TASK"]),
  checklistStatus: z.object({
    hasReproSteps: z.boolean(),
    hasExpectedBehavior: z.boolean(),
    hasEnvironmentOrLogs: z.boolean(),
    hasAcceptanceCriteria: z.boolean(),
  }),
  isReady: z.boolean(),
  missingFields: z.array(z.string()),
  commentDraft: z.string().optional(),
});
```
- **Circuit Breaker:** Limite de 2 notificações automáticas para não causar spam; após 2 tentativas sem resposta, escalar para o Team Lead.
"""
    },
    {
        'id': 'clickup-assignment-recommender',
        'name': 'ClickUp Assignment Recommender',
        'domain': 'automation',
        'description': 'Recomendação determinística de atribuição de tarefas no ClickUp baseada em carga horária (workload) e especialidade técnica.',
        'content': """---
name: clickup-assignment-recommender
description: Recomendação determinística de atribuição de tarefas no ClickUp baseada em carga horária (workload) e especialidade técnica.
---

# 👥 Q1 Skill: ClickUp Assignment Recommender

> **Origem:** ClickUp University — ClickUp Super Agents (Agents for Triaging)  
> **Objetivo:** Analisar a carga horária e a especialidade técnica do time para atribuir a tarefa ao membro mais apto.

## Quando Usar (Triggers de Ativação)
- Ative sempre que uma nova tarefa estiver no estado triado sem responsável atribuído.
- Ative durante o planejamento de sprint para balancear a alocação de pontos de história.
- Ative ao redistribuir tarefas de membros sobrecarregados (>85% de ocupação).

## Quando NÃO Usar
- Não use quando o responsável já foi explicitamente definido pelo Tech Lead.
- Não use em tarefas confidenciais com restrição nominativa de acesso.

## Procedimento de Execução (Idempotente)
1. **Extração de Requisitos Técnicos:** Identificar a stack (ex.: TypeScript, Next.js, n8n, SQL).
2. **Consulta de Capacidade:** Ler o painel de Workload da semana corrente do time no ClickUp.
3. **Mapeamento de Histórico:** Verificar quais membros resolveram tarefas com tags similares nos últimos 60 dias.
4. **Decisão:** Recomendar o membro que combina competência técnica e carga horária disponível (< 80% de ocupação).

## Contratos Zod & Circuit Breakers
```typescript
import { z } from "zod";

export const AssigneeRecommendationSchema = z.object({
  taskId: z.string(),
  recommendedAssigneeId: z.string(),
  recommendedAssigneeName: z.string(),
  confidence: z.number().min(0).max(1),
  metrics: z.object({
    currentWorkloadHours: z.number(),
    capacityLimitHours: z.number(),
    domainAffinityScore: z.number(),
  }),
  assignmentMode: z.enum(["AUTO_ASSIGN", "SUGGEST_IN_COMMENT"]),
});
```
- **Circuit Breaker:** Não auto-atribuir se houver empate técnico (< 5% de diferença de score); nesse caso, registrar comentário com os 2 candidatos recomendados.
"""
    },
    {
        'id': 'clickup-project-intake-decomposition',
        'name': 'ClickUp Project Intake & Decomposition',
        'domain': 'agents',
        'description': 'Decomposição hierárquica e topológica de briefings e projetos em épicos, tarefas atômicas e critérios de aceitação no ClickUp.',
        'content': """---
name: clickup-project-intake-decomposition
description: Decomposição hierárquica e topológica de briefings e projetos em épicos, tarefas atômicas e critérios de aceitação no ClickUp.
---

# 🏗️ Q1 Skill: ClickUp Project Intake & Decomposition

> **Origem:** ClickUp University — ClickUp Super Agents (Agents for Project Management)  
> **Objetivo:** Converter requisitos em bruto recebidos em formulários ou docs em uma árvore hierárquica completa de tarefas e subtarefas.

## Quando Usar (Triggers de Ativação)
- Ative sempre que um novo briefing for submetido via ClickUp Form, Doc ou e-mail de cliente.
- Ative no início de novos projetos para decomposição de épicos em tarefas atômicas executáveis (2h a 8h).
- Ative quando um escopo precisar ser fatiado com dependências de grafo estritas.

## Quando NÃO Usar
- Não use para micro-alterações ou correções pontuais de bugs de 1 linha.
- Não use sem objetivos de entrega claramente demarcados.

## Procedimento de Execução (Idempotente)
1. **Validação do Escopo:** Verificar objetivos, restrições e entregáveis principais.
2. **Decomposição Topológica:**
   - Criar Épico ou Lista dedicada.
   - Gerar tarefas atômicas (duração estimada entre 2h e 8h cada).
   - Definir critérios de aceitação específicos para cada subtarefa.
3. **Mapeamento de Dependências:** Configurar relações `blocking` e `waiting_on` para garantir ordem estrita de execução.

## Contratos Zod & Circuit Breakers
```typescript
import { z } from "zod";

export const ProjectDecompositionSchema = z.object({
  projectName: z.string(),
  epicId: z.string(),
  tasks: z.array(
    z.object({
      title: z.string(),
      description: z.string(),
      estimatedHours: z.number().max(16),
      dependencies: z.array(z.string()).default([]),
      acceptanceCriteria: z.array(z.string()).min(1),
    })
  ).min(1).max(30),
});
```
- **Circuit Breaker:** Proibição de gerar árvores com mais de 3 níveis de profundidade (evita explosão combinatorial no grafo).
"""
    },
    {
        'id': 'clickup-critical-path-resolver',
        'name': 'ClickUp Critical Path Resolver',
        'domain': 'automation',
        'description': 'Detecção de dependências circulares e cálculo determinístico do caminho crítico em grafos de tarefas no ClickUp.',
        'content': """---
name: clickup-critical-path-resolver
description: Detecção de dependências circulares e cálculo determinístico do caminho crítico em grafos de tarefas no ClickUp.
---

# ⚡ Q1 Skill: ClickUp Critical Path Resolver

> **Origem:** ClickUp University — ClickUp Super Agents (Agents for Project Management)  
> **Objetivo:** Resolver conflitos de cronograma, detectar dependências circulares e otimizar o caminho crítico.

## Quando Usar (Triggers de Ativação)
- Ative sempre que datas de entrega ou marcos (milestones) forem alterados em um projeto.
- Ative quando novas dependências forem vinculadas a tarefas já existentes.
- Ative ao detectar potenciais atrasos em cascata na esteira de desenvolvimento.

## Quando NÃO Usar
- Não use em tarefas isoladas sem nenhuma relação de dependência declarada.
- Não use em fluxos exclusivamente kanban sem datas-limite.

## Procedimento de Execução (Idempotente)
1. **Construção do Grafo Acíclico Dirigido (DAG):** Mapear todas as tarefas e seus nós de dependência.
2. **Validação de Ciclos:** Executar algoritmo de ordenação topológica. Se for detectado ciclo infinito A -> B -> A, emitir alerta de erro impeditivo.
3. **Cálculo do Caminho Crítico:** Calcular o caminho mais longo de tarefas interdependentes que dita a data final do projeto.
4. **Notificação de Riscos:** Se o caminho crítico ultrapassar a data limite (Milestone Due Date), destacar os gargalos no chat do projeto.

## Contratos Zod & Circuit Breakers
```typescript
import { z } from "zod";

export const CriticalPathInputSchema = z.object({
  projectId: z.string(),
  milestoneDueDate: z.string().datetime(),
  taskIds: z.array(z.string()).min(2),
});

export const CriticalPathOutputSchema = z.object({
  hasCycles: z.boolean(),
  criticalPathTaskIds: z.array(z.string()),
  estimatedCompletionDate: z.string().datetime(),
  slaBreachRisk: z.enum(["LOW", "MEDIUM", "CRITICAL"]),
  cycleDescription: z.string().optional(),
});
```
- **Circuit Breaker:** Interromper imediatamente e alertar administradores se um ciclo circular for detectado, revertendo a última dependência adicionada.
"""
    },
    {
        'id': 'clickup-deadline-tracker-sla',
        'name': 'ClickUp Deadline Tracker & SLA Escalator',
        'domain': 'automation',
        'description': 'Varredura ativa e preditiva de prazos de entrega e escalonamento determinístico de violações de SLA no ClickUp.',
        'content': """---
name: clickup-deadline-tracker-sla
description: Varredura ativa e preditiva de prazos de entrega e escalonamento determinístico de violações de SLA no ClickUp.
---

# ⏱️ Q1 Skill: ClickUp Deadline Tracker & SLA Escalator

> **Origem:** ClickUp University — ClickUp Super Agents (Agents for Scheduling)  
> **Objetivo:** Prever atrasos antes que ocorram e notificar os responsáveis preventivamente.

## Quando Usar (Triggers de Ativação)
- Ative em execuções agendadas (cron diário matinal às 08:00).
- Ative ao identificar tarefas críticas com prazo de entrega nas próximas 48 horas.
- Ative em quadros operacionais de suporte ou incidentes com SLA contratual.

## Quando NÃO Usar
- Não use em tarefas com status "Closed" ou "Done".
- Não use em itens do backlog sem prazo definido.

## Procedimento de Execução (Idempotente)
1. **Varredura Ativa:** Buscar tarefas com prazo nas próximas 48 horas cujo status ainda seja "Not Started" ou "In Progress" com progresso inferior a 50%.
2. **Verificação de Impedimentos:** Checar se a tarefa tem dependências não resolvidas (`waiting_on`).
3. **Cálculo do Índice de Risco de SLA:**
   - Baixo: Em andamento, sem dependências bloqueantes.
   - Médio: Prazo em 24h com tarefas precedentes abertas.
   - Crítico: Prazo no mesmo dia e sem atividade recente no log.
4. **Ação:** Atualizar o campo customizado `Risco de Prazo` para `CRÍTICO` e notificar o responsável via ClickUp Chat.

## Contratos Zod & Circuit Breakers
```typescript
import { z } from "zod";

export const SlaTrackerInputSchema = z.object({
  workspaceId: z.string(),
  horizonHours: z.number().default(48),
});

export const SlaTaskAlertSchema = z.object({
  taskId: z.string(),
  assigneeId: z.string().optional(),
  dueDate: z.string().datetime(),
  riskLevel: z.enum(["LOW", "MEDIUM", "CRITICAL"]),
  escalatedToLead: z.boolean(),
  actionTaken: z.string(),
});
```
- **Circuit Breaker:** Não reenviar alertas para a mesma tarefa dentro de uma janela de 6 horas para evitar saturação de mensagens.
"""
    },
    {
        'id': 'clickup-meeting-manager-action-items',
        'name': 'ClickUp Meeting Manager & Action Items Extractor',
        'domain': 'automation',
        'description': 'Extração estruturada de itens de ação, donos e prazos a partir de notas de reuniões, Docs e ClickUp Clips.',
        'content': """---
name: clickup-meeting-manager-action-items
description: Extração estruturada de itens de ação, donos e prazos a partir de notas de reuniões, Docs e ClickUp Clips.
---

# 🎙️ Q1 Skill: ClickUp Meeting Manager & Action Items Extractor

> **Origem:** ClickUp University — ClickUp Super Agents (Agents for Scheduling)  
> **Objetivo:** Extrair tarefas acionáveis com responsáveis e prazos a partir de notas de reunião ou ClickUp Clips.

## Quando Usar (Triggers de Ativação)
- Ative sempre que um novo ClickUp Clip de reunião for finalizado e transcrito.
- Ative quando um documento receber a tag `#meeting-notes` ou for inserido na pasta de atas.
- Ative para gerar tarefas acionáveis a partir de reuniões 1:1, dailies ou alinhamentos de sprint.

## Quando NÃO Usar
- Não use em gravações de webinars de treinamento sem compromissos de equipe.
- Não use em mensagens informais de chat que não configuram reunião.

## Procedimento de Execução (Idempotente)
1. **Ingestão da Transcrição:** Ler a transcrição do Clip ou o conteúdo do documento de ata.
2. **Isolamento de Compromissos:** Filtrar declarações que contenham promessas de entrega explícitas ("Vou enviar X até amanhã", "Fulano precisa revisar Y").
3. **Criação Estruturada:**
   - Criar tarefas individuais diretamente na Lista do projeto relevante.
   - Atribuir o responsável correspondente mencionado no áudio/texto.
   - Configurar o Due Date baseado na menção temporal relativa ("próxima segunda", "fim do dia").
4. **Recap no Doc:** Anexar tabela com resumo das decisões e links das tarefas geradas no final da ata da reunião.

## Contratos Zod & Circuit Breakers
```typescript
import { z } from "zod";

export const ActionItemSchema = z.object({
  description: z.string().min(5),
  ownerName: z.string(),
  relativeDueDateText: z.string().optional(),
  resolvedDueDate: z.string().datetime().optional(),
  targetListId: z.string(),
});

export const MeetingExtractionResultSchema = z.object({
  sourceDocumentId: z.string(),
  actionItemsCreated: z.array(ActionItemSchema),
  decisionsSummary: z.array(z.string()),
});
```
- **Circuit Breaker:** Requer confirmação humana para criação de tarefas se o identificador do responsável for ambíguo (múltiplos membros com mesmo nome).
"""
    },
    {
        'id': 'clickup-customer-update-email-drafter',
        'name': 'ClickUp Customer Update Email Drafter',
        'domain': 'context',
        'description': 'Consolidação quinzenal de entregas técnicas e redação assistida de comunicados executivos de progresso para clientes.',
        'content': """---
name: clickup-customer-update-email-drafter
description: Consolidação quinzenal de entregas técnicas e redação assistida de comunicados executivos de progresso para clientes.
---

# ✉️ Q1 Skill: ClickUp Customer Update Email Drafter

> **Origem:** ClickUp University — ClickUp Super Agents (Agents for Emailing)  
> **Objetivo:** Consolidar entregas técnicas da sprint e redigir um e-mail de atualização claro e sem jargões para clientes.

## Quando Usar (Triggers de Ativação)
- Ative na conclusão de cada sprint ou milestone voltado a clientes externos.
- Ative quando solicitado envio de relatório periódico de status de projeto.
- Ative para gerar rascunho executivo de progresso para stakeholders.

## Quando NÃO Usar
- Não use para comunicação de incidentes de segurança críticos (que exigem protocolo jurídico manual).
- Não use sem que haja tarefas marcadas como concluídas ou entregues no período.

## Procedimento de Execução (Idempotente)
1. **Coleta de Fatos Verificados:** Buscar tarefas movidas para "Closed" ou "Deployed" associadas ao cliente na última quinzena.
2. **Filtro Anti-Jargão:** Converter termos técnicos internos (ex.: "refactor do middleware JWT") em valor de negócio (ex.: "otimização da segurança e estabilidade no login de usuários").
3. **Geração da Mensagem:** Estruturar o e-mail em 3 seções:
   - *O que entregamos nos últimos 15 dias*
   - *No que estamos trabalhando agora*
   - *Próximas decisões / Validações necessárias do cliente*
4. **Draft Seguro:** Salvar como rascunho de e-mail na tarefa principal do cliente (nunca enviar sem confirmação humana).

## Contratos Zod & Circuit Breakers
```typescript
import { z } from "zod";

export const CustomerEmailDraftInputSchema = z.object({
  clientName: z.string(),
  timeframeDays: z.number().default(15),
  completedTaskIds: z.array(z.string()),
});

export const CustomerEmailDraftOutputSchema = z.object({
  subjectLine: z.string(),
  executiveSummary: z.string(),
  deliveries: z.array(z.string()),
  inProgress: z.array(z.string()),
  clientActionItems: z.array(z.string()),
  draftSavedInTaskId: z.string(),
});
```
- **Circuit Breaker:** Bloqueio fail-closed de envio automático: a skill gera EXCLUSIVAMENTE rascunho e nunca dispara e-mails diretamente via SMTP/API sem clique humano.
"""
    },
    {
        'id': 'clickup-sprint-executive-report-writer',
        'name': 'ClickUp Sprint Executive Report Writer',
        'domain': 'context',
        'description': 'Geração automatizada de relatórios executivos de encerramento de sprint, métricas de vazão (cycle time) e DORA no ClickUp.',
        'content': """---
name: clickup-sprint-executive-report-writer
description: Geração automatizada de relatórios executivos de encerramento de sprint, métricas de vazão (cycle time) e DORA no ClickUp.
---

# 📊 Q1 Skill: ClickUp Sprint Executive Report Writer

> **Origem:** ClickUp University — ClickUp Super Agents (Agents for Project Management)  
> **Objetivo:** Gerar relatório executivo instantâneo de desempenho e entrega de sprint para lideranças.

## Quando Usar (Triggers de Ativação)
- Ative sempre que uma Sprint for movida para o status "Closed" ou "Archived".
- Ative em reuniões de retrospectiva de engenharia para apresentação de métricas.
- Ative quando a diretoria solicitar sumário de produtividade e entrega por squad.

## Quando NÃO Usar
- Não use em sprints que ainda estejam ativas no meio do ciclo.
- Não use em listas não estruturadas que não sigam o modelo de Sprint.

## Procedimento de Execução (Idempotente)
1. **Agregação de Métricas:**
   - Pontos/Horas planejados vs. Pontos/Horas entregues (Taxa de Conclusão).
   - Tarefas com escopo adicionado no meio da sprint (Scope Creep).
   - Bloqueios recorrentes e tempo médio de resolução (Cycle Time).
2. **Síntese Executiva:** Gerar Doc oficial da Sprint com sumário executivo de 1 página e gráfico de distribuição de esforço.
3. **Distribuição:** Publicar resumo no ClickUp Chat da liderança com link direto para o relatório analítico detalhado.

## Contratos Zod & Circuit Breakers
```typescript
import { z } from "zod";

export const SprintReportInputSchema = z.object({
  sprintId: z.string(),
  sprintName: z.string(),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
});

export const SprintReportOutputSchema = z.object({
  completionRatePercent: z.number().min(0).max(100),
  plannedPoints: z.number(),
  deliveredPoints: z.number(),
  scopeCreepCount: z.number(),
  averageCycleTimeHours: z.number(),
  executiveSummaryText: z.string(),
  createdDocUrl: z.string().url(),
});
```
- **Circuit Breaker:** Relatório marcado como preliminar se mais de 10% das tarefas da sprint estiverem com status indeterminado ou sem pontos estimados.
"""
    },
    {
        'id': 'clickup-brain-security-gatekeeper',
        'name': 'ClickUp Brain Security Gatekeeper',
        'domain': 'security',
        'description': 'Guardas de menor privilégio, filtragem de dados sensíveis (PII/Tokens) e auditoria criptográfica de acessos ao ClickUp Brain.',
        'content': """---
name: clickup-brain-security-gatekeeper
description: Guardas de menor privilégio, filtragem de dados sensíveis (PII/Tokens) e auditoria criptográfica de acessos ao ClickUp Brain.
---

# 🔒 Q1 Skill: ClickUp Brain Security Gatekeeper

> **Origem:** ClickUp University — AI Agents Enablement Series (Agent Security, Permissions, and Privacy)  
> **Objetivo:** Garantir que o ClickUp Brain e os Super Agents operem sob princípio do menor privilégio e não vazem dados sensíveis entre workspaces.

## Quando Usar (Triggers de Ativação)
- Ative em todas as consultas ao ClickUp Brain ou chamadas de ferramentas por agentes autônomos.
- Ative ao processar dados de pastas restritas (RH, Contabilidade, Finanças, Contratos).
- Ative em pipelines de extração e publicação de documentos públicos ou compartilhados.

## Quando NÃO Usar
- Não desative em hipótese alguma: esta skill opera como interceptor de segurança global obrigatório.

## Procedimento de Execução (Idempotente)
1. **Inspeção de Contexto do Usuário:** Validar a role e permissões do usuário que disparou a requisição antes de consultar fontes de dados.
2. **Filtragem de Espaços Restritos:** Excluir explicitamente Espaços e Listas privadas de RH, Financeiro ou Contratos a menos que o solicitante tenha acesso nominal.
3. **Sanitização de Saída:** Auditar o texto gerado para garantir que tokens de API, senhas ou dados sensíveis (PII) não sejam exibidos.
4. **Log de Auditoria:** Registrar em log imutável: timestamp, agentId, userId, toolsCalled, resourcesAccessed.

## Contratos Zod & Circuit Breakers
```typescript
import { z } from "zod";

export const SecurityGatekeeperSchema = z.object({
  requesterUserId: z.string(),
  workspaceId: z.string(),
  accessibleFolderIds: z.array(z.string()),
  containsPIIOrSecrets: z.boolean(),
  isAuthorized: z.boolean(),
  violationReason: z.string().optional(),
});
```
- **Circuit Breaker:** Bloqueio imediato (Fail-Closed) e emissão de alerta se qualquer chave privada, bearer token ou dado sensível for detectado no payload de resposta.
"""
    }
]

repo = '/home/marcio/.gemini/antigravity-ide/scratch/q1-agent-stack'

for item in skills_to_create:
    sid = item['id']
    d1 = os.path.join(repo, 'skills/q1-agent-stack/modules', sid)
    d2 = os.path.join(repo, '.agents/skills/q1-agent-stack/modules', sid)
    os.makedirs(d1, exist_ok=True)
    os.makedirs(d2, exist_ok=True)
    with open(os.path.join(d1, 'SKILL.md'), 'w') as f:
        f.write(item['content'])
    with open(os.path.join(d2, 'SKILL.md'), 'w') as f:
        f.write(item['content'])
    print(f'Created clean {sid}')
