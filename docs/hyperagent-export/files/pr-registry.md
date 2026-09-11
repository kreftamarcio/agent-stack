Substitui os campos de validação do `registry.json` por valores derivados de medição do próprio conteúdo dos módulos.

## O que mudou

| Campo | Antes | Depois |
|---|---|---|
| `generatedAt` | `2026-09-07T01:51:12.515Z` | timestamp da geração desta execução |
| `validation.lastRun` | mesmo valor em todas as 59 entradas, posterior ao `generatedAt` do arquivo | removido; substituído por `measuredAt`, sempre ≤ `generatedAt` |
| `validation.adversarialCases` / `passedCases` / `failedCases` | `10 / 10 / 0` em todas as entradas | removidos — não havia execução correspondente |
| `validation.behaviorProven` | `true` em todas as entradas | `false`, com `behaviorProofMissing` explicando o que falta |
| `status` | `validated` em todas as entradas | derivado do score: `insufficient` (49), `draft` (9), `umbrella` (1) |
| `validation.method` | ausente | `static_structural_v1` |
| `validationPolicy` | ausente | novo bloco de topo documentando método, escada de status e limitação conhecida |

Preservados sem alteração: `version`, `id`, `name`, `domain`, `path`, `guardrails` e `modules` de todas as 59 entradas.

## Método

Oito sinais estruturais medidos por leitura de cada `SKILL.md`: frontmatter válido, descrição discriminante, procedimento executável, limitações declaradas, caso de recusa, licença declarada, estrutura em seções, referência a recursos. Cada entrada carrega os sinais individuais, o score e a contagem de palavras, para que o número seja reproduzível a partir do arquivo.

Escada de status: `behavior_proven` exige score ≥ 7 **e** teste executável no módulo; `structurally_verified` score ≥ 6; `draft` ≥ 4; `insufficient` < 4.

## Como verificar

```bash
# Nenhuma entrada declara comportamento provado
node -e 'const r=require("./.agents/skills/registry.json"); console.log(r.skills.filter(s=>s.validation.behaviorProven===true).length)'   # 0

# Nenhum measuredAt é posterior ao generatedAt do arquivo
node -e 'const r=require("./.agents/skills/registry.json"); const g=Date.parse(r.generatedAt); console.log(r.skills.every(s=>!s.validation.measuredAt||Date.parse(s.validation.measuredAt)<=g))'   # true

# Ids e paths inalterados em relação a main
git diff main -- .agents/skills/registry.json | grep -E '^[-+].*"(id|path)":' | sort | uniq -c
```

## Limitações

- Os sinais são detectados por padrão textual. A presença de uma seção não garante a qualidade do seu conteúdo — `limitacoesDeclaradas: true` significa que a seção existe, não que ela seja completa.
- A escada de status é uma convenção proposta neste PR; os limiares (7, 6, 4) são arbitrários e podem ser recalibrados.
- A entrada `q1-agent-stack` não corresponde a um diretório em `modules/` e recebeu status `umbrella`, sem medição individual.

## Não implementado neste PR

- **Validação comportamental.** Nenhuma skill foi executada contra casos adversariais. É por isso que `behaviorProven` é `false` em todas as entradas e nenhuma atinge `behavior_proven`. Enquanto não houver um harness que execute e meça, esse status permanece inatingível por construção.
- Correção das contagens de skills divergentes no `README.md` e no `docs/SKILLS_MANIFEST.md`.
- Correção dos links relativos quebrados em `docs/`.

## O que precisa ser decidido

Se os limiares da escada de status (7 / 6 / 4) refletem o padrão desejado, ou se devem ser mais exigentes.
