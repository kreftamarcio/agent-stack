# ==========================================
# Q1 Trust Kernel - Secure Agent Sandbox
# Enforces AgentWall & IGX Gate Isolation
# ==========================================

# Use Chainguard distroless base for Zero-CVEs
FROM cgr.dev/chainguard/wolfi-base:latest AS builder
# Note: Add actual compilation steps here (Python/Go/Rust/Node)

FROM cgr.dev/chainguard/static:latest
# Minimal, distroless environment for Zero-Trust execution
# No shell, no package manager, non-root by default.

# Set strict environment budgets (Trust Kernel)
ENV AGENT_EXECUTION_MODE=sandbox
ENV MAX_TOKENS_BUDGET=8000
ENV NETWORK_EGRESS=restricted

# Copy execution artifacts from builder
# COPY --from=builder /app /app

# Run as non-root user for extreme isolation
USER nonroot

# Routing through IGX Gate
ENTRYPOINT ["/IGX-Gate-Binary"]
