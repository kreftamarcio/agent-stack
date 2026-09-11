## O que mudou

A documentação afirma cinco contagens diferentes de skills, e nenhuma corresponde ao arquivo. Contagem medida em `.agents/skills/registry.json` em 07/09/2026: **59 entradas**.

| Onde | Dizia | Passa a dizer |
|---|---|---|
| `README.md`, título da seção Skills Engine | 42 | 59 |
| `README.md`, Documentos de Governança | 55 | 59 |
| `MEMORY.md` | 46 | 59 |
| `CLAUDE.md` | 46 | 59 |
| `AGENTS.md` | 46 | 59 |
| `scripts/sync-skills-antigravity.mjs`, comentário | 32 | sem número fixo |
| `scripts/run-autonomous-update.mjs`, comentário | 47 | sem número fixo |

Os dois comentários de script deixam de citar um número: a contagem muda a cada skill adicionada e um valor fixo no comentário nasce desatualizado.

## Distribuição de status

O `README.md` descrevia o registro como *12 validated / 23 unverified / 7 draft*. O arquivo não contém nenhuma entrada `unverified` nem `draft`: são **59 entradas, todas `validated`**.

O texto passa a declarar isso, com uma ressalva explícita sobre a proveniência: as 59 compartilham um único `lastRun`, idêntico ao milissegundo e posterior ao `generatedAt` do próprio arquivo. Enquanto o registro não for regenerado com execução por skill, `validated` deve ser lido como não comprovado. O gate que passa a detectar isso está no PR #17.

## Seção CI/CD

- Remove **Dependency Scanning** da lista de jobs executados. O template está incluído no `.gitlab-ci.yml`, mas o job correspondente não aparece nas execuções observadas — a linha anterior prometia uma varredura que não roda.
- Acrescenta o `.github/workflows/ci.yml` introduzido no PR #14, com os quatro jobs bloqueantes.

## Nova seção: Limitações e não implementado

O `README.md` passa a ter uma seção permanente com o que não existe, o que é parcial e a dívida datada — `q1-clickup-sync.ts` inexistente, `Dockerfile` esqueleto, ausência de tags/releases/CHANGELOG, ausência de `dependabot.yml`, cobertura restrita a `src/` deixando os 80 pacotes de fora, `zod` em `devDependencies` sendo importado em runtime e `PACKAGES_MANIFEST.md` duplicado.

## Correções pontuais no MEMORY.md

- `agents/: 8 personas completas` → o diretório `agents/` na raiz não existe mais; as personas estão em `.agents/personas/`.
- `Suíte de Testes: 31/31 testes aprovados (5 suítes)` → substituído por uma nota de que o número não foi reconferido, em vez de manter um valor desatualizado.
- `Commit de referência: 15bf99c | GitLab MR !20 (Merged)` → esse MR não corresponde ao histórico; a linha passa a declarar que a referência não foi reconferida.

## Como verificar

```bash
# nenhuma contagem antiga deve sobrar
grep -rn "42 Skills\|55 skills\|46 skills\|47 skills\|32 skills" README.md MEMORY.md CLAUDE.md AGENTS.md scripts/

# a contagem real
python3 -c "import json;print(len(json.load(open('.agents/skills/registry.json'))['skills']))"
```

## Limitações

- Trocar o número não torna o número verdadeiro para sempre. A correção durável é gerar essas contagens a partir do registro, e isso não está implementado.
- Não altera `docs/SKILLS_MANIFEST.md`, que traz suas próprias contagens e caminhos desatualizados para as skills do Instagram. Fica para um PR separado.
- Não altera o `registry.json` nem os status das skills.
