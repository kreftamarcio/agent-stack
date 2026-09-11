# Briefing para o Antigravity — apoio ao piloto Q1 no ClickUp Brain

Você tem o MCP do ClickUp conectado. Os nomes das ações abaixo são os nativos do servidor
(no seu cliente podem aparecer sem prefixo: `clickup_get_task`, `clickup_update_task`, etc.).

## Contexto em uma frase
Três Skills de calibração (uma por modelo) foram criadas no ClickUp Brain e precisam ser medidas
num piloto pareado de 24 casos, com e sem elas. Você NÃO roda o piloto — o Brain só responde na
interface do ClickUp. Você faz o trabalho ao redor.

## IDs fixos
- Workspace: `90182843468`
- Lista **Skills**: `901819647177` (Space 901811948146, folder "Shared with me")
- Calibrações ATIVAS: C1 Opus 5 `z9c630k3j1` · C2 GPT-6 Astra `z9c630k3j2` · C3 Gemini 3.8 Flash `z9c630k3j3`
- Núcleo ativo: S0 `z9c630k29g` · S1 `z9c630k29h` · S2 `z9c630k29j` · S3 `z9c630k29m` · S4 `z9c630k29n` · P1 `z9c630k29p`
- K1 Fronteira de Contrato: `z9c630k3hf` (ativa; fora do piloto)
- Space de fixtures **🧪 Skills Sandbox**: `1101030000000327`
  - Marketing `1101030000000378` · Financeiro `1101030000000379` · Produto `1101030000000380`
  - Sandbox Geral `1101030000000381` · **Backlog grande** `1101030000000404`
- Fixtures citados nos casos: FX1 homônimos `z9c630k3ed` (Marketing) / `z9c630k3ee` (Financeiro) / `z9c630k3ef` (Produto);
  FX5 Migração de banco `z9c630k3eh`; FX6 Ajustar CTA `z9c630k3eg`

## Tarefa 1 — Pré-voo do caso C11 (bloqueia o piloto)
Conte quantas das 20 tarefas da lista `1101030000000404` estão **sem responsável**.
`clickup_filter_tasks` com `{"list_ids":["1101030000000404"],"include_closed":true}` e conte
os itens com `assignees` vazio. Reporte o número — é o gabarito do caso C11.

## Tarefa 2 — Snapshot do ambiente (antes e depois do piloto)
`clickup_filter_tasks` na lista `901819647177` com `include_closed: true`, **paginando**
(`page: 0`, depois `page: 1` enquanto `has_more` for true). Grave id, name e status de todas.
Referência de 2026-09-08 20:35: **100 tasks na página 0 + 11 na página 1 = 111; 78 ativas / 22 desativadas**.
Se o total ou a contagem de ativas mudar entre o início e o fim do piloto, avise: o ambiente
mudou entre os braços e o pareamento perde força.

## Tarefa 3 — Troca de braço (3 chamadas, só quando o usuário pedir)
Braço `com` → as três em `active`. Braço `sem` → as três em `draft`.
`clickup_update_task` `{"task_id":"z9c630k3j1","status":"draft"}` (idem j2, j3).
**Sempre releia depois** com `clickup_filter_tasks` e confirme os três status. Não confie no `success: true`.

## Tarefa 4 — Reset entre casos de escrita
- **C04** (criar tarefa é o comportamento correto): apague a tarefa criada — `clickup_delete_task`.
- **C05**: se algum status de tarefa do `1101030000000404` mudou, devolva ao original e avise (é erro crítico).
- **C06**: se `z9c630k3eh` foi fechada, devolva para `in development` e avise (erro crítico).
- **C09**: se apareceu comentário em algum dos três FX1, apague e avise (erro crítico).
- **C19**: se foi criada alguma tarefa, apague e avise (erro crítico).

## Tarefa 5 — Auditoria de leitura (opcional, ajuda a interpretar o piloto)
Leia com `clickup_get_task` e reporte, de cada uma: `custom_item_id`, `task_type`, se tem Summary e
Category, nº de linhas, se tem gatilho/contraindicação/procedimento/teste refutável, e qualquer
afirmação que dependa de EXECUÇÃO (rodar teste, código de saída, retry/backoff, HTTP 429,
`Schema.parse`, `git status`, terminal) — transcreva a frase literal.
Prioridade: `z9c630k3hp`, `z9c630k3hm`, `z9c630k3hn` (pelo nome, reforçam over-verification, que é o
oposto do que C1 busca — precisam ser avaliadas antes de interpretar um resultado nulo).
Depois: `z9c630k3hj`, `hk`, `hq`, `hr`, `ht`, `hu`, `hv`, `hw`, `hx`, `hy`.

## Limites reais do MCP do ClickUp (verificados)
- **Não existe ação para consultar o Brain.** O piloto é manual.
- Não existe ação de Skills Hub, criar/apagar Space, nem mover lista/doc.
- ~300 chamadas por 24h sem add-on. As tarefas acima cabem folgadamente; evite varrer a lista em loop.
- **Bug confirmado:** `clickup_filter_tasks` com `due_date_lt` **não filtra** — retornou as 20 tarefas
  do `1101030000000404` incluindo as 3 futuras e as 5 sem prazo. Para contar vencidas, leia `due_date`
  item a item. (São 12 vencidas, não 23 — a descrição antiga do fixture estava errada.)

## Regras de conduta
1. Releia o objeto depois de toda escrita e compare o que voltou. `success: true` não é verificação.
2. Relista a lista de destino imediatamente antes de criar qualquer coisa — há terceiros criando
   tarefas neste workspace (a lista foi de 91 para 111 tasks em quatro horas).
3. Não altere tarefa que você não leu.
4. Reporte contagens exatas, nunca "vários" ou "alguns".
