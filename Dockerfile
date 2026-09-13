# ==============================================================================
# Q1 Agent Stack — Dockerfile Oficial para Hugging Face Spaces & VPS Free Tier
# Compatível com Hugging Face Spaces (UID 1000, Porta 7860) e Docker Compose
# ==============================================================================

FROM node:20-bookworm-slim AS builder
WORKDIR /app

# Instala ferramentas essenciais de build
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    python3 \
    make \
    g++ \
    git \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Instala dependências
COPY package.json package-lock.json ./
RUN npm ci --include=dev

# Copia todo o código-fonte
COPY . .

# ==============================================================================
# Runner de Produção
# ==============================================================================
FROM node:20-bookworm-slim AS runner
WORKDIR /app

# Configuração de usuário não-root compatível com Hugging Face Spaces (UID 1000)
RUN useradd -m -u 1000 user
ENV HOME=/home/user \
    PATH=/home/user/.local/bin:$PATH \
    NODE_ENV=production \
    PORT=7860

# Copia arquivos do builder com as permissões corretas
COPY --from=builder --chown=user:user /app /app

# Cria diretórios de cache e dados para o usuário 1000
RUN mkdir -p /app/data /app/.cache /home/user/.cache && \
    chown -R user:user /app /home/user

USER user

EXPOSE 7860

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD curl -f http://localhost:7860/api/health || exit 1

CMD ["npx", "tsx", "src/server.ts"]
