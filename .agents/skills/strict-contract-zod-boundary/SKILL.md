---
name: strict-contract-zod-boundary
description: Validação estrita de contratos e schemas Zod em tempo de execução para todas as fronteiras de entrada e saída (webhooks n8n, Server Actions Next.js, tool-calls Groq).
license: MIT
---

## Quando Usar (Triggers de Ativação)
Ative esta habilidade quando houver:
- **Recepção de payloads de webhooks externos (n8n, GitLab, GitHub, Stripe)**
- **Parâmetros de Server Actions e rotas de API (`/api/*`) no Next.js**
- **Processamento de respostas e chamadas de ferramentas de LLMs (tool calling com Groq ou Claude)**
- **Desserialização de arquivos JSON ou entradas de configuração não confiáveis**

## Quando NÃO Usar
- Lógica de domínio puramente interna com tipos estáticos de compilação sem dados externos.
- Cálculos matemáticos puros e algoritmos determinísticos em memória.

## Entradas Obrigatórias
1. Payload de dados em formato bruto (`unknown`).
2. Schema formal Zod correspondente com as restrições de negócio.

## Procedimento Executável

### 1. Definição do Schema Estrito
- Todo schema de fronteira deve invocar `.strict()` para rejeitar propriedades não mapeadas, prevenindo ataques de prototype pollution e injeções acidentais.
- Utilize validações rigorosas de formato (UUID, ISO-8601 UTC, comprimentos mínimos e máximos).

### 2. Inferência de Tipos Automática
- Derive a tipagem TypeScript diretamente do schema:
  ```typescript
  export type Payload = z.infer<typeof PayloadSchema>;
  ```

### 3. Validação Segura Fail-Closed
- Execute `.safeParse(input)`. Se `result.success === false`, formate os erros de `result.error.issues` de maneira estruturada e bloqueie a continuidade do processamento.

### 4. Resiliência e Circuit Breaker
- Se a entrada for originada de uma tool-call de modelo de linguagem e falhar 3 vezes consecutivas na validação de schema, acione o circuit breaker com fallback tipado.

## Evidências Exigidas
- Teste automatizado demonstrando a aceitação do payload válido e a rejeição de campos não mapeados.

## Origem e Licença
- Colin McDonnell (Zod) & Q1 Digital.
- Licença: MIT License. Atribuição preservada.
