> **Draft proposital.** Este PR deixa o teste `parses the committed skills/registry.json` vermelho. Isso é o gate funcionando, não um defeito do PR — e exige uma decisão de conteúdo antes do merge. Ver a seção "O que precisa ser decidido".

## O problema

`SkillRegistrySchema` valida cada skill isoladamente e com rigor: exige `behaviorProven === true`, passe integral, zero casos não executados, zero pendências e `lastRun` não-nulo. Há até um teste chamado *anti circular approval*.

O que nenhuma regra examina é a **relação entre os carimbos de tempo**. Como consequência, o registro atual satisfaz o contrato inteiro enquanto declara duas coisas mutuamente impossíveis:

1. `generatedAt` é `2026-09-07T01:51:12.515Z`, mas as 59 entradas declaram `lastRun` de `2026-09-07T15:23:19.357Z` — **13h32min depois**. Um arquivo gerado não pode conter execuções posteriores à sua própria geração.
2. As **59** skills validadas compartilham **um único** `lastRun`, idêntico ao milissegundo, cada uma declarando exatamente `adversarialCases: 10` e `passedCases: 10`. São 590 casos adversariais em dez domínios distintos, sem uma única falha, terminando no mesmo instante.

## O que mudou

Duas regras no `superRefine` de `SkillRegistrySchema`, mais a constante `BATCH_STAMP_THRESHOLD`:

| Regra | Natureza |
|---|---|
| `lastRun` não pode ser posterior a `generatedAt` | Consistência lógica. Não é heurística: é aritmética de datas dentro do próprio arquivo |
| ≥ 3 skills validadas não podem compartilhar um `lastRun` idêntico ao milissegundo | Assinatura de escrita em lote. O limiar de 3 tolera um lote pequeno legítimo e captura o caso em questão |

Três testes novos em `contract.test.ts`: um para cada regra e um garantindo que carimbos distintos continuam aceitos.

## Evidência de falsificação (executada, não inferida)

Os testes foram rodados contra o `contract.ts` **atual** e contra o **corrigido**, com `zod@3.23.8` real:

```
############ CONTRATO ATUAL ############
FALHOU  T1 rejeita lastRun posterior ao generatedAt
         -> nao rejeitou (o gate nao ve o problema)
FALHOU  T2 rejeita carimbo em lote (3 skills, mesmo lastRun)
         -> nao rejeitou (o gate nao ve o problema)
PASSOU  T3 aceita lastRun distintos

REGISTRY REAL (59 skills): PARSEIA (gate cego)

############ CONTRATO CORRIGIDO ############
PASSOU  T1 rejeita lastRun posterior ao generatedAt
PASSOU  T2 rejeita carimbo em lote (3 skills, mesmo lastRun)
PASSOU  T3 aceita lastRun distintos

REGISTRY REAL (59 skills): REJEITADO
   motivo: lastRun (...) is later than generatedAt (...)
   motivo: 59 validated skills share a single identical lastRun (...)
   total de issues: 60
```

Os dois primeiros testes falham contra o código de hoje. É essa falha que justifica o patch.

## O que precisa ser decidido antes do merge

Com o gate corrigido, `.agents/skills/registry.json` passa a ser rejeitado com **60 issues**: 59 por `lastRun` posterior ao `generatedAt`, 1 pelo carimbo compartilhado. O teste que parseia o registro commitado fica vermelho.

Há dois caminhos, e nenhum deles cabe a este PR decidir:

- **Regenerar o registro com execuções reais**, gravando o `lastRun` de cada skill no instante em que sua própria bateria terminou. Preserva o status `validated` onde ele for verdadeiro.
- **Reverter os status para `unverified`** até que haja execução por skill. O contrato aceita `unverified` com `lastRun: null` sem exigir nada.

Mexer no status de 59 skills é decisão de conteúdo do projeto, não correção de inconsistência — por isso este PR fica como draft e não toca no `registry.json`.

## Como verificar

```bash
npm test   # os três testes novos em contract.test.ts
```

Para observar o gate rejeitando o registro atual, basta rodar a suíte: o teste `parses the committed skills/registry.json` falha listando as 60 issues.

## Limitações

- O limiar de 3 é uma escolha. Um lote legítimo de exatamente 2 skills validadas no mesmo milissegundo continua passando.
- A regra não verifica se um `lastRun` corresponde a uma execução que de fato ocorreu — só detecta inconsistências internas ao arquivo. Prova de execução real exigiria artefato de log referenciado por skill, o que não está implementado.
- Não altera `registry.json`, nem os scripts que o geram (`scripts/validate_and_authenticate_all_skills_5x.ts`, `scripts/execute_skill_validation_battery.ts`). Enquanto eles carimbarem em lote, qualquer regeneração volta a ser rejeitada — o que é o comportamento desejado.
