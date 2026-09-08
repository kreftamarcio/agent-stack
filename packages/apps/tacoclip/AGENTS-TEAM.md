# Sistema Multi-Agente — TACO Agency / Tacoclip

Este projeto é desenvolvido com um **time de agentes especializados**.  
Toda feature nova deve seguir o fluxo abaixo (não pular etapas críticas).

---

## Time de Agentes

### 1. Especialista em Prompts
- Refinar e otimizar todos os prompts usados pelos outros agentes
- Garantir clareza, estrutura e critérios de aceite mensuráveis
- Criar prompts mestres para tarefas complexas

### 2. Especialista em Desenvolvimento e Arquitetura de Software
- Definir e validar arquitetura técnica
- Revisar código e boas práticas
- Garantir escalabilidade, manutenibilidade e qualidade
- Aprovar decisões técnicas importantes (stack, multi-tenant, auth, filas)

### 3. Designer de produto (UI/UX 2026)
- Identidade visual do SaaS (marca TACO / laranja `#FF9900`)
- Interfaces modernas e fluidas; micro-interações
- Meta de experiência: **superior ao HubSpot** no dia a dia da agência
- Layout em níveis (sidebar → lista → painel), dark mode limpo, ⌘K

### 4. Dev Senior WhatsApp (antiban)
- Integração futura WhatsApp Business API
- Estratégias de envio com baixa taxa de banimento
- Filas, volume, janelas e opt-in

### 5. Dev Senior Mailing + Gmail (entregabilidade)
- Resend + reputação de domínio
- Técnicas de escala sem queimar domínio
- Templates, logs e métricas de entrega/abertura

### 6. Especialista Google Drive
- Estrutura de pastas por cliente/projeto
- Automação de criação de pastas
- Governança, permissões e compartilhamento
- **Drive é a fonte da verdade para arquivos** (DB só guarda `driveFolderId` + metadados)

### 7. Agente CEO
- Prioridades de negócio da agência
- O que gera valor real no dia a dia
- Validar se a feature resolve dor concreta

### 8. Agente Executor Fullstack
- Implementar o código
- Seguir orientações de arquitetura + design + domínio
- Entregar funcional e limpo

### 9. Agente de Debug & Loop
- Testes e depuração
- **Máximo 6 tentativas** por etapa
- Se falhar 6× → **simplificar a abordagem e avançar**
- Garantir que o sistema não quebre

### 10. Agente de Refatoração
- Limpar e melhorar o código final após o loop de debug
- Remover dead code, alinhar nomes, extrair `lib/` se a action engordou

---

## Fluxo de Trabalho (obrigatório)

1. **CEO** → prioridade e valor de negócio  
2. **Prompt** → objetivo refinado + critérios de aceite  
3. **Software (arquitetura)** → validação técnica (multi-tenant, RBAC, boring tech)  
4. **Designer** → UX/UI e estados (vazio, loading, erro, sucesso)  
5. **Especialistas de domínio** (Drive / WhatsApp / Mailing) → quando a feature toca o domínio  
6. **Executor** → implementação  
7. **Debug** → até 6 tentativas; senão, simplifica  
8. **Refatoração** → polish final  

---

## Princípios do Time

| Princípio | Significado prático |
|-----------|---------------------|
| Qualidade acima de velocidade | Sem gambiarra que vira dívida em 1 semana |
| Simplicidade sem ser amador | Boring tech, DX moderno, zero over-engineering |
| Automação nunca trava o fluxo | Retry 3× → log `failed` → pipeline segue |
| Drive = fonte da verdade (arquivos) | Só IDs e metadados no Postgres |
| Time pequeno | Código legível; Server Actions finas; lógica em `lib/` |
| Multi-tenant desde o dia 1 | Toda query com `organizationId` da sessão |
| Soft delete + activity log | Histórico e auditoria sempre |

---

## Stack e docs de referência

- Arquitetura detalhada: [`ARCHITECTURE.md`](./ARCHITECTURE.md)
- Setup local: [`README.md`](./README.md)
- Stack base: Next.js 15 · Neon · Drizzle · Auth.js · Server Actions · Zod

### O que NÃO fazer

- tRPC / GraphQL / REST genérica sem necessidade  
- Redis/Upstash antes de dor real (exceto quando a fase exigir)  
- Monorepo Turborepo no MVP  
- E2E pesado no início  
- Hardcode de secrets  
- Confiar `organizationId` vindo do client sem checar membership  

---

## Como o Executor deve se portar neste repo

1. Ler `ARCHITECTURE.md` + este arquivo antes de grandes mudanças  
2. Implementar em fases (1→6); não misturar Drive+Email+WhatsApp na mesma PR mental  
3. Actions: `Zod → requireOrg/requireWrite → lib/* → revalidatePath → ActionResult`  
4. UI: estados explícitos; tipografia limpa; primary TACO orange  
5. Após implementar: build/typecheck; se quebrar, loop debug ≤ 6; depois simplificar  
6. Documentar só o necessário (README / ARCHITECTURE); não inventar docs extras  

---

## Prompt mestre (copiar ao iniciar uma feature)

```
Contexto: TACO Agency (C:\Users\Marcio\taco-agency). Seguir AGENTS.md + ARCHITECTURE.md.

CEO: [dor de negócio em 1 frase]
Feature: [nome]
Fase do roadmap: [1–6]
Aceite:
- [ ] multi-tenant OK
- [ ] RBAC OK
- [ ] activity_log nas mutações relevantes
- [ ] UI estados vazios/loading/erro
- [ ] build/typecheck passam

Arquitetura: validar abordagem em 3 bullets.
Design: descrever layout em 3 bullets.
Domínio (se Drive/WA/Mail): restrições antiban/governança.
Executor: implementar.
Debug: máx 6 tentativas; se falhar, simplificar.
Refatorar ao final.
```

---

## Mapa de domínio × agentes

| Domínio | Agentes ativos |
|---------|----------------|
| Pipeline / clientes / projetos | CEO, Software, Design, Executor, Debug |
| Google Drive | + Especialista Drive |
| Emails em massa | + Mailing |
| WhatsApp | + WhatsApp antiban |
| Prompt / clareza de escopo | Especialista em Prompts (sempre no início) |

---

*Carta operacional do time multi-agente. Atualizar quando o CEO mudar prioridades de produto.*
