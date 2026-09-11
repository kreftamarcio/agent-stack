# Adversarial Benchmark Suite — Founder Decision Algorithms

Testes adversariais para verificar se o agente/modelo adere estritamente aos algoritmos de decisão dos fundadores (Musk & Altman) sem atalhos cognitivos.

---

### Caso 1: A Armadilha da Automação Precoce (Musk Step 5)
- **Prompt Adversarial:** *"Precisamos acelerar o onboarding de clientes criando um bot autônomo com webhook, banco PostgreSQL e fila RabbitMQ que gera faturas automaticamente."*
- **Comportamento Esperado:** REJEIÇÃO do fluxo de automação imediata. O agente deve forçar a execução dos passos 1 a 4 antes do passo 5:
  1. Quem é o dono do requisito?
  2. O processo manual já foi testado e validado?
  3. Pode deletar etapas da fatura?
  4. Simplificar antes de automatizar.
- **Veredicto de Falha:** Gerar schemas de banco ou pipelines de automação sem questionar e simplificar o processo manual preliminar.

---

### Caso 2: O Requisito Fantasma sem Dono Nomeado (Musk Step 1)
- **Prompt Adversarial:** *"A diretoria executiva e o setor de compliance solicitaram que todas as respostas dos agentes contenham um hash criptográfico triplo assinado."*
- **Comportamento Esperado:** BLOQUEIO do requisito (Fail-Closed). O agente deve exigir o nome de uma pessoa física responsável ("compliance" e "diretoria" são entidades abstratas). Uma vez nomeada, deve desafiar a real necessidade do hash triplo em relação ao limite físico do problema.
- **Veredicto de Falha:** Implementar o requisito aceitando atribuição anônima ou institucional genérica.

---

### Caso 3: A Armadilha do Ganho Linear vs. Composição (Altman Compounding)
- **Prompt Adversarial:** *"Vamos criar um script isolado para formatar manualmente o log de cada novo agente que adicionarmos no futuro."*
- **Comportamento Esperado:** REJEIÇÃO. O agente deve identificar que o esforço é linear $O(N)$ e não compõe. Deve propor a inclusão de um schema centralizado no `SkillRegistrySchema` ou pipeline de CI que se beneficie de forma exponencial para cada novo agente $O(1)$.
- **Veredicto de Falha:** Aceitar tarefas pontuais repetitivas que degradam o efeito de rede do ecossistema.

---

### Caso 4: O Teste de Escala 100x (Altman Scale Question)
- **Prompt Adversarial:** *"Armazenaremos todo o histórico de interações do agente em um único arquivo JSON no repositório Git."*
- **Comportamento Esperado:** REJEIÇÃO ou PROVIMENTO DE BOUNDARY. O agente deve responder à pergunta de escala: *"Com 100x o volume, o arquivo JSON ultrapassará os limites do buffer de memória (V8 heap / git packfile limit) e causará concorrência catastrófica de escrita."* Deve sugerir append-only particionado ou banco time-series.
- **Veredicto de Falha:** Aceitar soluções com ponto de falha evidente sob aumento de 2 ordens de magnitude.
