# Módulo OpenAI

> Técnicas anti-alucinação específicas para modelos OpenAI recentes (famílias GPT e modelos de raciocínio). Verifique sempre a documentação da OpenAI para o modelo em uso.

## Recursos nativos a explorar

| Recurso | Uso anti-alucinação |
|---|---|
| Structured Outputs (JSON Schema, strict) | Saída conforme schema com enums fechados: elimina campos/valores inventados |
| Function calling estrito | Parâmetros validados por schema; a ferramenta não recebe argumentos fabricados fora do contrato |
| Logprobs | Monitorar confiança token-a-token em respostas factuais; baixa probabilidade em entidade = sinal de fabricação |
| Seed/determinismo | Reprodutibilidade de avaliações (mesma pergunta, mesma resposta) para medir taxa de alucinação |
| Modelos de raciocínio | Usar para verificação multi-etapa (CoVe) e checagem de consistência lógica |

## Padrões de prompt que funcionam bem em OpenAI

1. **Schema-first**: definir o JSON Schema ANTES do prompt; incluir campo obrigatório `evidencia` por claim e enum `confianca: [alta, media, baixa, nao_encontrado]`.
2. **Developer/system message com hierarquia**: regras de abstenção e fontes permitidas na mensagem de maior privilégio; conteúdo externo sempre no turno de menor privilégio.
3. **Verificação em cadeia com raciocínio**: modelo de raciocínio audita a resposta do modelo rápido (pipeline barato-gera / caro-verifica).
4. **RAG com recusa tipada**: instruir a retornar `{"status": "nao_encontrado"}` quando o contexto recuperado não contém a resposta, em vez de texto livre.

## Armadilhas conhecidas
- JSON mode simples (sem schema strict) garante JSON válido, NÃO conteúdo correto: usar strict.
- Respostas longas de modelos não-raciocínio degradam no fim: pedir claims curtos e atômicos.
- Function calling: o modelo pode alucinar QUANDO chamar a função; validar pré-condições no código, não confiar no julgamento do modelo.

## Checklist de configuração
- [ ] Structured Outputs strict com campo `evidencia` obrigatório
- [ ] Enum de abstenção (`nao_encontrado`) no schema
- [ ] Temperatura 0-0.2 para factual; seed fixo em evals
- [ ] Logprobs monitorados em claims críticos
- [ ] Verificador de raciocínio na retaguarda para respostas de alto risco
