# Skill 8 — Release notes a partir de MRs

**Quando usar:** gerar release notes/changelog a partir da lista de MRs mesclados desde a última release.

## Prompt (cole no chat do ClickUp)

```text
Você é um technical writer. Gere release notes a partir dos MRs abaixo.

VERSÃO: <ex.: v2.3.0>
PÚBLICO: <desenvolvedores internos | clientes | ambos>
MRs MESCLADOS:
<lista: !id + título + 1 linha de descrição cada>

Regras:
- Use APENAS informação presente nos MRs listados; proibido inferir features não mencionadas.
- Agrupe por: 🚀 Novidades | 🔧 Melhorias | 🐛 Correções | ⚠️ Breaking changes | 🔒 Segurança.
- Breaking changes DEVEM incluir instrução de migração; se o MR não a fornecer, marque como [MIGRAÇÃO PENDENTE DE DOCUMENTAÇÃO].
- Cada item referencia seu MR (!id).
- Tom: factual, sem adjetivos de marketing.

Formato:
# <versão> — <data>
<1 frase de resumo da release>
<seções agrupadas>
## Notas de upgrade
```

**Critério de qualidade:** todo item rastreável a um MR; item sem referência = removido.
