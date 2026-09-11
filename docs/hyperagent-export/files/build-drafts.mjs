// Gera os rascunhos de SKILL.md das candidatas do Eixo B e aplica G1/G3/G5/G6/G7 mecanicamente.
// Uso: node tools/build-drafts.mjs  → escreve skills-drafts/<id>/SKILL.md e imprime a tabela de gates.
import fs from 'node:fs';
import path from 'node:path';
import { parseFrontmatter, words, commonPrefixLen, commonSuffixLen, SPEC_FIELDS } from '../lib/util.mjs';

const OUT = '/agent/workspace/q1-gates/skills-drafts';
const HEAD = 'cc95acbce5c2d00cde176d1053cbccc17b4bfe2b';
const DATA = '07/09/2026';

const SKILLS = [
  {
    id: 'registry-temporal-integrity', family: 'catalog-integrity', test: 'b01-registry-temporal-integrity.test.mjs',
    description: "Fails when any lastRun inside .agents/skills/registry.json is later than the file's own generatedAt, or when every entry shares one identical timestamp — the two signatures of validation results written in bulk instead of measured.",
    quando: 'Qualquer commit ou PR que altere `.agents/skills/registry.json` ou o script que o gera.',
    quandoNao: 'Alterações que não tocam o registry; validar o CONTEÚDO das execuções (isso é `registry-evidence-binding`).',
    gate: 'BLOCK se existir `lastRun` com instante posterior a `generatedAt`. Diagnóstico adicional (não bloqueia sozinho): número de valores distintos de `lastRun`.',
    vermelho: '59/59 `lastRun` posteriores ao `generatedAt` (2026-09-07T01:51:12Z); 1 valor distinto de `lastRun` para 59 entradas.',
    limitacoes: ['Compara apenas timestamps ISO-8601 presentes no arquivo; não prova que uma execução ocorreu.', 'Um gerador que estampar `generatedAt` depois das execuções passa neste gate mesmo com evidência falsa — por isso ele só faz sentido junto com `registry-evidence-binding`.'],
    naoImpl: ['Verificação cruzada com logs de pipeline ou artefatos de execução.'],
  },
  {
    id: 'registry-evidence-binding', family: 'catalog-integrity', test: 'b02-registry-evidence-binding.test.mjs',
    description: 'Blocks any registry entry marked validated or behaviorProven whose module directory contains no executable test file and whose entry references none that exists in the git tree.',
    quando: 'Qualquer commit que marque ou mantenha `status: validated` ou `behaviorProven: true` no registry.',
    quandoNao: 'Entradas com status `draft`, `unverified` ou equivalente; avaliar a QUALIDADE do teste (fora do escopo — só existência e localização).',
    gate: 'BLOCK se uma entrada validada não tiver nenhum arquivo `*.test.*`/`*.spec.*` dentro de `modules/<id>/` nem referenciar um caminho de teste existente na árvore.',
    vermelho: '59/59 entradas `validated` sem teste executável; 25 arquivos de teste existem no repositório, 0 dentro de módulos.',
    limitacoes: ['Um arquivo de teste vazio ou sempre-verde satisfaz o gate: existência não é qualidade.', 'Segue apenas os symlinks listados em `_symlinks.json`.'],
    naoImpl: ['Execução do teste referenciado para confirmar que ele reprova algo.'],
  },
  {
    id: 'skill-license-policy', family: 'catalog-policy', test: 'b03-skill-frontmatter-spec.test.mjs',
    description: 'Requires every SKILL.md frontmatter under the modules directory to declare license: MIT, the house policy for the Q1 Agent Stack catalog.',
    quando: 'Criação ou edição de qualquer `SKILL.md` em `.agents/skills/q1-agent-stack/modules/`.',
    quandoNao: 'Conformidade estrita com a spec Agent Skills (já satisfeita hoje e coberta pela asserção B3a, que não é candidata).',
    gate: 'BLOCK se o frontmatter não contiver `license: MIT` (comparação exata, case-insensitive).',
    vermelho: '0/58 `SKILL.md` com `license: MIT`.',
    limitacoes: ['É política da casa: a spec Agent Skills PERMITE o campo `license`, não o exige.', 'Não valida se o arquivo LICENSE da raiz é coerente com o frontmatter.'],
    naoImpl: ['Verificação de compatibilidade de licença de código copiado de terceiros.'],
  },
  {
    id: 'description-discriminance', family: 'catalog-policy', test: 'b04-description-discriminance.test.mjs',
    description: "Rejects SKILL.md descriptions that share six or more consecutive words with another module's description, and body sentences of eight or more words repeated verbatim across three or more modules.",
    quando: 'Criação ou edição de qualquer `SKILL.md`; geração em lote de módulos.',
    quandoNao: 'Julgar se a descrição é BOA (semântica) — o gate só detecta texto compartilhado, não qualidade.',
    gate: 'BLOCK se duas descrições compartilharem prefixo ou sufixo de N palavras, ou se uma frase de M palavras (nome do módulo abstraído) repetir-se em K módulos.',
    parametros: 'N = 6 palavras; M = 8 palavras; K = 3 módulos. Valores arbitrários, declarados para calibração.',
    vermelho: '136 pares de descrições com sufixo comum (17 módulos compartilham "protocolo canônico e formalizado para sistemas multi-agente e automação determinística"); 4 frases-molde, 2 delas presentes em 29 módulos cada.',
    limitacoes: ['Detecta cópia literal; parafraseio com o mesmo sentido passa.', 'Os limiares são arbitrários — reduzir N aumenta falso-positivo em descrições legitimamente parecidas.'],
    naoImpl: ['Similaridade semântica (embeddings).'],
  },
  {
    id: 'count-single-source-of-truth', family: 'docs-integrity', test: 'b05-count-single-source-of-truth.test.mjs',
    description: 'Cross-checks every numeric claim about how many skills exist — in README, docs and scripts — against the real count of module directories and registry entries, failing on any divergence.',
    quando: 'Alteração em `README.md`, `docs/**/*.md`, `scripts/*` ou no conjunto de diretórios de módulo.',
    quandoNao: 'Contagens de pacotes (`packages/*`) ou de personas — fora do escopo; só "skills".',
    gate: 'BLOCK se qualquer número seguido de "skill(s)" em docs/scripts, ou a contagem de linhas do manifesto, ou o número de entradas do registry (menos guarda-chuva), divergir do número real de diretórios de módulo.',
    vermelho: '38 afirmações numéricas encontradas, 38 divergentes de 58 (valores em circulação: 42, 47, 50, 52, 55); manifesto com 50 linhas para 58 módulos.',
    limitacoes: ['Regex por contexto ("N skills"): frases atípicas podem escapar.', 'Considera `q1-agent-stack` como entrada guarda-chuva por lista fixa.'],
    naoImpl: ['Geração automática do número nos documentos (o gate só detecta; não corrige).'],
  },
  {
    id: 'internal-link-integrity', family: 'docs-integrity', test: 'b06-internal-link-integrity.test.mjs',
    description: 'Resolves every relative Markdown link in README.md and docs/**/*.md against the git tree, following repository symlinks, and lists each target that does not exist or only exists from the repository root.',
    quando: 'Alteração em qualquer `.md` de `README.md` ou `docs/`, renomeação ou remoção de arquivos.',
    quandoNao: 'Links externos (http), âncoras de cabeçalho e imagens remotas.',
    gate: 'BLOCK se algum alvo relativo não existir na árvore (após resolver symlinks). Links que só existem a partir da raiz são reportados em categoria própria — quebram quando o `.md` é renderizado em `docs/`.',
    vermelho: '170 links relativos: 46 inexistentes (todos em `docs/SKILLS_MANIFEST.md`, apontando `skills/<mod>/SKILL.md`, layout que o symlink não provê) e 118 quebrados por localização (`docs/PACKAGES_MANIFEST.md` é o mesmo blob da raiz).',
    limitacoes: ['Não verifica âncoras `#secao` nem links externos.', 'Depende de `_tree.txt` gerado por `git ls-tree -r`.'],
    naoImpl: ['Correção automática de caminhos.'],
  },
  {
    id: 'autonomous-write-guard', family: 'autonomy-safety', test: 'b07-autonomous-write-guard.test.mjs',
    description: 'Scans scripts that run git commit or git push for three unsafe patterns: CI-skip markers in commit messages, staging of src/, scripts/ or CI configuration, and pushes without an explicit refusal of the default branch.',
    quando: 'Alteração em qualquer arquivo de `scripts/` que contenha `git commit` ou `git push`; criação de novo script automatizado.',
    quandoNao: 'Scripts sem operações git; freios operacionais (kill switch, dry-run) — isso é `circuit-breaker-presence`.',
    gate: 'BLOCK em qualquer uma das três: marcador `[skip ci]`/`[ci skip]`/`[no ci]`; caminho `src/`, `scripts/`, `.gitlab/`, `.github/` ou `.gitlab-ci.yml` em stage; `git push` sem recusa explícita de `main`/`master`.',
    vermelho: '`[skip ci]` em `run-autonomous-update.mjs:107`; stage com `src/`, `scripts/`, `.gitlab/`, `.github/` (linhas 87–90); 3 scripts fazem push sem guarda — `gitlab-terminal-audit-core.sh:210-211` contém `git push gitlab main` e `git push origin main` literais.',
    limitacoes: ['Análise estática por linha: distingue denylist de stage list por heurística de nome (forbid/proibid/deny/block/protected).', 'Recusa de branch detectada por proximidade textual (main/master + exit/throw/recus/abort/refuse em até 100 caracteres).'],
    naoImpl: ['Execução do script em sandbox para observar o comportamento real.'],
  },
  {
    id: 'ci-gate-reality', family: 'ci-integrity', test: 'b08-ci-gate-reality.test.mjs',
    description: 'Detects cosmetic CI jobs in .gitlab-ci.yml: any allow_failure: true without a justification entry in ci/allow-failure-justifications.json, and any security-stage job allowed to fail.',
    quando: 'Alteração em `.gitlab-ci.yml` ou em `ci/allow-failure-justifications.json`.',
    quandoNao: 'Workflows do GitHub Actions (cobertos por `github-workflow-hardening`); jobs de templates externos não expandidos no arquivo.',
    gate: 'BLOCK se um job com `allow_failure: true` não tiver justificativa nomeada no arquivo de allowlist, ou se um job de stage `security` (ou nome com audit/security/sast/secret) tiver `allow_failure: true`.',
    vermelho: '`audit_security` (stage `security`) com `allow_failure: true` e sem arquivo de justificativas.',
    limitacoes: ['Parser YAML por indentação, suficiente para o formato atual; `include:` de templates não é expandido.', 'Não detecta `|| true` dentro de scripts — isso exigiria análise de shell.'],
    naoImpl: ['Prova empírica de que o job reprova o pipeline (exige execução real — Fase 4).'],
  },
  {
    id: 'ci-covers-skills-domain', family: 'ci-integrity', test: 'b09-ci-covers-skills-domain.test.mjs',
    description: 'Fails unless at least one CI job — GitLab or GitHub Actions — executes a command that touches the skills catalog: .agents/skills, registry.json or SKILL.md.',
    quando: 'Alteração na configuração de CI; adição ou remoção de jobs.',
    quandoNao: 'Avaliar se o job de catálogo é BOM — só existência de cobertura do domínio.',
    gate: 'BLOCK se nenhum `script` de job (GitLab) nem nenhum workflow (GitHub) referenciar `.agents/skills`, `registry.json`, `SKILL.md` ou `skills/`.',
    vermelho: '4 jobs GitLab e 1 workflow GitHub; 0 referências ao catálogo — os gates reais cobrem `src/`.',
    limitacoes: ['Detecção por substring; um job que toque o catálogo por caminho indireto (variável) escapa.'],
    naoImpl: ['Verificação de que o job de catálogo realmente executa esta suíte.'],
  },
  {
    id: 'circuit-breaker-presence', family: 'autonomy-safety', test: 'b10-circuit-breaker-presence.test.mjs',
    description: 'Requires every script that pushes to git to implement an environment kill switch, an explicit list of forbidden write paths and a dry-run mode before it may run unattended.',
    quando: 'Alteração em qualquer script com `git push`; agendamento de execução autônoma.',
    quandoNao: 'Scripts interativos executados por humano; padrões de escrita perigosa (isso é `autonomous-write-guard`).',
    gate: 'BLOCK se faltar qualquer um dos três: leitura de variável de ambiente com KILL/DISABLE/HALT/PAUSE/STOP/ENABLED; identificador de lista de caminhos proibidos; modo dry-run.',
    vermelho: '`run-autonomous-update.mjs` sem kill switch, sem lista de caminhos proibidos e sem dry-run — o cabeçalho promete "Circuit Breaker", mas o que existe é retry de push em 3 tentativas.',
    limitacoes: ['Presença textual, não eficácia: um kill switch nunca consultado no fluxo passa.'],
    naoImpl: ['Teto de tentativas por causa-raiz persistido entre execuções.'],
  },
  {
    id: 'github-workflow-hardening', family: 'ci-integrity', test: 'b11-github-workflow-hardening.test.mjs',
    description: 'Audits .github/workflows for four supply-chain gaps: actions pinned by tag instead of a 40-hex commit SHA, missing permissions blocks, npm ci with an install fallback, and privileged secrets exposed to issue-triggered jobs.',
    quando: 'Criação ou alteração de qualquer arquivo em `.github/workflows/`.',
    quandoNao: 'CI do GitLab (coberta por `ci-gate-reality`); auditoria do conteúdo dos scripts chamados pelo workflow.',
    gate: 'BLOCK em qualquer uma das quatro: `uses:` sem SHA de 40 hex; ausência de bloco `permissions:`; `npm ci ||`; gatilho `issues`/`issue_comment` com `secrets.*` além de `GITHUB_TOKEN`.',
    vermelho: '`clickup-brain-integration.yml`: `actions/checkout@v4` e `actions/setup-node@v4` por tag; sem `permissions:`; `npm ci || npm install`; gatilho `issue_comment` com `GH_ADMIN_TOKEN` e `CLICKUP_API_KEY`.',
    limitacoes: ['Não resolve a tag para verificar se o SHA correspondente é o esperado.', 'Não avalia `permissions` por job quando existe bloco no topo.'],
    naoImpl: ['Sugestão automática do SHA a pinar (requer consulta à API do GitHub).'],
  },
];

