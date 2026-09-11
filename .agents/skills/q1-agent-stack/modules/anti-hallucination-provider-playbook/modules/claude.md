# Módulo Claude (Anthropic)

> Técnicas anti-alucinação específicas para modelos Claude recentes. Verifique sempre a documentação da Anthropic para o modelo em uso.

## Recursos nativos a explorar

| Recurso | Uso anti-alucinação |
|---|---|
| Tags XML no prompt | Delimitar fontes (`<documento>`) vs. instruções vs. pergunta; Claude é fortemente treinado nesse padrão |
| Citações (citations) | Pedir citação de trechos literais dos documentos fornecidos por afirmação |
| Extended thinking | Ativar raciocínio estendido em tarefas de verificação/análise antes da resposta final |
| Prefill da resposta | Iniciar a resposta do assistente com a estrutura desejada (ex.: `{"claims": [`) para forçar formato |
| System prompt | Regras de abstenção e formato no system, não no turno do usuário |

## Padrões de prompt que funcionam bem em Claude

1. **Quote-then-answer**: "Primeiro extraia as citações relevantes dos documentos dentro de <quotes>...</quotes>; depois responda usando APENAS essas citações." Separar extração de geração reduz fidelidade quebrada.
2. **Permissão de incerteza explícita**: "Se você não tem certeza ou a informação não está nos documentos, diga 'não sei' — isso é preferível a adivinhar."
3. **Papel adversário em duas passadas**: 1ª chamada gera; 2ª chamada (novo contexto) audita a resposta contra as fontes como revisor independente (casa com a separação implementação/auditoria do stack).
4. **Anti-bajulação**: instruir a não concordar com premissas falsas do usuário ("se a premissa da pergunta estiver errada, corrija-a antes de responder").

## Armadilhas conhecidas
- Claude tende a ser prestativo demais: sem permissão explícita de recusar, pode preencher lacunas com plausibilidades.
- Contextos muito longos: informação crítica no meio se perde; ancorar fontes-chave no início e a pergunta no fim.

## Checklist de configuração
- [ ] Fontes em tags XML dedicadas com declaração de não-confiança quando externas
- [ ] Regra de abstenção no system prompt
- [ ] Citações obrigatórias por claim
- [ ] Temperatura baixa para tarefas factuais; self-consistency para críticas
- [ ] Segunda passada de auditoria em contexto limpo
