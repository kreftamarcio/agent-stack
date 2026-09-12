---
name: sota-ast-tree-sitter-refactor
description: Refatoração de código determinística e cirúrgica através de análise de AST e Tree-sitter para preservação de semântica e zero-drift.
license: MIT
---

# SOTA AST Tree Sitter Refactor

## Padrão de Engenharia
- **Gramática Formal:** Inspeção direta da árvore de sintaxe concreta (CST) e abstrata (AST).
- **Substituições Determinísticas:** Modificações pontuais em nós específicos sem reescrever arquivos inteiros, garantindo integridade de comentários e formatação.
- **Validação de Regressão:** Comparação estrutural de AST antes e após a refatoração.

```typescript
import Parser from "tree-sitter";
import TypeScript from "tree-sitter-typescript";

const parser = new Parser();
parser.setLanguage(TypeScript.typescript);
const tree = parser.parse("const x: number = 42;");
```

## Limitações & Quando Não Usar
- Para edições triviais de 1 linha de texto plano, preferir ferramentas de substituição direta de substring.
