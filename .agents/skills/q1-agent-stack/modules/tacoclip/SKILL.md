---
name: tacoclip
description: "Motor de intelig\u00eancia editorial e clipping de m\u00eddia automatizado: descobre, valida, deduplica, classifica (EARNED, SHARED, OWNED, AGENDA, BROADCAST, RELATED, UNMEASURED) e reporta cobertura p\u00fablica em escopo temporal e territorial estrito."
category: "Coding, DevOps & Infra"
---

# Q1 Skill: TACOCLIP Master Engine (v1.0.0)

## 1. Quando usar (Triggers de Ativação)
- Ative para monitoramento de clipping de mídia, busca e classificação de reportagens publicadas, auditoria de cobertura de imprensa e catalogação por canais canônicos.
- Gatilho canônico para `taskType`: `monitor_mentions` ou `locate_publications`, e payloads com `clippingBriefing: true` ou `tacoclip: true`.
- Use para auditoria de menções com recorte territorial estrito e checagem factual com veredito auditável.

## 2. Congelamento Prévio de Escopo & Intenção
Congele o cliente ou projeto monitorado, lançamento ou evento, apelidos e sinônimos da entidade, frases distintivas, limite temporal (`cutoff`), território e canais antes de iniciar a busca. Se algum elemento estiver ausente, deduza estritamente a partir das evidências registradas no espaço de trabalho; caso contrário, declare a lacuna explicitamente.

## 3. Fluxo Canônico em 9 Ondas (Workflow)
1. **Ondas de Consulta:** Construa ondas de busca a partir do título exato, frases distintivas do release, apelidos da entidade, pessoas-chave, local/venue, datas, URLs de formulários e domínios prováveis de veículos de imprensa. Adicione termos de exclusão (negativos) para desambiguar homônimos.
2. **Coleta Primária:** Pesquise a web pública atual e registros relevantes do workspace. Trate snippets de busca como pistas preliminares, nunca como evidência factual comprovada.
3. **Abertura & Verificação de URLs:** Abra cada URL candidata. Contabilize a matéria apenas quando a página aberta comprovar a entidade ou evento-alvo e expuser conteúdo suficiente para classificá-la. Registre URL canônica, veículo, autor (quando disponível), data de publicação, horário de acesso, território e trecho comprobatório de suporte (`evidence_excerpt`).
4. **Normalização & Deduplicação de URLs:** Normalize URLs removendo fragmentos de âncora (`#...`) e parâmetros de rastreamento (`utm_*`, `fbclid`, `gclid`, `ref`, `source`). Deduplique primeiro URLs idênticas ou redirecionadas; em seguida, agrupe reproduções substancialmente idênticas de um mesmo press-release como uma única origem (`origin_group`) com múltiplas veiculações (`placements`). Mantenha reportagens genuinamente independentes e sessões de eventos distintas separadas.
5. **Classificação nos 7 Canais Canônicos de Mídia:**
   - `EARNED`: Publicação editorial independente sobre o alvo (mídia conquistada / espontânea).
   - `SHARED`: Redistribuição social por terceiros ou post de perfil de veículo sem matéria própria separada.
   - `OWNED`: Canal institucional controlado pelo cliente, organizador, patrocinador ou parceiro oficial.
   - `AGENDA`: Listagens de serviço, venda de ingressos, calendários de eventos ou entradas cadastrais puras.
   - `BROADCAST`: Ocorrência em TV, rádio ou podcast com gravação reproduzível ou transcrição verificável.
   - `RELATED`: Menção a organização ou tema conexo, sem comprovação do release ou evento monitorado.
   - `UNMEASURED`: Conteúdo inacessível, privado, expirado, não indexado ou transmitido sem evidência inspecionável.
6. **Desacoplamento de Métricas de Volume vs Verdade:** Separe `placements` (veiculações), `independent_origins` (origens independentes) e `canonical_stories` (estórias canônicas). Dez reproduções de um mesmo release constituem dez veiculações, porém uma única origem; volume não comprova veracidade factual.
7. **Avaliação de Relevância & Tom de Voz:** Avalie relevância e tom exclusivamente a partir do corpo do texto da matéria, nunca somente pelo título. Marque ironia/sarcasmo, ausência de corpo de texto ou correspondência ambígua de entidade como baixa confiança (`LOW`). Jamais invente alcance, equivalência comercial (AVE), audiência, sentimento ou horário de publicação sem evidência registrada.
8. **Relatório por Território & Canal:** Relate a cobertura decomposta por território e canal. Uma busca com zero resultados significa que nenhuma ocorrência pública foi validada no escopo e janela declarados, não que a cobertura não exista no mundo exterior.
9. **Recomendação da Próxima Onda:** Recomende a próxima onda de monitoramento ou follow-up com base nas lacunas observadas. Disparar alertas, contatar jornalistas, publicar comentários ou alterar registros de clientes exige aprovação humana explícita prévia.

