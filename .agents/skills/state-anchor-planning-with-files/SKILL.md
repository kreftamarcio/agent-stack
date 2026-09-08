---
name: state-anchor-planning-with-files
description: Ancoragem de estado persistente em disco para fluxos de trabalho longos, prevenção de context drift e garantia de transições de nós idempotentes.
license: Apache-2.0
---

## Quando Usar (Triggers de Ativação)
Ative esta habilidade quando houver:
- **Tarefas multi-etapas com mais de 3 passos planejados**
- **Refatorações ou modificações envolvendo mais de 2 arquivos no repositório**
- **Sessões de longa duração sujeitas a limite de janela de contexto ou compactação**
- **Necessidade de auditoria e reprodução determinística do progresso do agente**

## Quando NÃO Usar
- Correções pontuais e simples em um único arquivo.
- Consultas de leitura rápida ou inspeções isoladas de código.

## Entradas Obrigatórias
1. Objetivo da tarefa declarado pelo usuário ou operador.
2. Lista de arquivos alvo a serem inspecionados ou modificados.

## Procedimento Executável

### 1. Inicialização do Artefato de Estado
- Crie ou inicialize o arquivo de rastreamento no disco (`implementation_plan.md` ou `scratch/task-state.json`) antes de modificar código de produção.
- Registre: objetivo, premissas, checklist ordenado de passos e critérios de aceitação.

### 2. Atualização Atômica a Cada Passo
- Ao concluir cada passo, atualize o status no arquivo físico em disco.
- Anote a evidência observável de conclusão (ex: resultado de comando, hash SHA-256 gerado).

### 3. Recuperação de Contexto sem Deriva
- Se a sessão sofrer interrupção, timeout ou compactação de contexto, o agente deve obrigatoriamente reler o arquivo de estado em disco antes de propor ou executar qualquer nova ação.
- Proibido depender exclusivamente da memória episódica volátil.

### 4. Idempotência de Grafo
- Toda transição de estado registrada deve ser matematicamente idempotente ($H(s) = H(H(s))$), garantindo que revalidações não gerem efeitos colaterais ocultos.

## Evidências Exigidas
- Arquivo físico de estado no workspace com histórico de transições e evidências verificáveis.

## Origem e Licença
- Anthropic Research (*Building Effective Agents*) & Q1 Agent Stack.
- Licença: Apache 2.0. Atribuição preservada.
