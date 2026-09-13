# 🏛️ Q1 Agent Stack — Arquitetura de Hospedagem e Deploy em VPS/VM Free Tier

> **Documento Técnico de Engenharia e Auditoria de Infraestrutura**  
> **Custo de Operação:** **$0,00 / mês (100% Always Free perpétuo)**  
> **Arquitetura:** Híbrida Distribuída (Core Compute em VPS ARM64 + Borda e Storage no Cloudflare)

---

## 1. Veredito Técnico & Provedor Recomendado

Para suportar o **Q1 Agent Stack** (execução contínua de agentes autônomos, loops determinísticos de grafos, bridges de webhook do ClickUp/GitLab, scrapers de alta dimensionalidade e testes sem interrupção), o melhor ambiente de computação gratuita do mercado global é:

### 🏆 **1º Lugar: Oracle Cloud Infrastructure (OCI) — Always Free Tier**
* **Instância Computacional:** **Ampere A1 (ARM64)**
  * **Capacidade Gratuita:** Até **4 OCPUs** e **24 GB de Memória RAM** gratuitos para sempre.
  * **Configuração Recomendada:** 1 VM com 4 OCPUs e 24 GB de RAM (ou 2 VMs de 2 OCPUs e 12 GB de RAM para alta disponibilidade).
  * **Armazenamento:** **200 GB de NVMe Block Volume** incluídos no free tier perpétuo.
  * **Tráfego de Rede (Egress):** **10 TB por mês** gratuitos.
  * **Vantagem Competitiva:** 24 GB de RAM permitem rodar o monorepo completo, NodeJS 20+, Docker Compose, Redis persistente e modelos locais de embeddings/NLP (ex: Transformers.js / Ollama) sem sofrer OOM (*Out-Of-Memory*).

---

## 2. Comparativo Detalhado de Provedores Free Tier

| Provedor | Especificações | Custo | Tipo de Cota | Veredito para o Q1 Agent Stack |
|---|---|---|---|---|
| **Oracle Cloud (OCI)** | **4 OCPU, 24 GB RAM (Ampere ARM64)**, 200 GB NVMe | **$0/mês** | **Always Free** (Perpétuo) | 🟢 **Vencedor Absoluto (Core Compute)**: Perfeito para agentes, background tasks e compiladores. |
| **Cloudflare Free Tier** | **Workers** (100k req/dia), **R2** (10GB), **D1** (5GB), **KV** (1GB), **Tunnels** | **$0/mês** | **Always Free** (Perpétuo) | 🟢 **Vencedor da Borda (Edge Gateway)**: Já integrado e autenticado no projeto! Elimina IPs públicos expostos. |
| **Google Cloud (GCP)** | 1 VM `e2-micro` (0.25 vCPU, 1 GB RAM, 30 GB HDD) | $0/mês | Always Free (Perpétuo) | 🟡 **Secundário**: Pouca RAM para o monorepo inteiro; ideal como observador/watchdog externo. |
| **Hugging Face Spaces (Docker)** | **2 vCPU, 16 GB RAM** (Container Docker) | **$0/mês** | **Always Free (SEM CARTÃO)** | 🟢 **Melhor Opção em Nuvem Sem Cartão**: 16 GB de RAM, suporta nosso Dockerfile.production 24/7. |
| **Koyeb / Render** | 0.25 vCPU, 512 MB RAM, SSL Automático | **$0/mês** | **Always Free (SEM CARTÃO)** | 🟢 **Excelente para Webhooks**: Deploy direto via GitHub com 1 clique. |
| **Self-Hosted + Cloudflare Tunnel** | Recursos ilimitados da sua máquina atual | **$0/mês** | **100% Grátis (SEM CARTÃO)** | 🟢 **Imediato e Poderoso**: Usa o script `start_tunnel.sh` sem abrir portas de roteador. |
| **AWS Free Tier** | 1 VM `t2.micro` / `t3.micro` (1 vCPU, 1 GB RAM, 30 GB EBS) | $0/mês | **Expira em 12 meses** | 🔴 **Exige Cartão** e expira em 1 ano. |
| **Oracle Cloud (OCI)** | 4 OCPU, 24 GB RAM (Ampere ARM64) | $0/mês | Always Free | 🟡 **Exige Cartão** para validação inicial de identidade no cadastro. |

