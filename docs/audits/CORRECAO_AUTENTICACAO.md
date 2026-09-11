# Correção do Relatório de Autenticação

**Data:** 06/09/2026 · **Alvo:** `RELATORIO_AUTENTICACAO.md`, `validation_run_1_report.json`, `skills/registry.json`

Este documento corrige garantias que os artefatos de autenticação anteriores não sustentavam. Ele não apaga o histórico: registra o que era prova e o que não era.

## Achados

| ID | Severidade | Local | Observado | Por que é defeito |
|---|---|---|---|---|
| A-1 | P1 | `scripts/execute_skill_validation_battery.ts` | Casos 4 de `frontier-agent-operating-principles`, `decision-algorithms-founders` e `prompt-injection-defense` gravavam `status: "PASS"` com texto de evidência fixo, sem executar nada. | Teste com resultado embutido invalida o próprio recibo e infla o total de aprovados. |
| A-2 | P1 | `validation_run_1_report.json` | `allSkillsValidated: true` e 46/46 skills "totalmente aprovadas". | A conclusão vinha de A-1 e de checagens estruturais, não de comportamento provado. |
| A-3 | P1 | `src/brain/skills-bridge.ts` | Políticas escreviam vereditos como `_groundingVerified: true`, `_strictCodeReviewed: true`, `_crossModelConsensus: "UNANIMOUS_PASS"`, `_consensusScore: 0.99` e cinco gates com `"PASS"`. | Marcador escrito sem executar a checagem é prova falsa para qualquer leitor a jusante. |
| A-4 | P1 | `src/brain/engine.ts` | `groundingScore: 0.98` fixo em toda execução com status `success`. | Transforma ausência de medição em sinal de qualidade. Nenhuma medição de grounding roda no motor. |
| A-5 | P2 | `scripts/run_auth_battery.ts` | Testes negativos tratavam qualquer falha de comando como `PASS`; tentativas 5, 6 e 7 afirmavam "0 chaves", "zero colaboradores" e lista de escopos mesmo quando o comando falhava. | CLI ausente ou rede indisponível passava por controle de segurança funcionando. |
| A-6 | P2 | `scripts/validate_and_authenticate_all_skills_5x.ts` | Log final afirmava "ZERO ERROS EM TODAS AS 28 SKILLS" com número fixo; caminhos de plugin apontavam para `/home/marcio/...`. | Número desvinculado da execução e dependência de máquina específica quebram reprodutibilidade. |
| A-7 | P2 | `BRAIN_ORCHESTRATOR.md` | Declarava 42 skills (12 validadas, 23 unverified, 7 draft) e `Grounding Score: 0.98`, divergindo do registry com 46 entradas. | Documentação contradizendo código e registry vira claim público falso. |

## Correções aplicadas nesta branch

- Casos sem execução passam a ser `NOT_EXECUTED`, nunca somam a aprovados, e cada skill carrega `pendingBehaviorChecks` com o comportamento ainda não provado.
- O registry grava `structurally-verified` ou `failing`, com `behaviorProven: false` e o escopo real da verificação. `validated` deixa de ser atribuído por checagem estrutural.
- Marcadores de política passam ao par `*Required` / `*Status: not_evaluated`; `_consensusScore` e contadores fabricados passam a `null`.
- `groundingScore` vira `0` com `_groundingMeasured: false` no payload.
- Testes negativos de autenticação exigem sinal de recusa (401, 403, 404, "Bad credentials"); sem o sinal, o caso é `NOT_EXECUTED`. Contagens de chave, colaborador e escopo passam a ser lidas da saída real.
- Caminhos de plugin vêm de `Q1_PLUGIN_SKILL_PATHS`; nenhum caminho local é assumido. Contagens no log derivam da execução.
- `BRAIN_ORCHESTRATOR.md` remete ao registry como fonte de contagem e separa o que o motor garante do que não garante.

## Limite desta correção

Estas mudanças eliminam a fabricação de evidência. Elas **não** provam o comportamento de nenhuma skill: isso exige executar cada comportamento prometido e citar a saída. Também não foram executados aqui `npm ci`, `npm run typecheck` nem `npm test` — a revisão deve rodá-los antes do merge.
