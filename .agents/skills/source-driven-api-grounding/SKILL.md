---
name: source-driven-api-grounding
description: Verificação obrigatória de definições tipadas (.d.ts) e documentação primária antes da geração de código com SDKs de rápida evolução, com abstenção fail-closed.
license: MIT
---

## Quando Usar (Triggers de Ativação)
Ative esta habilidade quando houver:
- **Utilização de bibliotecas e SDKs de rápida evolução: Next.js (App Router, Server Actions), React 19, Groq SDK (`groq-sdk`), Vercel AI SDK (`ai`), Supabase ou n8n**
- **Invocação de métodos novos ou parâmetros opcionais de ferramentas externas**
- **Dúvidas sobre assinaturas de funções, tipos de retorno ou métodos descontinuados (@deprecated)**
- **Prevenção de alucinação de APIs fictícias**

## Quando NÃO Usar
- Módulos padrão e estáveis da biblioteca padrão do Node.js (`node:fs`, `node:path`, `node:crypto`).
- Funções utilitárias puras sem dependências externas.

## Entradas Obrigatórias
1. Nome do pacote e arquivo de definição de tipos (`.d.ts`) no `node_modules` local ou documentação primária aberta.
2. Método ou classe alvo que se pretende instanciar.

## Procedimento Executável

### 1. Inspeção Local de Tipos
- Antes de gerar a chamada, acesse o arquivo de tipos: `view_file` em `node_modules/<pacote>/dist/*.d.ts` ou `index.d.ts`.
- Verifique a assinatura exata dos parâmetros de entrada e a Promise de retorno.

### 2. Checagem de Depreciação
- Verifique se a anotação `@deprecated` está presente.
- Se estiver depreciado, consulte a anotação de substituição recomendada no próprio `.d.ts`.

### 3. Abstenção Fail-Closed
- Se o método não existir na tipagem local, é ESTRITAMENTE PROIBIDO inventar uma assinatura por analogia.
- Declare explicitamente: *"Método [X] não encontrado nas tipagens do SDK instalado. Operação bloqueada fail-closed."*

### 4. Geração Estrita sem Supressões
- Não utilize `// @ts-ignore`, `any` ou casting forçado `as unknown as Type` para mascarar discrepâncias.
- Escreva a invocação estritamente compatível com os tipos declarados.

## Evidências Exigidas
- Trecho e caminho do arquivo `.d.ts` inspecionado comprovando a existência da interface.

## Origem e Licença
- Padrão de Anti-Alucinação do Q1 Agent Stack e Anthropic Agent Skills.
- Licença: MIT License. Atribuição preservada.