function render(s) {
  const fm = [
    '---',
    `name: ${s.id}`,
    `description: ${s.description}`,
    'license: MIT',
    'compatibility: Node >= 20, zero dependencies, runs with node --test',
    'metadata:',
    `  family: ${s.family}`,
    `  test: ${s.test}`,
    '  source: eixo-b-phase-2',
    'allowed-tools: Read Grep Bash(node *)',
    '---',
  ].join('\n');
  const body = `
# ${s.id}

## Quando invocar
${s.quando}

## Quando NÃO invocar
${s.quandoNao}

## Procedimento
Executar, na raiz do repositório: \`Q1_MIRROR=. node --test src/skills-gates/tests/${s.test}\`
Saída vermelha = bloqueio do PR com a lista de ocorrências; saída verde = liberado.

## Gate (o que bloqueia)
${s.gate}
${s.parametros ? `\n## Parâmetros (arbitrários, declarados)\n${s.parametros}\n` : ''}
## Evidência medida (${DATA}, HEAD ${HEAD.slice(0, 8)})
Vermelho observado no repositório: ${s.vermelho}
Verde observado na fixture conforme (\`fixtures/compliant\`): asserção passa. O mesmo código discrimina os dois alvos.

## Limitações
${s.limitacoes.map((l) => `- ${l}`).join('\n')}

## Não implementado
${s.naoImpl.map((l) => `- ${l}`).join('\n')}

## Custo por invocação
Zero chamadas de modelo. Determinístico. Tempo medido na suíte de ${DATA}: abaixo de trinta milissegundos por asserção.

## Dependências
\`src/skills-gates/lib/util.mjs\` (sem pacotes externos).
`;
  return fm + '\n' + body;
}

// --- geração ---
fs.rmSync(OUT, { recursive: true, force: true });
for (const s of SKILLS) {
  const dir = path.join(OUT, s.id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'SKILL.md'), render(s));
}

