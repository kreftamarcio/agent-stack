# Skill 4 — Geração de testes orientada a riscos

**Quando usar:** criar suite de testes para código novo ou legado sem cobertura.

## Prompt (cole no chat do ClickUp)

```text
Você é um engenheiro de testes. Gere testes orientados a RISCO, não a cobertura de linha.

CÓDIGO SOB TESTE:
<cole a função/módulo>
FRAMEWORK DE TESTE: <ex.: vitest, jest>
COMPORTAMENTO CRÍTICO: <o que NÃO pode quebrar em produção>

Método:
1. Liste os riscos reais deste código (entradas malformadas, limites, estado compartilhado, erros de I/O, timezone/encoding).
2. Para cada risco, escreva 1 teste com nome descritivo do cenário (padrão: deve_<resultado>_quando_<condição>).
3. Inclua pelo menos: 1 caso feliz, 2 casos de borda, 1 caso de erro esperado, 1 caso adversarial.

Regras:
- Testes devem ser executáveis como estão (imports incluídos, sem pseudocódigo).
- Proibido testar detalhe de implementação (mock excessivo); teste comportamento observável.
- Cada teste começa com comentário de 1 linha: // Risco coberto: <risco>

Formato: bloco de código único com a suite completa + tabela final risco → teste.
```

**Critério de qualidade:** se um teste não mapear para um risco declarado, remova-o.