## 4. Contrato de Saída (YAML Output Contract)

```yaml
execution:
  client: string
  target: string
  cutoff: ISO-8601
  territories_checked: [string]
  channels_checked: [string]
  queries_run: [string]
  candidates_found: integer
  urls_opened: integer
  placements_validated: integer
  independent_origins: integer
  canonical_stories: integer
placements:
  - title: string
    canonical_url: string
    outlet: string
    author: string | null
    published_at: ISO-8601 | null
    channel: EARNED | SHARED | OWNED | AGENDA | BROADCAST | RELATED | UNMEASURED
    territory: string
    origin_group: string
    evidence_excerpt: string
    access_status: OPENED | BLOCKED | PARTIAL
    confidence: HIGH | MEDIUM | LOW
excluded:
  - url: string
    reason: DUPLICATE | HOMONYM | OUT_OF_WINDOW | NO_TARGET_EVIDENCE | INACCESSIBLE
gaps: [string]
next_action: string
verdict: PASS | PASS_WITH_GAPS | ABSTAIN
```

## 5. Hard Gates & Invariantes Inegociáveis
1. **Gate de Acesso & Evidência:** Uma veiculação sem URL aberta e evidência documental do alvo não pode ingressar na contagem de validados (`placements_validated`).
2. **Segregação Estrita de Canais:** Mantenha os totais de `EARNED`, `SHARED`, `OWNED`, `AGENDA`, `BROADCAST`, `RELATED` e `UNMEASURED` estritamente separados.
3. **Não-Fusão de Eventos Distintos:** Não funda datas ou sessões distintas meramente porque artista, local e manchete coincidem.
4. **Transparência de Limites de Busca:** Não alegue cobertura exaustiva da internet. Declare formalmente o escopo de busca, data de corte e superfícies inacessíveis.
5. **SSRF Guard (`assertSafeFetchTarget`):** Bloqueio incondicional de `localhost`, IPs privados RFC1918, links locais e metadados de nuvem (`169.254.169.254`).
6. **Isolamento de Inquilino:** `client_id` do briefing, candidatos e evidências devem ser idênticos.
7. **Reconciliação Matemática:** `placements_validated === placements.length` e `independent_origins <= placements_validated`.

## 6. Atribuição Metodológica Formal
Este motor adota, formaliza e preserva atribuição explícita aos métodos adaptados:
- **Skill Me Media Monitor** (Alexander Ouellet, MIT)
- **701am Earned Media Skills** (MIT)
- **Joe Amditis Journalism Skills** (MIT)
- **Markus Bauer J-Stack** (MIT)

## 7. Quando NÃO usar (Roteamento Negativo)
- NÃO use para redigir press-releases ou textos promocionais.
- NÃO use para pitching ou contato direto com jornalistas.
- NÃO use para investigar dados de pessoas físicas ou violar privacidade (LGPD).
- NÃO use para burlar controles de acesso (paywalls, captchas, auth blocks).
- NÃO use para publicar comunicações ou alterações de clientes sem autorização prévia.

## 8. Módulos Especializados Sob Demanda
- `modules/territorio.md`: Delimitação geográfica, jurisdição e regras de veículos locais.
- `modules/apuracao.md`: Apuração factual, checagem primária e decomposição de alegações atômicas.
- `modules/editor.md`: Curação editorial, tom de voz e desambiguação de homônimos.
- `modules/avaliacao.md`: Avaliação contínua contra golden sets e medição de taxa livre de alucinação.

## 9. Definition of Done (DoD)
Cada veiculação contabilizada é aberta, evidenciada, normalizada, unicamente classificada e reconciliada contra os totais de veiculações, origens e estórias canônicas; exclusões e pontos cegos permanecem explicitamente visíveis no veredito final.
