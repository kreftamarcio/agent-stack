---
name: instaantigravity-automation-engine
description: Motor de automação ética e crescimento para Instagram integrado nativamente ao Google Antigravity 2.0 via Meta Graph API oficial.
category: "Security & Compliance"
---

# Q1 Skill: InstaAntigravity Automation Engine

## 1. Visão Geral
Gerencia publicação, métricas analíticas e interações no Instagram em 100% de conformidade com os Termos de Serviço da Meta Graph API, empacotado como extensão de primeira classe do Google Antigravity.

## 2. Padrões de Integração
1. **Compliance com Meta Graph API Oficial:**
   - Zero web scraping não autorizado; autenticação segura via OAuth 2.0 e tokens de longa duração.
2. **Controle de Taxa & Adaptive Throttling:**
   - Respeito integral aos limites de chamadas da API do Instagram com backoff inteligente.
3. **Agendamento e Publicação Determinística:**
   - Validação de mídia, proporções de imagem/vídeo e tags antes da postagem.

## 3. Pacotes Monorepo Conectados
- [`@q1digital/instaantigravity`](packages/plugins/instaantigravity)



## Validação da skill
1. Detecção de expiração de token da Meta Graph API com renovação graciosa.
2. Cumprimento estrito dos limites diários de publicação e ações da API Meta.
3. Validação zero-trust em mídias e legendas antes de envio para a API oficial.


## Quando usar (Triggers de Ativação)
- Ative esta skill quando a tarefa envolver orquestração, auditoria ou governança de instaantigravity-automation-engine.
- Utilize em fluxos de execução autônoma onde garantias determinísticas e fail-closed forem obrigatórias.


## Regras e Contratos de Segurança (Safety & Contracts)
- Toda entrada e saída deve respeitar contratos tipados estritos (Zod/TypeScript).
- Política fail-closed: erros determinísticos cancelam o pipeline sem retry desgovernado.
