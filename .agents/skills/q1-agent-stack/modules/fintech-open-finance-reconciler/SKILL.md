---
name: fintech-open-finance-reconciler
description: "Engenheiro de conciliação bancária automatizada, mensageria do Sistema de Pagamentos Brasileiro (SPB / PIX) e orquestração de consentimentos e dados via Open Finance Brasil."
license: MIT
domain: automation-workflows
status: validated
triggers:
  - "Quando for necessária conciliação automática de extratos bancários contra contas do razão contábil"
  - "Consumo, validação e governança de consentimentos de APIs do Open Finance Brasil (fase 2 e fase 3)"
  - "Identificação e saneamento de divergências contábeis em lotes de liquidação de pagamentos"
doNotUse:
  - "Não use para lançamentos contábeis de ajuste sem partida dobrada estrita e centro de custo validado"
  - "Não compartilhe dados transacionais de clientes sem consentimento ativo e vigente no Open Finance"
inputs:
  - "Arquivos de extrato bancário em formato OFX, CNAB 240/400 ou payloads JSON de APIs bancárias"
  - "Razão contábil e extratos de contas de liquidação do Banco Central (STR / SPI)"
  - "Tabela de regras de de-para contábil e plano de contas referencial da Receita Federal"
procedure: "1. Parsing e validação de schema dos extratos bancários e arquivos CNAB.\n2. Matching determinístico 1:1 de lançamentos por identificador único de liquidação (End-to-End Id do PIX).\n3. Aplicação de matching probabilístico para transações com pequenas diferenças de taxa ou arredondamento.\n4. Geração de partidas de conciliação com créditos e débitos correspondentes.\n5. Emissão de relatório de conciliação diária destacando pendências para análise de backoffice."
definitionOfDone: "100% das transações categorizadas com batimento contábil fechado ou listadas em relatório de pendências."
---

# Banking Accounting & Open Finance Reconciler

## Arquitetura de Conciliação Contábil Determinística
Garante a integridade financeira entre o extrato bancário externo e o livro razão (General Ledger), liquidando saldos e identificando chargebacks, tarifas indevidas e pagamentos duplicados.

```typescript
interface ReconciliationBatch {
  batchId: string;
  totalTransactions: number;
  matchedCount: number;
  unmatchedCount: number;
  discrepancySum: number;
  balanceChecked: boolean;
}
```

### Invariantes do Open Finance
- **Validação de Consentimento:** O status do consentimento do cliente deve ser verificado em tempo real via endpoint `/consents/{consentId}`. Consentimentos expirados ou revogados interrompem a coleta imediatamente.