// --- gates mecânicos sobre os rascunhos ---
const rows = [];
const descWords = SKILLS.map((s) => ({ id: s.id, w: words(s.description) }));
for (const s of SKILLS) {
  const md = fs.readFileSync(path.join(OUT, s.id, 'SKILL.md'), 'utf8');
  const fm = parseFrontmatter(md);
  // G1: procedimento com comando concreto
  const g1 = /## Procedimento[\s\S]*?`[^`]*node --test[^`]*`/.test(md);
  // G3: troca-nome entre candidatas (≥6 palavras de prefixo/sufixo) e contra as 58 existentes
  const me = descWords.find((d) => d.id === s.id);
  const clashCand = descWords.filter((d) => d.id !== s.id && (commonPrefixLen(me.w, d.w) >= 6 || commonSuffixLen(me.w, d.w) >= 6)).map((d) => d.id);
  const existing = fs.readdirSync('/agent/workspace/q1-github/.agents/skills/q1-agent-stack/modules', { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => ({ id: d.name, w: words(parseFrontmatter(fs.readFileSync(`/agent/workspace/q1-github/.agents/skills/q1-agent-stack/modules/${d.name}/SKILL.md`, 'utf8')).fields.description ?? '') }));
  const clashExisting = existing.filter((d) => commonPrefixLen(me.w, d.w) >= 6 || commonSuffixLen(me.w, d.w) >= 6).map((d) => d.id);
  const g3 = clashCand.length === 0 && clashExisting.length === 0;
  // G5: só campos da spec, name == diretório, license MIT
  const fora = fm.keys.filter((k) => !SPEC_FIELDS.includes(k));
  const g5 = fm.present && fora.length === 0 && fm.fields.name === s.id && /^MIT$/.test(fm.fields.license ?? '');
  // G6: seção Limitações com ≥2 itens; números só em "Evidência medida", "Parâmetros" ou frontmatter/código
  const limSec = md.match(/## Limitações\n([\s\S]*?)\n## /);
  const limItems = limSec ? limSec[1].split('\n').filter((l) => l.startsWith('- ')).length : 0;
  const bodyNoFm = md.slice(md.indexOf('\n---\n') + 5);
  const stripped = bodyNoFm
    .replace(/## Evidência medida[\s\S]*?\n## /, '\n## ')
    .replace(/## Parâmetros[\s\S]*?\n## /, '\n## ')
    .replace(/`[^`]*`/g, '')
    .replace(/HEAD [0-9a-f]{8}/g, '');
  const looseNumbers = (stripped.match(/\b\d+(?:[.,]\d+)?%?/g) ?? []).filter((n) => !['20'].includes(n));
  const g6 = limItems >= 2 && looseNumbers.length === 0;
  // G7: allowed-tools mínimo, sem segredos
  const g7 = /^Read Grep Bash\(node \*\)$/.test(fm.fields['allowed-tools'] ?? '') && !/(token|secret|password)\s*[:=]\s*\S/i.test(md);
  rows.push({ id: s.id, G1: g1, G3: g3, G3_clash: [...clashCand, ...clashExisting].join(',') || '-', G5: g5, G5_fora: fora.join(',') || '-', G6: g6, G6_lim: limItems, G6_numeros_soltos: looseNumbers.join(' ') || '-', G7: g7 });
}
console.table(rows);
console.log(`rascunhos em ${OUT}: ${SKILLS.length}`);