---

## 3. Topologia da Arquitetura Híbrida ("Fortaleza Distribuída")

```mermaid
flowchart TD
    subgraph Internet & Terceiros
        CU[ClickUp Webhooks]
        GL[GitLab Webhooks]
        GH[GitHub Webhooks / Actions]
    end

    subgraph Cloudflare Edge [Cloudflare Free Tier - Já Autenticado]
        CF_T[Cloudflare Zero Trust Tunnel]
        CF_R2[(Cloudflare R2 Bucket - CAS & Skills)]
        CF_KV[(Cloudflare KV / D1 - Idempotência)]
    end

    subgraph Oracle Cloud [OCI Always Free - Ampere A1 (24 GB RAM / 4 OCPU)]
        subgraph Docker Compose [Isolamento de Containers]
            APP[q1-core Node.js v20 Engine]
            REDIS[(Redis 7 AOF Idempotency Store)]
        end
    end

    CU -->|POST HTTPS| CF_T
    GL -->|POST HTTPS| CF_T
    GH -->|POST HTTPS| CF_T
    CF_T -->|Túnel Criptografado Sem Portas Abertas| APP
    APP <--->|Idempotência < 1ms| REDIS
    APP --->|Storage CAS Durável| CF_R2
    APP -.->|Sync Distribuído| CF_KV
```

---

## 4. Passo a Passo para Provisionamento na Oracle Cloud (OCI)

