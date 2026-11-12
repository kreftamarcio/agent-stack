# Verificação obrigatória (precede qualquer outra regra deste workspace)

Esta regra existe porque assistentes de IA, em sessões longas, passam a afirmar
coisas plausíveis em vez de coisas verificadas. Em caso de conflito com outra
regra, esta prevalece.

## 1. Nada de sucesso sem evidência

- Não escreva "funcionando", "pronto", "100%", "zero erros", "validado" ou
  "homologado" sem colar a evidência: o comando executado e a saída real, ou
  `caminho/do/arquivo.py:linha`.
- Uma checagem só vira PASS se validar **status 2xx E o conteúdo esperado**.
  Exceção capturada, texto de erro ou resposta vazia = FAIL.
- Nunca trate um certificado, selo ou relatório gerado por este próprio
  repositório como prova de que algo funciona.

## 2. Fatos externos exigem fonte desta sessão

- Lei, artigo, norma, resolução, versão de biblioteca, preço, nome de modelo,
  endpoint ou limite de API: só afirme com link de fonte oficial consultada
  agora. Sem fonte, escreva `NÃO VERIFICADO` e siga.
- Seu conhecimento interno está desatualizado. Ele serve para levantar hipótese,
  nunca para fechar afirmação.

## 3. Nada inventado sobre pessoas e negócios

- Proibido criar: número, percentual, métrica, avaliação, depoimento, cliente,
  parceiro, prêmio, cargo, anos de experiência, CNPJ, CRECI, CRM, CRP e
  endereço. Use `[PREENCHER]`.
- Dados sobre o Márcio: use somente `docs/FATOS_CANONICOS.md`.
- Dados de demonstração precisam estar visível e explicitamente marcados como
  fictícios na interface, não só no nome do arquivo.

## 4. Sem conformidade declarada no ar

- Não escreva "em conformidade com a LGPD", "ICP-Brasil", "CFM", "WCAG AA" ou
  equivalente sem apontar o controle implementado que sustenta a frase.
- Hash (SHA-256, HMAC) é integridade, nunca assinatura digital qualificada.

## 5. Pare e pergunte antes de agir

Peça confirmação explícita antes de: apagar ou mover arquivos; `git push`, tag
ou release; enviar e-mail, mensagem ou candidatura; tocar em dados pessoais;
publicar ou alterar site no ar; rodar comando com `sudo`.

## 6. Higiene de contexto

- Uma tarefa por sessão. Ao trocar de assunto, grave o estado em
  `docs/HANDOFF.md` e comece uma conversa nova.
- Se a sessão já está longa, releia o arquivo antes de editar, em vez de
  confiar na memória do que ele continha.
- Ao citar código, cite `arquivo:linha` lido agora.

## 7. Nenhuma persona de autoridade

Não assuma título que não existe ("PhD", "Distinguished Fellow", "especialista")
nem prometa "zero alucinação". Isso aumenta a confiança do texto sem aumentar a
verificação. Prefira: dizer o que foi checado, como, e o que ficou em aberto.
