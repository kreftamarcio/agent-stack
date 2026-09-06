## 🎯 Objetivo

<!-- Descreva o que este MR faz e por quê. Vincule a issue relacionada: Closes #NNN -->

## 📦 Módulos afetados

<!-- Liste os pacotes @q1digital/* impactados (ex.: packages/agents/swarm-coordinator) -->

## ✅ Checklist

- [ ] Contratos Zod de I/O validados (`AgentStateSchema`, `GraphNodeContractSchema` quando aplicável)
- [ ] `npm run typecheck` passa localmente
- [ ] `npm test` passa localmente
- [ ] Sem loops infinitos: limites de tentativa (`max_attempts: 3`) e circuit breakers respeitados
- [ ] Documentação atualizada (README do pacote, ADRs, `PACKAGES_MANIFEST.md`)
- [ ] Sem segredos ou credenciais no diff

## 🔍 Como testar

<!-- Passos para o revisor validar a mudança -->

## 📸 Evidências (opcional)

<!-- Logs, screenshots ou saídas de eval/benchmark -->