### Passo 1: Criação da Conta OCI
1. Acesse [cloud.oracle.com](https://cloud.oracle.com) e crie uma conta gratuita.
2. Selecione sua **Home Region** mais próxima (ex: *São Paulo (Brazil South)* ou *Ashburn (US East)*).
   *(Nota: O cartão é solicitado pela Oracle apenas para verificar identidade; selecione opções marcadas com **Always Free Eligible**).*

### Passo 2: Criar a Instância Ampere A1
1. No console OCI, vá em: **Compute > Instances > Create Instance**.
2. **Nome:** `q1-agent-stack-vm`
3. **Image and Shape:**
   * Clique em **Change Image**: Selecione **Ubuntu 24.04 LTS** (ou Oracle Linux 9).
   * Clique em **Change Shape**: Selecione **Ampere (ARM Processor)** > **VM.Standard.A1.Flex**.
   * Configure os recursos:
     * **OCPUs:** `4`
     * **Memory:** `24 GB`
4. **Networking:**
   * Selecione a VCN padrão.
5. **Add SSH Keys:**
   * Gere ou faça upload da sua chave pública SSH (`id_rsa.pub` ou `id_ed25519.pub`).
6. **Boot Volume:**
   * Marque tamanho de **100 GB** ou **150 GB** (até 200 GB é 100% grátis).
7. Clique em **Create**. Em 60 segundos a VM estará no ar!

---

## 5. Deploy Automatizado na VM

Conecte-se via SSH na VM recém-criada:
```bash
ssh ubuntu@IP_PUBLICO_DA_VM
```

Execute o pipeline de deploy autônomo com um único script:
```bash
# 1. Clone o repositório
git clone https://github.com/kreftamarcio/q1-agent-stack.git
cd q1-agent-stack

# 2. Execute o script de provisionamento automatizado
./scripts/deploy-free-tier.sh
```

O script cuidará automaticamente de:
- Instalação do Docker Engine e Docker Compose para arquitetura ARM64.
- Preparação de volumes persistentes para dados e cache do CAS.
- Inicialização dos containers `q1-core` e `redis-idempotency`.

---

## 6. Configuração da Borda com a Conta Cloudflare Free (Sem Portas Abertas)

Como a conta Cloudflare Free já está autenticada no nosso projeto (`d71bdc438a8135e1b2663c0efc3ca402`), a exposição para receber webhooks do ClickUp e GitLab é feita via **Cloudflare Tunnel**, dispensando a abertura de portas `80/443` no firewall da VPS!

### Criar o Túnel:
Na VM Oracle:
```bash
# Baixar o cliente cloudflared (ARM64)
curl -L --output cloudflared.deb https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-arm64.deb
sudo dpkg -i cloudflared.deb

# Autenticar na conta Cloudflare
cloudflared tunnel login

# Criar o túnel para o agente
cloudflared tunnel create q1-agent-tunnel

# Roteia tráfego para a aplicação local na porta 3000
cloudflared tunnel route dns q1-agent-tunnel webhook.seudominio.com

# Iniciar o túnel como serviço de sistema
sudo cloudflared service install SEU_TOKEN_DO_TUNNEL
```

### Configurar Webhooks no ClickUp e GitLab:
- **URL do Webhook no ClickUp:** `https://webhook.seudominio.com/api/webhooks/clickup`
- **URL do Webhook no GitLab:** `https://webhook.seudominio.com/api/webhooks/gitlab`

---

## 7. Monitoramento, Resiliência e Prevenção de Desligamento da VM

> [!TIP]
> **Política de Ociosidade da Oracle Cloud:**
> A Oracle notifica instâncias Always Free se a utilização média de CPU ficar abaixo de 20% por 7 dias consecutivos.  
> Como o **Q1 Agent Stack** executa loops de colheita periódica (*harvester crons*), auditorias de código e verificações de saúde, o uso da CPU se mantém ativo de forma legítima, mantendo a instância ativa perpetuamente sem riscos de suspensão.

### Comandos de Operação:
```bash
# Verificar status dos containers
docker compose ps

# Visualizar logs em tempo real
docker compose logs -f q1-core

# Reiniciar o stack com novas alterações
docker compose restart

# Rodar verificação de testes dentro do container
docker compose exec q1-core npm test
```

---

## 8. Guia Prático: Como Rodar 100% Grátis SEM CARTÃO DE CRÉDITO

Se você **não possui cartão de crédito**, aqui estão as 3 melhores formas de rodar o Q1 Agent Stack imediatamente com zero burocracia:

### 🌟 Alternativa 1: Hugging Face Spaces (16 GB de RAM Docker — 100% Sem Cartão)
O **Hugging Face** permite rodar containers Docker gratuitamente com **16 GB de Memória RAM e 2 vCPUs**, sem solicitar nenhum cartão de crédito!
1. Crie uma conta gratuita em [huggingface.co](https://huggingface.co) (login via GitHub ou e-mail).
2. Vá em **New Space** > Selecione **Space SDK: Docker** (Blank).
3. Conecte ao seu repositório GitHub ou faça o push dos arquivos.
4. O Hugging Face construirá o container usando o nosso `Dockerfile.production` e gerará uma URL pública HTTPS automática (ex: `https://seu-usuario-q1-agent.hf.space`).
5. Cole as variáveis do `.env` na aba **Settings > Variables and secrets**.

### ⚡ Alternativa 2: Cloudflare Workers (Borda Serverless — Já Ativo!)
Para o gateway de webhooks (ClickUp, GitLab, GitHub):
- O Worker `q1-gitlab-clickup-bridge` **já foi publicado com sucesso** na sua conta Cloudflare Free!
- A Cloudflare **NÃO exige cartão** para Workers gratuitos (até 100.000 requisições/dia).
- O KV de Idempotência `Q1_IDEMPOTENCY` também já está ativo na sua conta sem cartão.

### 🏠 Alternativa 3: Self-Hosted na sua Máquina Linux com Cloudflare Tunnel (Zero Custo)
Você pode rodar os agentes direto no seu computador atual (`/home/marcio/`) e usar o Cloudflare Tunnel para expor os webhooks para a internet sem abrir nenhuma porta no roteador:
```bash
# Iniciar o gateway com túnel público automático trycloudflare (sem cartão, sem cadastro):
./start_tunnel.sh
```
O script gera na hora uma URL pública HTTPS segura (ex: `https://random-words.trycloudflare.com`) que aponta diretamente para o seu stack local!

