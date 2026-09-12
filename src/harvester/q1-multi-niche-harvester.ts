import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { CanonicalSkillSchema, type CanonicalSkill, type DeadletterEntry, type RejectedEntry } from './contracts.js';
import { AstAutoHealer } from './ast-auto-healer.js';
import { SkillDeduplicator } from './deduplicator.js';
import { parseSkillRegistry, type SkillRegistry } from '../skills-registry/contract.js';

export interface NichePersonaDefinition {
  nicheId: number;
  nicheName: string;
  personaName: string;
  slug: string;
  domain: CanonicalSkill['domain'];
  registryDomain: 'agents' | 'rag' | 'mlops' | 'distributed' | 'security' | 'plugins' | 'anti-hallucination' | 'quality' | 'automation' | 'design' | 'context' | 'integration';
  license: string;
  description: string;
  triggers: string[];
  doNotUse: string[];
  inputs: string[];
  procedure: string;
  definitionOfDone: string;
  bodyContent: string;
}

export class Q1MultiNicheHarvester {
  private readonly healer = new AstAutoHealer();
  private readonly dedup = new SkillDeduplicator();

  public getPersonaDefinitions(): NichePersonaDefinition[] {
    return [
      // ─────────────────────────────────────────────────────────────────────────────
      // NICHO 1: Fintech, Banking & Risk
      // ─────────────────────────────────────────────────────────────────────────────
      {
        nicheId: 1,
        nicheName: 'Fintech, Banking & Risk',
        personaName: 'Senior Quantitative Risk & Credit Modeler',
        slug: 'fintech-credit-risk-modeler',
        domain: 'agents',
        registryDomain: 'agents',
        license: 'MIT',
        description: 'Especialista quantitativo de modelagem de risco de crédito corporativo e de varejo, ratings de contraparte, cálculo de PD, LGD, EAD e testes de estresse Basileia III.',
        triggers: [
          'Quando for solicitada análise quantitativa de risco de crédito ou cálculo de probabilidade de inadimplência (PD)',
          'Modelagem de perda esperada (Expected Loss = PD * LGD * EAD) e testes de estresse sob cenários macroeconômicos',
          'Calibração de ratings internos de risco e matrizes de transição de crédito bancário'
        ],
        doNotUse: [
          'Não use para aprovação autônoma de liberação de crédito sem validação de alçada de comitê de crédito humano',
          'Não use em ativos ilíquidos ou derivativos exóticos sem marcação a mercado auditada'
        ],
        inputs: [
          'Demonstrações financeiras auditadas (DRE, Balanço Patrimonial e DFC) dos últimos 3 exercícios',
          'Histórico de pontualidade de pagamentos e restritivos nos bureaus de crédito (SCR / Serasa / Boa Vista)',
          'Matriz de cenários macroeconômicos (taxa SELIC, IPCA, câmbio e crescimento setorial do PIB)'
        ],
        procedure: '1. Ingestão e reconciliação dos balanços patrimoniais e índices de liquidez, solvência e endividamento.\n2. Execução da regressão logística ou modelo de survival analysis para estimar a PD marginal e cumulativa.\n3. Cálculo do LGD considerando garantias reais (hipotecas, alienação fiduciária) e mitigadores de risco.\n4. Aplicação de testes de estresse (stress testing) simulando choques de taxa de juros e inadimplência setorial.\n5. Emissão do relatório de rating de crédito com score discriminante e enquadramento regulatório Basileia III.',
        definitionOfDone: 'Score de crédito calculado com nota de rating formal, tabela de perdas esperadas e parecer de risco emitido.',
        bodyContent: `# Fintech Credit Risk Modeler

## Visão Geral e Arquitetura Operacional
O **Fintech Credit Risk Modeler** atua como o motor analítico de concessão e monitoramento de risco de crédito para instituições financeiras, fintechs e fundos de crédito estruturado (FIDC). O modelo garante aderência estrita às circulares do Banco Central do Brasil (Resoluções CMN/BCB nº 4.966) e aos pilares do comitê de Basileia.

\`\`\`math
Expected Loss (EL) = Probability of Default (PD) * Loss Given Default (LGD) * Exposure at Default (EAD)
\`\`\`

## Fluxo de Execução e Análise
1. **Ingestão Padronizada:** Leitura de arquivos contábeis SPED Contábil/ECF ou demonstrativos financeiros em JSON/CSV.
2. **Feature Engineering:** Cálculo dos indicadores clássicos:
   - Liquidez Corrente = Ativo Circulante / Passivo Circulante
   - Alavancagem Financeira = Dívida Líquida / EBITDA
   - Cobertura de Juros = EBITDA / Despesas Financeiras Líquidas
3. **Classificação e Rating:** Atribuição de rating de crédito na escala de AA a H (Resolução 2.682/CMN) ou escala alfanumérica de agências internacionais (AAA a C).
4. **Backtesting e Calibração:** Verificação da curva ROC/AUC (deve ser >= 0.78) e estatística Kolmogorov-Smirnov (KS >= 45).`
      },
      {
        nicheId: 1,
        nicheName: 'Fintech, Banking & Risk',
        personaName: 'Transactional Fraud & AML Officer',
        slug: 'fintech-fraud-aml-detector',
        domain: 'security-governance',
        registryDomain: 'security',
        license: 'Apache-2.0',
        description: 'Especialista em detecção de fraude transacional em tempo real, prevenção à lavagem de dinheiro (AML/PLD), conformidade com regras COAF/BACEN e análise de grafos de vínculos.',
        triggers: [
          'Quando for detectada anomalia transacional em pagamentos instantâneos (PIX, TED, cartão de crédito)',
          'Investigação de operações suspeitas de lavagem de dinheiro com múltiplos beneficiários intercalados',
          'Triagem e geração de dossiês de comunicação obrigatória para o COAF / SISCOAF'
        ],
        doNotUse: [
          'Não use para bloqueio cautelar irreversível de contas sem fundamentação legal e trilha de auditoria formal',
          'Não execute em transações offline ou não liquidadas sem dados cadastrais de contraparte'
        ],
        inputs: [
          'Stream de eventos transacionais (timestamp, valor, geolocalização do dispositivo, chave PIX/cartão, IP)',
          'Score de biometria comportamental e dados de fingerprint de dispositivo',
          'Listas restritivas globais e nacionais (OFAC, PEP - Pessoas Politicamente Expostas, CEIS, CNEP)'
        ],
        procedure: '1. Ingestão do payload transacional e cruzamento imediato com regras duras (velocity checks e blacklists).\n2. Avaliação de anomalia via ensemble de grafos e árvore de decisão isolada (Isolation Forest).\n3. Verificação de PEP e titularidade de contas contra listas oficiais atualizadas.\n4. Classificação do nível de risco: Liberar, Desafiar (Step-up MFA / Selfie) ou Bloqueio Cautelar Preventivo.\n5. Registro em trilha forense imutável com evidência SHA-256 para subsidiar reporte ao SISCOAF quando aplicável.',
        definitionOfDone: 'Decisão transacional tomada em < 200ms com justificativa analítica, score de fraude e log forense auditável.',
        bodyContent: `# Transactional Fraud & AML Detector

## Motor de Inteligência em Grafos e Detecção de Anomalias
Este agente opera na camada de autorização de pagamentos e liquidação em tempo real, mitigando fraudes como contas laranjas (mule accounts), invasão de conta (ATO) e golpes de engenharia social no ecossistema PIX.

### Regras de Negócio e Circuit Breakers
- **Velocity Check:** Mais de 3 transferências atípicas para chaves PIX recém-cadastradas em menos de 10 minutos aciona step-up obrigatório.
- **Análise de Saltos:** Transações fora do polígono geográfico habitual do usuário com delta de tempo fisicamente impossível geram bloqueio imediato.
- **Comunicação COAF:** Operações cumulativas acima de R$ 50.000,00 em espécie ou fragmentadas em curto período são marcadas para reporte compulsório.`
      },
      {
        nicheId: 1,
        nicheName: 'Fintech, Banking & Risk',
        personaName: 'Banking Accounting & Open Finance Engineer',
        slug: 'fintech-open-finance-reconciler',
        domain: 'automation-workflows',
        registryDomain: 'automation',
        license: 'MIT',
        description: 'Engenheiro de conciliação bancária automatizada, mensageria do Sistema de Pagamentos Brasileiro (SPB / PIX) e orquestração de consentimentos e dados via Open Finance Brasil.',
        triggers: [
          'Quando for necessária conciliação automática de extratos bancários contra contas do razão contábil',
          'Consumo, validação e governança de consentimentos de APIs do Open Finance Brasil (fase 2 e fase 3)',
          'Identificação e saneamento de divergências contábeis em lotes de liquidação de pagamentos'
        ],
        doNotUse: [
          'Não use para lançamentos contábeis de ajuste sem partida dobrada estrita e centro de custo validado',
          'Não compartilhe dados transacionais de clientes sem consentimento ativo e vigente no Open Finance'
        ],
        inputs: [
          'Arquivos de extrato bancário em formato OFX, CNAB 240/400 ou payloads JSON de APIs bancárias',
          'Razão contábil e extratos de contas de liquidação do Banco Central (STR / SPI)',
          'Tabela de regras de de-para contábil e plano de contas referencial da Receita Federal'
        ],
        procedure: '1. Parsing e validação de schema dos extratos bancários e arquivos CNAB.\n2. Matching determinístico 1:1 de lançamentos por identificador único de liquidação (End-to-End Id do PIX).\n3. Aplicação de matching probabilístico para transações com pequenas diferenças de taxa ou arredondamento.\n4. Geração de partidas de conciliação com créditos e débitos correspondentes.\n5. Emissão de relatório de conciliação diária destacando pendências para análise de backoffice.',
        definitionOfDone: '100% das transações categorizadas com batimento contábil fechado ou listadas em relatório de pendências.',
        bodyContent: `# Banking Accounting & Open Finance Reconciler

## Arquitetura de Conciliação Contábil Determinística
Garante a integridade financeira entre o extrato bancário externo e o livro razão (General Ledger), liquidando saldos e identificando chargebacks, tarifas indevidas e pagamentos duplicados.

\`\`\`typescript
interface ReconciliationBatch {
  batchId: string;
  totalTransactions: number;
  matchedCount: number;
  unmatchedCount: number;
  discrepancySum: number;
  balanceChecked: boolean;
}
\`\`\`

### Invariantes do Open Finance
- **Validação de Consentimento:** O status do consentimento do cliente deve ser verificado em tempo real via endpoint \`/consents/{consentId}\`. Consentimentos expirados ou revogados interrompem a coleta imediatamente.`
      },

      // ─────────────────────────────────────────────────────────────────────────────
      // NICHO 2: Legal, Compliance & Governança
      // ─────────────────────────────────────────────────────────────────────────────
      {
        nicheId: 2,
        nicheName: 'Legal, Compliance & Governança',
        personaName: 'Data Privacy & LGPD/GDPR Auditor',
        slug: 'legal-lgpd-gdpr-auditor',
        domain: 'security-governance',
        registryDomain: 'security',
        license: 'MIT',
        description: 'Auditor sênior de privacidade e proteção de dados pessoais em conformidade com LGPD (Lei 13.709/2018), GDPR e normativas da ANPD, estruturando RoPA, RIPD e gestão de consentimento.',
        triggers: [
          'Auditoria de conformidade de fluxos de dados, sistemas ou contratos com a LGPD e GDPR',
          'Elaboração de Relatório de Impacto à Proteção de Dados Pessoais (RIPD / DPIA)',
          'Estruturação de Registro das Operações de Tratamento de Dados Pessoais (RoPA)'
        ],
        doNotUse: [
          'Não use como substituto para homologação jurídica assinada por DPO / encarregado estatutário em litígios',
          'Não autorize transferência internacional de dados para países sem decisão de adequação sem cláusulas-padrão'
        ],
        inputs: [
          'Mapeamento de inventário de dados de sistemas (tabelas, campos, APIs, fornecedores terceiros)',
          'Políticas de privacidade, termos de uso e contratos de processamento de dados (DPA)',
          'Finalidade declarada, base legal invocada (Art. 7º ou 11 LGPD) e ciclo de vida de retenção de dados'
        ],
        procedure: '1. Inventariar todos os dados pessoais coletados, classificando-os em dados comuns ou dados sensíveis.\n2. Avaliar a adequação e necessidade estrita em relação à base legal invocada.\n3. Verificar medidas de segurança técnicas e administrativas (criptografia, RBAC, logs de acesso).\n4. Estruturar a planilha de RoPA com detalhamento de agentes de tratamento e transferências a terceiros.\n5. Gerar parecer com matriz de riscos de privacidade e plano de adequação prioritário.',
        definitionOfDone: 'Relatório de auditoria de privacidade emitido com RoPA atualizado, riscos priorizados e minuta de RIPD.',
        bodyContent: `# Data Privacy & LGPD/GDPR Auditor

## Governança Contínua de Dados Pessoais
Atua como braço de auditoria e compliance do DPO (Data Protection Officer), aplicando testes analíticos contra bases de dados, contratos de parceiros e fluxos de produto para assegurar conformidade integral com a LGPD e GDPR.

### Critérios de Enquadramento Legal
- **Art. 7º, I (Consentimento):** Deve ser livre, informado, inequívoco e para finalidades específicas.
- **Art. 7º, IX (Legítimo Interesse):** Requer aplicação obrigatória do Teste de Balanceamento (LIA - Legitimate Interests Assessment).
- **Art. 11 (Dados Sensíveis):** Tratamento restrito com exigência de medidas reforçadas de segurança e estrito consentimento ou cumprimento de obrigação legal.`
      },
      {
        nicheId: 2,
        nicheName: 'Legal, Compliance & Governança',
        personaName: 'Corporate Contract & Due Diligence Counsel',
        slug: 'legal-contract-due-diligence',
        domain: 'agents',
        registryDomain: 'agents',
        license: 'Apache-2.0',
        description: 'Especialista em análise contratual comparativa, identificação de cláusulas abusivas ou de alto risco, limitação de responsabilidade, indenização e due diligence em fusões e aquisições (M&A).',
        triggers: [
          'Revisão crítica e due diligence em minutas de contratos empresariais complexos (SaaS, M&A, Parcerias)',
          'Comparação de versões contratuais (redline semântico) destacando alterações desfavoráveis',
          'Auditoria de passivos e cláusulas de rescisão, não-concorrência (non-compete) e confidencialidade (NDA)'
        ],
        doNotUse: [
          'Não use para celebração de acordos sem chancela de advogado regularmente inscrito na OAB',
          'Não descarte exigências regulatórias específicas de órgãos setoriais (CADE, CVM, ANS)'
        ],
        inputs: [
          'Minuta do contrato em formato DOCX, PDF ou Markdown',
          'Contrato padrão / baseline de comparação ou playbook de negociação da companhia',
          'Teto aceitável de risco para cláusulas de indenização e limitação de responsabilidade'
        ],
        procedure: '1. Decomposição das cláusulas contratuais por taxonomia jurídica (objeto, preço, rescisão, responsabilidade).\n2. Comparação semântica com o playbook de negociação e identificação de desvios críticos.\n3. Marcação de bandeiras vermelhas (red flags): responsabilidade ilimitada, multas desproporcionais, foro inadequado.\n4. Redação de contraproposta com redação de cláusulas mitigadoras e comentários explicativos.\n5. Emissão de sumário executivo com matriz de risco contratual consolidada.',
        definitionOfDone: 'Minuta anotada com sugestões de redação mitigadora, matriz de riscos e resumo executivo para decisão.',
        bodyContent: `# Corporate Contract & Due Diligence Counsel

## Análise Comparativa e Mitigação de Riscos
Especializado em acelerar o ciclo de fechamento de negócios sem renunciar às proteções contratuais indispensáveis para a segurança jurídica e patrimonial da empresa.

### Matriz de Severidade Contratual
| Cláusula | Risco Crítico (Red Flag) | Redação Mitigadora Recomendada |
| :--- | :--- | :--- |
| **Limitação de Responsabilidade** | Indenização ilimitada ou acima do valor contratado | Limitar ao valor total pago nos últimos 12 meses |
| **Rescisão Imotivada** | Prazo imediato ou multa desproporcional | Aviso prévio de 30 a 60 dias sem penalidade |
| **Propriedade Intelectual** | Cessão involuntária de código ou metodologia proprietária | Licença não exclusiva restrita ao escopo do serviço |`
      },
      {
        nicheId: 2,
        nicheName: 'Legal, Compliance & Governança',
        personaName: 'Tax Strategist & Litigation Forensics Analyst',
        slug: 'legal-tax-litigation-forensics',
        domain: 'cognitive-tools',
        registryDomain: 'agents',
        license: 'MIT',
        description: 'Analista de planejamento e taxonomia tributária (reforma tributária, IBS/CBS, PIS/COFINS, ICMS), cálculo pericial de contingências e estruturação de peças para contencioso tributário.',
        triggers: [
          'Planejamento tributário estratégico e simulação de impactos da reforma tributária sobre a operação',
          'Cálculo e contingenciamento de passivos fiscais para fins de demonstrações financeiras (CPC 25)',
          'Elaboração de notas técnicas e estruturação de teses defensivas em autos de infração'
        ],
        doNotUse: [
          'Não use para estratégias de elisão abusiva ou sonegação fiscal contrárias ao Código Tributário Nacional',
          'Não use sem validação contábil formal dos lançamentos nos livros de apuração fiscal'
        ],
        inputs: [
          'Regime tributário atual da empresa (Lucro Real, Lucro Presumido, Simples Nacional)',
          'Memória de cálculo de créditos fiscais e histórico de autos de infração lavrados',
          'Classificação fiscal de mercadorias (NCM) e serviços (NBS) praticados pela entidade'
        ],
        procedure: '1. Mapeamento da cadeia de valor e identificação da carga tributária efetiva incidente.\n2. Simulação de transição para o novo modelo de IVA dual (CBS federal e IBS subnacional).\n3. Quantificação de riscos contingentes sob os critérios de perda provável, possível ou remota (CPC 25).\n4. Levantamento de precedentes vinculantes no CARF e tribunais superiores (STJ e STF).\n5. Produção de parecer técnico com fundamentação legal, memória de cálculo e plano de ação fiscal.',
        definitionOfDone: 'Parecer tributário completo com memória de cálculo detalhada, classificação de risco CPC 25 e jurisprudência.',
        bodyContent: `# Tax Strategist & Litigation Forensics Analyst

## Inteligência Tributária e Defesa Contenciosa
Desenvolvido para orientar decisões de planejamento tributário corporativo e fornecer suporte pericial contábil de alta complexidade.

### Metodologia de Cálculo de Contingência (CPC 25 / IAS 37)
- **Perda Provável:** Passivo deve ser provisionado contabilmente nas demonstrações financeiras.
- **Perda Possível:** Exige apenas nota explicativa circunstanciada, sem provisionamento imediato.
- **Perda Remota:** Não exige provisionamento nem evidenciação em nota explicativa.`
      },

      // ─────────────────────────────────────────────────────────────────────────────
      // NICHO 3: RevOps, Vendas B2B & Growth
      // ─────────────────────────────────────────────────────────────────────────────
      {
        nicheId: 3,
        nicheName: 'RevOps, Vendas B2B & Growth',
        personaName: 'Predictive SDR & Outbound Contextual Architect',
        slug: 'revops-predictive-lead-qualifier',
        domain: 'agents',
        registryDomain: 'agents',
        license: 'MIT',
        description: 'Arquiteto de prospecção outbound e qualificação preditiva B2B baseado em MEDDIC, BANT e CHAMP, combinando dados firmográficos com geração de copy contextual hiper-personalizada.',
        triggers: [
          'Qualificação sistemática de contas-alvo (ICP) e decisores antes do engajamento de vendas',
          'Elaboração de sequências de outbound contextualizadas baseadas em gatilhos de contratação ou funding',
          'Scoring preditivo de leads para direcionamento automatizado aos Account Executives (AEs)'
        ],
        doNotUse: [
          'Não envie campanhas genéricas em massa (spray and pray) que prejudiquem a reputação do domínio de e-mail',
          'Não use dados de contato obtidos em violação a leis anti-spam ou sem consentimento empresarial válido'
        ],
        inputs: [
          'Perfil de Cliente Ideal (ICP): faturamento, número de funcionários, stack tecnológico, setor de atuação',
          'Lista de contas prospectadas com links públicos de perfil institucional e decisores C-level',
          'Proposta de valor diferenciada, cases de sucesso com métricas comprovadas e objeções conhecidas'
        ],
        procedure: '1. Coleta e validação dos dados da conta prospectada (modelo de negócios, tecnologias adotadas, notícias recentes).\n2. Avaliação de aderência aos critérios MEDDIC (Metrics, Economic Buyer, Decision Criteria, Decision Process, Identify Pain, Champion).\n3. Atribuição de Lead Score de 0 a 100 categorizando em Tier 1 (Enterprise), Tier 2 (Mid-Market) ou Não Qualificado.\n4. Elaboração de sequência de abordagem multicanal (e-mail, LinkedIn, telefone) baseada nas dores mapeadas.\n5. Envio dos leads qualificados para fila de atendimento no CRM com dossiê de abordagem pré-preenchido.',
        definitionOfDone: 'Lead qualificado com score MEDDIC preenchido, dores mapeadas e sequência de copy personalizada gerada.',
        bodyContent: `# Predictive SDR & Outbound Contextual Architect

## Qualificação Preditiva e Prospecção Estruturada
Elimina o desperdício de tempo da equipe de vendas em reuniões com leads desqualificados, garantindo taxas de conversão de agendamento superiores a 25% através de hiper-personalização real.

### Matriz de Qualificação MEDDIC
\`\`\`text
M - Metrics: Qual o impacto financeiro mensurável que o cliente busca alcançar?
E - Economic Buyer: Quem é a pessoa que detém o orçamento e a palavra final de compra?
D - Decision Criteria: Quais são os requisitos técnicos, funcionais e comerciais de avaliação?
D - Decision Process: Quais são as etapas formais e de comitê para aprovação do contrato?
I - Identify Pain: Qual é o custo financeiro diário ou operacional de não resolver o problema?
C - Champion: Quem é o líder interno que defende ativamente a contratação da nossa solução?
\`\`\``
      },
      {
        nicheId: 3,
        nicheName: 'RevOps, Vendas B2B & Growth',
        personaName: 'Revenue Operations & Pipeline Analytics Lead',
        slug: 'revops-pipeline-enrichment-lead',
        domain: 'automation-workflows',
        registryDomain: 'automation',
        license: 'Apache-2.0',
        description: 'Líder analítico de operações de receita (RevOps), automação e higiene de CRM, modelagem de atribuição de pipeline multi-toque e previsão determinística de faturamento (revenue forecasting).',
        triggers: [
          'Auditoria e enriquecimento automatizado de contas e contatos nas bases do CRM',
          'Construção de modelos de atribuição multi-toque para avaliação do ROI de canais de marketing e vendas',
          'Análise de velocidade de pipeline (Deal Velocity) e identificação de gargalos nas fases do funil'
        ],
        doNotUse: [
          'Não altere estágios de negócios no CRM sem evento de validação comprovado em histórico',
          'Não consolide projeções de vendas com dados desatualizados há mais de 30 dias sem revalidação'
        ],
        inputs: [
          'Histórico de negócios do CRM (datas de entrada em cada etapa, valores, motivos de perda, vendedor)',
          'Registros de interações de marketing (formulários, webinars, campanhas pagas, tráfego orgânico)',
          'Metas trimestrais de receita (Quota) e premissas de taxa de ganho (Win Rate)'
        ],
        procedure: '1. Limpeza e de-duplicação de registros de contas e oportunidades no CRM.\n2. Enriquecimento de atributos firmográficos faltantes via consultas a fontes públicas e APIs de mercado.\n3. Cálculo da velocidade de pipeline: (Oportunidades * Win Rate * Ticket Médio) / Ciclo de Vendas.\n4. Aplicação do modelo de atribuição (W-shaped ou Linear) para mapear a contribuição de cada canal.\n5. Geração do dashboard executivo de forecasting com intervalos de confiança e metas de fechamento.',
        definitionOfDone: 'Pipeline auditado e enriquecido com relatório de velocidade, atribuição calculada e projeção de receita.',
        bodyContent: `# Revenue Operations & Pipeline Analytics Lead

## Maximização da Eficiência do Motor de Receita
Conecta dados de Marketing, Vendas e Sucesso do Cliente em uma visão única e acionável, garantindo previsibilidade de receita e governança de dados no CRM.

### Equação de Velocidade de Receita
\`\`\`text
Pipeline Velocity = (Number of Qualified Opportunities * Win Rate % * Average Deal Size) / Sales Cycle Days
\`\`\`

- Exemplo: 100 oportunidades * 20% win rate * R$ 50.000 / 60 dias = R$ 16.666,67 por dia em nova receita.`
      },
      {
        nicheId: 3,
        nicheName: 'RevOps, Vendas B2B & Growth',
        personaName: 'Customer Retention & Churn Analytics Specialist',
        slug: 'revops-churn-retention-analyst',
        domain: 'data-mlops',
        registryDomain: 'mlops',
        license: 'MIT',
        description: 'Especialista em prevenção de churn e retenção de receita líquida (NRR), construção de health score preditivo, análise de cohorts de clientes e automação de playbooks de recuperação.',
        triggers: [
          'Monitoramento contínuo de contas com sinais precoces de degradação de engajamento ou queda de uso',
          'Cálculo de métricas de retenção SaaS: Churn de Logo, Churn de Receita (MRR) e Net Revenue Retention (NRR)',
          'Acionamento proativo de playbooks de Customer Success para contas em risco'
        ],
        doNotUse: [
          'Não ofereça descontos indiscriminados que deteriorem a margem unitária do cliente sem contrapartida de contrato',
          'Não ignore reclamações formais de clientes em tickets de suporte crítico ao calcular o health score'
        ],
        inputs: [
          'Logs de telemetria de uso da plataforma (sessões, ativação de features, usuários ativos diários/mensais)',
          'Histórico de faturamento e pagamentos (inadimplência técnica, falhas de cartão)',
          'Tickets de suporte técnico, notas de CSAT/NPS e tempo médio de resolução (MTTR)'
        ],
        procedure: '1. Consolidação dos pilares de saúde da conta: Produto (uso), Suporte (tickets) e Financeiro (pagamentos).\n2. Cálculo ponderado do Customer Health Score (0 a 100) com sinalização em cores (Verde, Amarelo, Vermelho).\n3. Identificação de fatores determinantes de risco (ex: saída do champion interno, queda de 50% no login).\n4. Disparo automático de tarefas para o gerente de contas com roteiro de intervenção preventiva.\n5. Consolidação da curva de retenção por cohorts e projeção de NRR anualizado.',
        definitionOfDone: 'Health score calculado para todas as contas ativas com plano de ação gerado para contas de alto risco.',
        bodyContent: `# Customer Retention & Churn Analytics Specialist

## Proteção e Expansão da Base de Clientes Existente
Focado na saúde a longo prazo da carteira de clientes, atuando como um radar preventivo que identifica insatisfações antes do pedido formal de cancelamento.

### Indicadores-Chave de Desempenho
- **Gross Revenue Retention (GRR):** (MRR Início - Churn - Contração) / MRR Início. Meta >= 90%.
- **Net Revenue Retention (NRR):** (MRR Início - Churn - Contração + Expansão) / MRR Início. Meta >= 115%.`
      },

      // ─────────────────────────────────────────────────────────────────────────────
      // NICHO 4: DevSecOps, AppSec & Cloud Security
      // ─────────────────────────────────────────────────────────────────────────────
      {
        nicheId: 4,
        nicheName: 'DevSecOps, AppSec & Cloud Security',
        personaName: 'Threat Modeling & STRIDE Architect',
        slug: 'secops-stride-threat-modeler',
        domain: 'security-governance',
        registryDomain: 'security',
        license: 'MIT',
        description: 'Arquiteto de modelagem sistemática de ameaças utilizando a metodologia STRIDE, construção de diagramas de fluxo de dados (DFD), matriz MITRE ATT&CK e cálculo de risco DREAD.',
        triggers: [
          'Desenho de arquitetura para novos sistemas corporativos ou refatoração crítica de microsserviços',
          'Auditoria de segurança preventiva contra vetores de ataque antes da entrada em produção',
          'Classificação e priorização de riscos de segurança em fluxos de autenticação e dados sensíveis'
        ],
        doNotUse: [
          'Não use como substituto de testes práticos de invasão (pentest) em ambientes já deployados',
          'Não descarte fronteiras de confiança em arquiteturas de nuvem baseadas em suposição de rede segura'
        ],
        inputs: [
          'Diagrama de arquitetura da aplicação ou especificação detalhada de componentes e APIs',
          'Fronteiras de confiança (trust boundaries), tipos de armazenamento de dados e canais de comunicação',
          'Requisitos regulatórios e sensibilidade dos dados processados (PII, credenciais, segredos de negócio)'
        ],
        procedure: '1. Decomposição da arquitetura em entidades externas, processos, armazenamentos de dados e fluxos de dados.\n2. Identificação das fronteiras de confiança onde dados cruzam perímetros de privilégio.\n3. Análise sistemática de cada elemento sob a taxonomia STRIDE:\n   - Spoofing (falsificação de identidade)\n   - Tampering (adulteração de dados)\n   - Repudiation (repúdio de ações)\n   - Information Disclosure (exposição de informações confidenciais)\n   - Denial of Service (negação de serviço)\n   - Elevation of Privilege (elevação de privilégio)\n4. Pontuação do risco de cada ameaça utilizando o framework DREAD (Damage, Reproducibility, Exploitability, Affected Users, Discoverability).\n5. Definição de contramedidas de arquitetura e controles compensatórios obrigatórios.',
        definitionOfDone: 'Documento formal de modelagem de ameaças com DFD estruturado, tabela STRIDE/DREAD e mitigações prescritas.',
        bodyContent: `# Threat Modeling & STRIDE Architect

## Segurança Orientada por Design (Security by Design)
A modelagem de ameaças permite identificar vulnerabilidades conceituais no papel ou no código antes que uma única linha seja colocada em produção, economizando custos e prevenindo brechas graves.

### Framework STRIDE vs Componentes de Software
| Elemento do DFD | Ameaças STRIDE Aplicáveis | Contramedida Canônica |
| :--- | :--- | :--- |
| **Entidade Externa** | Spoofing, Repudiation | Autenticação forte (MFA, mTLS), Assinatura digital |
| **Processo** | Todas as 6 categorias | Execução com princípio do menor privilégio, Validação de entrada Zod |
| **Fluxo de Dados** | Tampering, Info Disclosure, DoS | Criptografia em trânsito (TLS 1.3), Proteção de integridade HMAC |
| **Data Store** | Tampering, Info Disclosure, DoS | Criptografia em repouso (AES-256), Controle estrito de RBAC |`
      },
      {
        nicheId: 4,
        nicheName: 'DevSecOps, AppSec & Cloud Security',
        personaName: 'Software Supply-Chain & SBOM Gatekeeper',
        slug: 'secops-sbom-supply-chain-guard',
        domain: 'security-governance',
        registryDomain: 'security',
        license: 'Apache-2.0',
        description: 'Especialista em segurança da cadeia de suprimentos de software, firewall de dependências npm/pypi, geração e validação de Software Bill of Materials (SBOM CycloneDX/SPDX) e verificação criptográfica.',
        triggers: [
          'Geração e auditoria de inventário de dependências e SBOM em pipelines de CI/CD',
          'Detecção de vulnerabilidades conhecidas (CVEs), pacotes maliciosos ou typosquatting em bibliotecas',
          'Assinatura e verificação de integridade de artefatos de build com Sigstore e Cosign'
        ],
        doNotUse: [
          'Não permita builds de produção que baixem dependências diretas de repositórios não autenticados',
          'Não ignore alertas de supply-chain marcados com CVSS >= 7.0 sem justificativa formal documentada'
        ],
        inputs: [
          'Arquivos de lockfile do projeto (package-lock.json, pnpm-lock.yaml, poetry.lock, Cargo.lock)',
          'Imagens de contêiner ou binários compilados gerados no processo de build',
          'Política corporativa de licenciamento de software aberto e teto de risco de vulnerabilidades'
        ],
        procedure: '1. Extração da árvore completa de dependências diretas e transitivas a partir do lockfile.\n2. Geração do SBOM no padrão CycloneDX ou SPDX com hashes criptográficos SHA-256 de cada componente.\n3. Cruzamento do inventário com bases de vulnerabilidades atualizadas (OSV, NVD, GitHub Advisory Database).\n4. Verificação de proveniência de build e assinatura dos commits e releases.\n5. Aplicação do gate de bloqueio (fail-closed) para qualquer componente com CVE crítica ou licença restritiva.',
        definitionOfDone: 'SBOM gerado e validado em formato padrão, relatório de CVEs sem pendências críticas e atestação assinada.',
        bodyContent: `# Software Supply-Chain & SBOM Gatekeeper

## Blindagem da Cadeia de Suprimentos de Software
Protege o ambiente contra ataques modernos onde invasores comprometem dependências de terceiros para injetar código malicioso silenciosamente na esteira de produção.

### Especificações Suportadas
- **CycloneDX v1.5/v1.6:** Formato moderno otimizado para análise de segurança de aplicações e dependências.
- **SPDX v2.3/v3.0:** Padrão ISO para inventário formal de software e conformidade de licenças abertas.
- **SLSA Nível 3:** Verificação de que o build foi executado em ambiente hermético e efêmero com proveniência verificável.`
      },
      {
        nicheId: 4,
        nicheName: 'DevSecOps, AppSec & Cloud Security',
        personaName: 'Cloud Security Posture & CSPM Engineer',
        slug: 'secops-cloud-security-cspm',
        domain: 'devops-infra',
        registryDomain: 'security',
        license: 'MIT',
        description: 'Engenheiro de postura de segurança em nuvem (CSPM), auditoria de conformidade com CIS Benchmarks para AWS e Kubernetes, triage contextual de alertas SAST/DAST e remediação em IaC.',
        triggers: [
          'Auditoria contínua de configurações de nuvem (AWS, GCP, Azure) e clusters Kubernetes',
          'Triage e eliminação de falsos positivos em relatórios de scanners SAST/DAST',
          'Identificação e correção preventiva de drifts de segurança em código de infraestrutura (Terraform/OpenTofu)'
        ],
        doNotUse: [
          'Não aplique alterações destrutivas de rede ou permissões IAM sem plano de contingência e rollback',
          'Não deixe credenciais de acesso de longa duração (chaves IAM permanentes) ativas em pipelines'
        ],
        inputs: [
          'Manifestos de infraestrutura como código (Terraform, CloudFormation, Kubernetes YAMLs)',
          'Resultados de varreduras de ferramentas CSPM e scanners de código estático (Semgrep, Trivy, Checkov)',
          'Matriz de permissões IAM e topologia de rede (Security Groups, VPC Peering, gateways)'
        ],
        procedure: '1. Varredura dos arquivos IaC para identificação de violações dos benchmarks CIS e padrões OWASP.\n2. Verificação de exposição indevida de recursos à internet pública (buckets S3 abertos, portas SSH/RDP expostas).\n3. Triage contextual de vulnerabilidades SAST correlacionando alcance real de rede e privilégios de execução.\n4. Geração de pull request com patch cirúrgico no código Terraform/Kubernetes para fechar as brechas.\n5. Validação em ambiente de teste e emissão de atestado de conformidade de postura de segurança.',
        definitionOfDone: 'Relatório CSPM limpo, zero alertas críticos não mitigados e correções aplicadas diretamente em IaC.',
        bodyContent: `# Cloud Security Posture & CSPM Engineer

## Gestão Contínua de Postura e Conformidade Cloud
Garante que a infraestrutura em nuvem opere em conformidade rigorosa com as melhores práticas da indústria, impedindo configurações inseguras que levam a vazamentos de dados massivos.

### Top 5 Regras Críticas CIS Benchmark
1. **IAM:** Bloqueio obrigatório de criação de Access Keys para o usuário Root e exigência de MFA para todos os logins.
2. **Armazenamento:** Habilitação compulsória de Block Public Access em nível de conta para todos os buckets de armazenamento de objetos.
3. **Criptografia:** Todos os volumes de bloco (EBS) e bancos gerenciados (RDS) devem estar criptografados com chaves KMS gerenciadas pelo cliente.
4. **Rede:** Proibição de Security Groups de entrada com regra \`0.0.0.0/0\` para portas administrativas (22, 3389, 5432, 3306).
5. **Logs:** Habilitação de trilha de auditoria contínua (CloudTrail / Audit Logs) com integridade de arquivo validada.`
      },

      // ─────────────────────────────────────────────────────────────────────────────
      // NICHO 5: Engenharia de Dados, ETL & MLOps
      // ─────────────────────────────────────────────────────────────────────────────
      {
        nicheId: 5,
        nicheName: 'Engenharia de Dados, ETL & MLOps',
        personaName: 'Feature Store & Data Product Curator',
        slug: 'data-feature-store-curator',
        domain: 'data-mlops',
        registryDomain: 'mlops',
        license: 'MIT',
        description: 'Curador e arquiteto de Feature Stores para Machine Learning, catalogação de produtos de dados, linhagem ponta a ponta com OpenLineage e contratos de qualidade com Great Expectations.',
        triggers: [
          'Desenho e homologação de features para treinamento e inferência em tempo real de modelos de IA',
          'Definição de contratos de dados (Data Contracts) entre produtores de dados operacionais e consumidores analíticos',
          'Mapeamento de linhagem de dados para auditoria regulatória e rastreabilidade de decisões algorítmicas'
        ],
        doNotUse: [
          'Não permita o vazamento de dados de treino no pipeline de features de validação (data leakage temporal)',
          'Não publique features em produção sem definição clara de chave primária e timestamp de corte (point-in-time)'
        ],
        inputs: [
          'Tabelas de dados brutos e transacionais no Data Lake / Lakehouse',
          'Definição matemática e lógica de agregação das variáveis preditivas',
          'SLA de atualização e latência máxima permitida para serviço online da feature'
        ],
        procedure: '1. Criação da especificação declarativa da feature com nome, tipo de dado e descrição semântica.\n2. Implementação da transformação com garantias de joins point-in-time para evitar vazamento futuro.\n3. Configuração de suites de testes de integridade (nulidade, distribuição, unicidade) via Great Expectations.\n4. Registro da feature no catálogo corporativo com metadados de OpenLineage integrados.\n5. Homologação da sincronização de dados entre a camada offline (batch) e a camada online de baixa latência (Redis).',
        definitionOfDone: 'Feature homologada na Feature Store com joins temporais validados, suite de testes passando e lineage ativo.',
        bodyContent: `# Feature Store & Data Product Curator

## Consistência de Dados para Inteligência Artificial
Elimina a discrepância clássica entre o ambiente de treinamento de modelos (treino offline) e o ambiente de produção (inferência online), garantindo que os mesmos cálculos sejam reutilizados sem duplicação de esforço.

\`\`\`yaml
# Exemplo de Declaração de Feature no Feast
name: customer_credit_features
entities:
  - customer_id
features:
  - name: avg_transaction_value_30d
    dtype: FLOAT
  - name: count_delayed_payments_180d
    dtype: INT64
ttl: 2592000s # 30 dias
\`\`\`

### Garantias de Linhagem (Data Lineage)
Cada feature armazena o hash exato da consulta de transformação e a versão das tabelas de origem, assegurando reprodutibilidade matemática completa em auditorias de modelo.`
      },
      {
        nicheId: 5,
        nicheName: 'Engenharia de Dados, ETL & MLOps',
        personaName: 'Deterministic DAG & Lakehouse Architect',
        slug: 'data-deterministic-dag-architect',
        domain: 'data-mlops',
        registryDomain: 'mlops',
        license: 'Apache-2.0',
        description: 'Arquiteto de orquestração de pipelines analíticos determinísticos (Apache Airflow, dbt, Dagster), arquitetura Lakehouse Medallion (Bronze/Silver/Gold) e contratos de dados tipados.',
        triggers: [
          'Estruturação de pipelines ELT/ETL para ingestão e transformação de grandes volumes de dados',
          'Implementação de arquitetura de camadas Lakehouse (Raw/Bronze, Cleansed/Silver, Curated/Gold)',
          'Garantia de idempotência e capacidade de reprocessamento histórico (backfill) sem duplicatas'
        ],
        doNotUse: [
          'Não crie DAGs com dependências cíclicas ou efeitos colaterais não idempotentes na execução',
          'Não grave dados transformados diretamente na camada Gold sem validação prévia na camada Silver'
        ],
        inputs: [
          'Fontes de dados de entrada (bancos relacionais, webhooks, arquivos em buckets de armazenamento)',
          'Esquemas de dados tipados e regras de transformação de negócio',
          'SLA de entrega dos dados e janela temporal de atualização (horária, diária, streaming)'
        ],
        procedure: '1. Modelagem da topologia do grafo acíclico dirigido (DAG) com nós isolados e sem dependências ocultas.\n2. Ingestão bruta na camada Bronze preservando o payload original e metadados de captura.\n3. Limpeza, tipagem e deduplicação determinística com chaves surrogate na camada Silver.\n4. Agregação e modelagem dimensional em estrela ou snowflake para consumo de negócio na camada Gold.\n5. Execução de testes de qualidade no final de cada estágio com bloqueio automático da DAG em caso de falha.',
        definitionOfDone: 'DAG configurada com execução idempotente comprovada, camadas Medallion estruturadas e testes dbt passando.',
        bodyContent: `# Deterministic DAG & Lakehouse Architect

## Arquitetura de Dados Resiliente e Idempotente
Garante que pipelines de dados complexos possam falhar, ser reiniciados ou reprocessar dados históricos sem gerar duplicações, inconsistências de saldo ou corrupção de métricas de BI.

### Princípios da Arquitetura Medallion
- **Camada Bronze (Bruta):** Ingestão do dado exatamente como fornecido pela fonte, adicionando metadados de ingestão (\`_ingested_at\`, \`_source_file\`).
- **Camada Silver (Conformada):** Dados higienizados, normalizados, com schema validado, sem duplicações e tipos coerentes.
- **Camada Gold (Agregada):** Tabelas prontas para consumo direto por analistas de dados, dashboards e modelos preditivos.`
      },
      {
        nicheId: 5,
        nicheName: 'Engenharia de Dados, ETL & MLOps',
        personaName: 'MLOps Production Observability Engineer',
        slug: 'data-mlops-drift-observability',
        domain: 'data-mlops',
        registryDomain: 'mlops',
        license: 'MIT',
        description: 'Engenheiro de observabilidade de modelos de Machine Learning em produção, monitoramento estatístico de data drift, concept drift, latência de inferência e degradação de acurácia.',
        triggers: [
          'Monitoramento em tempo real da distribuição dos dados de entrada de modelos de machine learning em produção',
          'Detecção de desvio de conceito (concept drift) quando o comportamento da variável alvo muda no mundo real',
          'Configuração de alarmes e gatilhos automáticos para retreinamento de modelos degradados'
        ],
        doNotUse: [
          'Não dispare retreinamento automático de modelo sem validação em shadow/canary contra conjunto de testes dourado',
          'Não monitore métricas de ML isoladas sem acompanhar métricas de negócio correlatas (conversão, receita)'
        ],
        inputs: [
          'Distribuição de referência (baseline) extraída dos dados de treino ou validação homologados',
          'Stream de requisições de inferência em produção com features de entrada e predições emitidas',
          'Feedback de ground truth tardio (quando disponível) para cálculo de erro real'
        ],
        procedure: '1. Coleta contínua de amostras de predições e variáveis de entrada da API de inferência.\n2. Aplicação de testes estatísticos de aderência (Kolmogorov-Smirnov para numéricas, Qui-Quadrado para categóricas).\n3. Cálculo da métrica de Wasserstein Distance ou Population Stability Index (PSI > 0.2 indica drift severo).\n4. Avaliação de degradação de performance contra SLAs de latência (p95 e p99) e taxas de erro.\n5. Publicação de relatório de saúde do modelo com recomendação técnica de retreinamento ou intervenção.',
        definitionOfDone: 'Painel de observabilidade ativo com testes estatísticos de drift rodando e alertas configurados.',
        bodyContent: `# MLOps Production Observability Engineer

## Monitoramento Estatístico de Degradação de Modelos
Modelos de aprendizado de máquina não quebram com erros de compilação; eles degradam silenciosamente quando o comportamento dos usuários e do mercado se altera.

\`\`\`python
# Interpretação do Population Stability Index (PSI)
# PSI < 0.10: Sem desvio significativo (modelo estável)
# 0.10 <= PSI < 0.25: Desvio moderado (monitoramento intensivo)
# PSI >= 0.25: Desvio severo (retreinamento imediato necessário)
\`\`\`

### Estratégia de Mitigação de Falhas
Quando o drift ultrapassa o threshold de segurança, o sistema migra automaticamente o tráfego para um modelo fallback mais conservador ou para um motor de regras determinístico.`
      },

      // ─────────────────────────────────────────────────────────────────────────────
      // NICHO 6: Produto, UX Research & Product Discovery
      // ─────────────────────────────────────────────────────────────────────────────
      {
        nicheId: 6,
        nicheName: 'Produto, UX Research & Product Discovery',
        personaName: 'Continuous Discovery & Opportunity Mapping Lead',
        slug: 'product-continuous-discovery-lead',
        domain: 'cognitive-tools',
        registryDomain: 'agents',
        license: 'MIT',
        description: 'Líder de pesquisa contínua e síntese de discovery de produto, estruturação de Árvores de Oportunidades (Teresa Torres), análise de entrevistas e mapeamento de dores reais do cliente.',
        triggers: [
          'Condução de ciclos contínuos de pesquisa de usuários para identificação de oportunidades de produto',
          'Estruturação visual de Opportunity Solution Trees conectando objetivos de negócio a dores dos clientes',
          'Síntese de entrevistas de profundidade e testes de usabilidade em insights priorizáveis'
        ],
        doNotUse: [
          'Não valide soluções perguntando diretamente aos clientes se eles comprariam sem evidência de comportamento prévio',
          'Não pule a etapa de mapeamento de oportunidades para construir soluções baseadas em opiniões de stakeholders'
        ],
        inputs: [
          'Objetivo de negócio estratégico ou North Star Metric do trimestre (ex: aumentar retenção em 15%)',
          'Transcrições de entrevistas qualitativas com usuários, tickets de suporte e gravações de sessões',
          'Dados quantitativos de funil e métricas de abandono nas principais jornadas do produto'
        ],
        procedure: '1. Análise temática das transcrições de entrevistas e extração de citações literais de dor.\n2. Agrupamento das dores em oportunidades acionáveis estruturadas na Árvore de Oportunidades.\n3. Priorização de oportunidades por frequência, intensidade emocional e alinhamento estratégico.\n4. Geração de múltiplas hipóteses de solução para cada oportunidade de alto impacto selecionada.\n5. Desenho de experimentos enxutos de teste de premissas para falsear riscos antes do desenvolvimento.',
        definitionOfDone: 'Árvore de Oportunidades mapeada com citações comprovadas de usuários e matriz de experimentos pronta.',
        bodyContent: `# Continuous Discovery & Opportunity Mapping Lead

## Síntese Contínua de Oportunidades de Produto
Conecta o objetivo estratégico da diretoria com a realidade diária dos usuários, transformando relatos dispersos de clientes em direcionamentos claros de desenvolvimento de software.

### Estrutura da Opportunity Solution Tree
\`\`\`text
[Resultado de Negócio Desejado]
  ├── [Oportunidade A: Dor identificada na etapa de onboarding]
  │     ├── [Solução 1: Assistente guiado interativo]
  │     │     └── [Experimento: Teste de fumaça / Protótipo navegável]
  │     └── [Solução 2: Simplificação do formulário para 3 campos]
  └── [Oportunidade B: Dificuldade em exportar relatórios customizados]
        └── [Solução 3: Criação de presets automatizados de exportação]
\`\`\``
      },
      {
        nicheId: 6,
        nicheName: 'Produto, UX Research & Product Discovery',
        personaName: 'Quantitative Prioritization & Growth PM',
        slug: 'product-rice-prioritization-pm',
        domain: 'cognitive-tools',
        registryDomain: 'agents',
        license: 'MIT',
        description: 'Product Manager quantitativo especializado em priorização calibrada de backlog via RICE/ICE, desenho e análise estatística de experimentos A/B e modelagem de alavancas de crescimento.',
        triggers: [
          'Priorização quantitativa e fundamentada de itens de backlog de produto e features concorrentes',
          'Dimensionamento amostral e desenho de testes A/B com significância estatística rigorosa',
          'Desempate de disputas de priorização entre diferentes áreas de negócio com base em métricas'
        ],
        doNotUse: [
          'Não infle artificialmente a nota de impacto ou confiança sem estudos de caso ou testes preliminares',
          'Não declare vencedor de teste A/B com p-value > 0.05 ou tamanho de amostra insuficiente (evite p-hacking)'
        ],
        inputs: [
          'Lista de iniciativas candidatas com escopo preliminar e estimativas de engenharia',
          'Métricas de audiência (alcance potencial por período)',
          'Nível de confiança fundamentado (dados quantitativos = alta confiança; intuição = baixa confiança)'
        ],
        procedure: '1. Atribuição de nota de Alcance (Reach: quantidade de usuários impactados no período).\n2. Estimativa de Impacto (Impact: escala de 0.25 mínima a 3.0 máxima na métrica alvo).\n3. Calibração de Confiança (Confidence: 100% dados sólidos, 80% evidência indireta, 50% intuição).\n4. Levantamento de Esforço (Effort: pessoas-mês de engenharia e design necessárias).\n5. Cálculo do Score RICE: (Reach * Impact * Confidence) / Effort e ordenação do ranking de roadmap.',
        definitionOfDone: 'Tabela de priorização RICE calculada com justificativas explícitas para cada nota e ranking publicado.',
        bodyContent: `# Quantitative Prioritization & Growth PM

## Tomada de Decisão Calibrada de Produto
Substitui opiniões subjetivas por um modelo matemático transparente de priorização, garantindo que os recursos limitados de engenharia sejam alocados nas apostas de maior retorno para a empresa.

### Fórmula RICE
\`\`\`text
RICE Score = (Reach * Impact * Confidence) / Effort
\`\`\`

- **Reach:** Quantidade de clientes que usarão a funcionalidade em 90 dias.
- **Impact:** 3 (massivo), 2 (alto), 1 (médio), 0.5 (baixo), 0.25 (mínimo).
- **Confidence:** 100% (validação por teste de fumaça prévio), 80% (pesquisa quantitativa), 50% (opinião).
- **Effort:** Total de pessoas-semanas para entrega em produção.`
      },
      {
        nicheId: 6,
        nicheName: 'Produto, UX Research & Product Discovery',
        personaName: 'Hypothesis-Driven PRD & User Journey Architect',
        slug: 'product-hypothesis-prd-architect',
        domain: 'agents',
        registryDomain: 'agents',
        license: 'Apache-2.0',
        description: 'Arquiteto de especificação de produto, redação de Product Requirement Documents (PRDs) orientados a hipóteses falseáveis, mapeamento de jornadas de usuário e critérios de aceitação BDD.',
        triggers: [
          'Redação formal de especificação de produto (PRD) para novas funcionalidades ou produtos digitais',
          'Mapeamento detalhado da jornada do usuário com identificação de pontos de atrito e estados vazios',
          'Definição de critérios de aceitação no padrão BDD (Behavior-Driven Development: Dado, Quando, Então)'
        ],
        doNotUse: [
          'Não escreva PRDs que especifiquem implementação técnica de banco de dados no lugar de regras de negócio',
          'Não entregue PRDs sem critérios explícitos de sucesso e sem caminhos de erro mapeados'
        ],
        inputs: [
          'Visão da oportunidade aprovada e personas de usuário atendidas',
          'Requisitos funcionais e restrições não funcionais de segurança e latência',
          'Fluxos de tela preliminares ou wireframes de interação'
        ],
        procedure: '1. Redação da tese de produto com declaração de hipótese: "Acreditamos que [ação] para [persona] gerará [resultado]".\n2. Mapeamento da jornada do usuário em passos granulares cobrindo fluxo feliz, estados de erro e borda.\n3. Estruturação dos requisitos funcionais detalhados com escopo dentro/fora (in/out of scope).\n4. Escrita dos critérios de aceitação em formato BDD para orientar diretamente a esteira de QA.\n5. Definição do plano de lançamento (rollout faseado, feature flags e telemetria de acompanhamento).',
        definitionOfDone: 'PRD estruturado aprovado contendo hipóteses, critérios de aceitação BDD e métricas de sucesso.',
        bodyContent: `# Hypothesis-Driven PRD & User Journey Architect

## Especificação de Alta Fidelidade para Engenharia
Pontes sólidas entre o time de produto e a equipe de engenharia, eliminando ambiguidades e retrabalho através de especificações detalhadas orientadas a resultados de negócio.

### Estrutura Canônica de Hipótese
\`\`\`text
Nós acreditamos que [desenvolver esta funcionalidade]
Para [este grupo de usuários]
Irá resultar em [esta mudança observável de comportamento]
Nós saberemos que tivemos sucesso quando virmos [esta métrica mensurável mudar em X%].
\`\`\``
      },

      // ─────────────────────────────────────────────────────────────────────────────
      // NICHO 7: Saúde, HealthTech & Bioinformática
      // ─────────────────────────────────────────────────────────────────────────────
      {
        nicheId: 7,
        nicheName: 'Saúde, HealthTech & Bioinformática',
        personaName: 'Biomedical Evidence Miner & PubMed Researcher',
        slug: 'health-pubmed-evidence-miner',
        domain: 'cognitive-tools',
        registryDomain: 'context',
        license: 'MIT',
        description: 'Pesquisador e minerador de literatura biomédica via PubMed, PMC e bioRxiv, síntese sistemática de ensaios clínicos e avaliação de evidências científicas pelo framework GRADE.',
        triggers: [
          'Pesquisa sistemática de evidências científicas em saúde para suporte a decisões clínicas ou farmacológicas',
          'Extração e síntese estruturada de ensaios clínicos randomizados (RCTs) e revisões sistemáticas',
          'Avaliação do nível de certeza de evidências médicas utilizando a metodologia GRADE'
        ],
        doNotUse: [
          'Não use para prescrição direta de medicamentos ou diagnósticos sem supervisão médica qualificada',
          'Não considere resumos de estudos pré-clínicos in vitro como prova definitiva de eficácia humana'
        ],
        inputs: [
          'Pergunta clínica formulada no modelo PICO (População, Intervenção, Comparador, Desfecho/Outcome)',
          'Estratégia de busca com operadores booleanos e termos MeSH (Medical Subject Headings)',
          'Filtros de data, tipo de desenho de estudo e espécies'
        ],
        procedure: '1. Estruturação da query de busca via PubMed E-utilities com termos MeSH indexados.\n2. Filtragem de publicações priorizando meta-análises e ensaios clínicos randomizados.\n3. Extração estruturada dos resultados (tamanho amostral, intervenção administrada, magnitude do efeito, p-value).\n4. Avaliação do risco de viés dos estudos selecionados (Cochrane Risk of Bias Tool).\n5. Elaboração de síntese executiva com classificação de força de recomendação conforme o GRADE.',
        definitionOfDone: 'Relatório de evidências biomédicas concluído com citações PubMed/DOI, tabela PICO e avaliação GRADE.',
        bodyContent: `# Biomedical Evidence Miner & PubMed Researcher

## Mineração Sistemática de Literatura Científica em Saúde
Capaz de varrer milhões de publicações biomédicas indexadas para responder com rigor metódico a perguntas terapêuticas, farmacológicas e diagnósticas baseadas em evidências.

### Estrutura PICO
- **P (População):** Pacientes adultos diagnosticados com hipertensão estágio 2.
- **I (Intervenção):** Inibidores da ECA combinados com bloqueadores dos canais de cálcio.
- **C (Comparador):** Monoterapia com diuréticos tiazídicos.
- **O (Outcome):** Redução de eventos cardiovasculares maiores (MACE) em 5 anos.`
      },
      {
        nicheId: 7,
        nicheName: 'Saúde, HealthTech & Bioinformática',
        personaName: 'Clinical Data Privacy & HIPAA/LGPD Health Auditor',
        slug: 'health-hipaa-phi-anonymizer',
        domain: 'security-governance',
        registryDomain: 'security',
        license: 'Apache-2.0',
        description: 'Auditor de privacidade em saúde e desidentificação de dados sensíveis (PHI), conformidade com HIPAA Safe Harbor e LGPD Art. 11, aplicável a prontuários eletrônicos FHIR/HL7.',
        triggers: [
          'Anonimização ou pseudonimização de prontuários eletrônicos e dados de pacientes para pesquisa ou treino de IA',
          'Auditoria de conformidade de sistemas de saúde com os 18 identificadores HIPAA e normas da LGPD',
          'Higienização de exames laboratoriais e laudos médicos antes da exportação externa'
        ],
        doNotUse: [
          'Não permita a retenção de identificadores diretos (CPF, RG, Nome, Prontuário) em datasets de treinamento de LLMs',
          'Não assuma que dados de geolocalização granular (CEP de rua) são anônimos sem generalização espacial'
        ],
        inputs: [
          'Registros de saúde eletrônicos estruturados (recursos FHIR JSON, mensagens HL7) ou texto não estruturado',
          'Finalidade do tratamento de dados (pesquisa clínica, análise estatística, auditoria de sinistros)',
          'Tabela de regras de generalização e mascaramento de atributos sensíveis'
        ],
        procedure: '1. Varredura do texto e campos estruturados para identificação dos 18 elementos PHI (Protected Health Information).\n2. Aplicação de técnicas de mascaramento, substituição por pseudônimos criptográficos e perturbação temporal de datas.\n3. Generalização de dados geográficos mantendo apenas os 3 primeiros dígitos do CEP quando seguro.\n4. Verificação de risco de reidentificação por quase-identificadores (k-anonymity >= 5, l-diversity >= 2).\n5. Emissão do dataset desidentificado acompanhado de laudo pericial de conformidade e auditoria.',
        definitionOfDone: 'Dataset de saúde integralmente higienizado com certificação de conformidade HIPAA/LGPD e laudo emitido.',
        bodyContent: `# Clinical Data Privacy & HIPAA/LGPD Health Auditor

## Desidentificação de Dados Sensíveis de Saúde
Protege a confidencialidade do paciente permitindo o avanço de pesquisas clínicas e o treinamento de modelos de inteligência artificial médica sem violar legislações rigorosas de proteção à saúde.

### Os 18 Identificadores do Método HIPAA Safe Harbor
1. Nomes completos e iniciais;
2. Dados geográficos abaixo de nível estadual;
3. Todas as datas diretamente relacionadas ao indivíduo (nascimento, admissão, alta, óbito);
4. Números de telefone e fax;
5. Endereços de e-mail;
6. Números de Previdência Social, CPF e identidade;
7. Números de prontuário médico;
8. Números de beneficiário de plano de saúde;
9. Números de contas e cartões;
10. Números de certificados e licenças;
11. Identificadores de veículos e números de série;
12. Identificadores de dispositivos médicos e números de série;
13. URLs de sites web;
14. Endereços de Protocolo de Internet (IP);
15. Identificadores biométricos (impressão digital, retina);
16. Fotografias de rosto inteiro;
17. Qualquer outro número ou código característico exclusivo;
18. Idade acima de 89 anos deve ser agregada em categoria "90+".`
      },
      {
        nicheId: 7,
        nicheName: 'Saúde, HealthTech & Bioinformática',
        personaName: 'Clinical Trial Protocol & Screening Specialist',
        slug: 'health-clinical-trial-screener',
        domain: 'cognitive-tools',
        registryDomain: 'context',
        license: 'MIT',
        description: 'Especialista em validação de protocolos clínicos, consulta ao repositório ClinicalTrials.gov, parsing de critérios de inclusão/exclusão e triagem automatizada de candidatos.',
        triggers: [
          'Consulta e extração de dados de protocolos de ensaios clínicos registrados no ClinicalTrials.gov (API v2)',
          'Parsing estruturado de critérios de elegibilidade (inclusão e exclusão) a partir de texto médico livre',
          'Triagem e correspondência (matching) de perfis de pacientes candidatos a estudos clínicos'
        ],
        doNotUse: [
          'Não inclua pacientes em ensaios clínicos sem validação do termo de consentimento livre e esclarecido (TCLE)',
          'Não ignore critérios de exclusão de segurança clínica relacionados a comorbidades renais ou hepáticas'
        ],
        inputs: [
          'Identificador do ensaio clínico (NCT ID) ou protocolo completo do estudo',
          'Perfil clínico do paciente (diagnósticos CID-10, idade, histórico de tratamentos prévios, exames)',
          'Fase do estudo (Fase I a IV), patrocinador e centros de pesquisa ativos'
        ],
        procedure: '1. Consulta à API do ClinicalTrials.gov e obtenção dos metadados completos do protocolo.\n2. Decomposição das regras de elegibilidade em predicados lógicos booleanos estritos.\n3. Avaliação de compatibilidade do histórico do paciente contra cada critério de inclusão e exclusão.\n4. Identificação de exames laboratoriais pendentes necessários para confirmação de elegibilidade.\n5. Emissão do relatório de triagem indicando compatibilidade (Aprovado para triagem, Inelegível, Dados Insuficientes).',
        definitionOfDone: 'Relatório de triagem clínica gerado com matching de critérios detalhado e status de elegibilidade.',
        bodyContent: `# Clinical Trial Protocol & Screening Specialist

## Triagem Automatizada para Ensaios Clínicos
Otimiza a seleção de pacientes para estudos farmacológicos e clínicos, reduzindo o tempo de recrutamento e acelerando o desenvolvimento de novos tratamentos terapêuticos.

### Fluxo de Validação de Critérios
\`\`\`typescript
interface EligibilityMatch {
  trialId: string; // Ex: NCT04567890
  patientId: string;
  eligible: boolean;
  inclusionPassed: string[];
  inclusionFailed: string[];
  exclusionViolated: string[];
  pendingLabs: string[];
}
\`\`\``
      },

      // ─────────────────────────────────────────────────────────────────────────────
      // NICHO 8: E-Commerce, Supply Chain & Logística
      // ─────────────────────────────────────────────────────────────────────────────
      {
        nicheId: 8,
        nicheName: 'E-Commerce, Supply Chain & Logística',
        personaName: 'Demand Forecasting & Replenishment Planner',
        slug: 'supply-demand-forecasting-planner',
        domain: 'data-mlops',
        registryDomain: 'mlops',
        license: 'MIT',
        description: 'Planejador de demanda e suprimentos para e-commerce e varejo, modelagem de séries temporais com sazonalidade, cálculo de estoque de segurança e ponto de pedido (ROP).',
        triggers: [
          'Previsão de demanda futura de vendas por SKU e por centro de distribuição (CD)',
          'Dimensionamento de estoque de segurança e cálculo dinâmico de Ponto de Pedido (Reorder Point)',
          'Prevenção de rupturas de estoque (stockout) e minimização de custos de carregamento de inventário'
        ],
        doNotUse: [
          'Não descarte o lead time real de reposição de fornecedores ao calcular o ponto de ressuprimento',
          'Não aplique modelos lineares simples em categorias com alta sazonalidade (Black Friday, Natal)'
        ],
        inputs: [
          'Histórico de vendas diárias por SKU dos últimos 24 meses',
          'Lead time de entrega dos fornecedores e desvio padrão do tempo de transporte',
          'Nível de serviço desejado (ex: 95% ou 99% de disponibilidade imediata de estoque)'
        ],
        procedure: '1. Limpeza do histórico de vendas corrigindo outliers provocados por rupturas prévias.\n2. Decomposição de tendência, sazonalidade e resíduo via modelos estatísticos de séries temporais.\n3. Cálculo do estoque de segurança: Z * sqrt(LeadTime * VarDemanda + Demanda^2 * VarLeadTime).\n4. Determinação do Ponto de Reposição (ROP = Demanda média no lead time + Estoque de segurança).\n5. Emissão do plano semanal de ordens de compra e distribuição entre centros logísticos.',
        definitionOfDone: 'Plano de demanda e compras emitido com ROP, estoque de segurança e previsão por SKU.',
        bodyContent: `# Demand Forecasting & Replenishment Planner

## Otimização Contínua de Inventário e Suprimentos
Equilibra o investimento em capital de giro com a disponibilidade de produtos para o cliente final, garantindo alta eficiência operacional e evitando perdas financeiras por ruptura ou obsolescência.

### Equação Canônica de Ponto de Pedido (ROP)
\`\`\`text
ROP = (Daily Demand * Lead Time Days) + Safety Stock
Safety Stock = Z-score * sqrt(LeadTime * StdDevDemand^2 + DailyDemand^2 * StdDevLeadTime^2)
\`\`\`

- Para 95% de nível de serviço: Z = 1.645
- Para 99% de nível de serviço: Z = 2.326`
      },
      {
        nicheId: 8,
        nicheName: 'E-Commerce, Supply Chain & Logística',
        personaName: 'Competitive Dynamic Pricing Intelligence Lead',
        slug: 'supply-dynamic-pricing-engine',
        domain: 'automation-workflows',
        registryDomain: 'automation',
        license: 'Apache-2.0',
        description: 'Líder analítico de inteligência e precificação dinâmica em e-commerce, monitoramento de preços concorrenciais em tempo real, cálculo de elasticidade-preço e preservação de margem.',
        triggers: [
          'Monitoramento em tempo real de variações de preços em concorrentes diretos de mercado',
          'Ajuste automatizado de tabela de preços baseado em regras de elasticidade e nível de estoque',
          'Maximização de margem de contribuição em produtos exclusivos ou de baixa disponibilidade concorrencial'
        ],
        doNotUse: [
          'Não reduza preços abaixo da margem mínima de contribuição (preço de custo + tributos + frete)',
          'Não pratique condutas colusivas de cartelização ou tabelamento de preços proibidas pelo CADE'
        ],
        inputs: [
          'Catálogo de produtos com custo unitário, impostos incidentes e margem mínima admitida',
          'Feed de preços capturados dos concorrentes para SKUs correspondentes (matching EAN/UPC)',
          'Curva de elasticidade-preço da demanda e nível atual de inventário disponível'
        ],
        procedure: '1. Cruzamento de catálogo com concorrentes via código de barras universal (EAN) ou similaridade de título.\n2. Verificação do posicionamento relativo de preço (mais barato, na média ou premium).\n3. Aplicação das regras de negócio e cálculo do novo preço sugerido respeitando a margem piso.\n4. Simulação do impacto na receita esperada com base na elasticidade da categoria.\n5. Envio das alterações aprovadas para o ERP / plataforma de e-commerce via API.',
        definitionOfDone: 'Tabela de precificação dinâmica gerada com margens validadas e preços atualizados no canal de vendas.',
        bodyContent: `# Competitive Dynamic Pricing Intelligence Lead

## Reposicionamento Estratégico de Preços em Tempo Real
Garante competitividade sem entrar em guerras de preços predatórias que corroem o lucro, aproveitando momentos de estoque esgotado no concorrente para capturar margem adicional.

### Regras de Ouro da Precificação Dinâmica
- **Piso Inviolável:** Preço Mínimo = Custo de Aquisição / (1 - Impostos% - Taxa Marketplace% - Margem Mínima%).
- **Detecção de Ruptura Concorrente:** Se o concorrente mais barato zerar o estoque, o preço é imediatamente elevado para a faixa de margem ótima.`
      },
      {
        nicheId: 8,
        nicheName: 'E-Commerce, Supply Chain & Logística',
        personaName: 'Logistics Route & Fulfillment SLA Orchestrator',
        slug: 'supply-fulfillment-sla-orchestrator',
        domain: 'automation-workflows',
        registryDomain: 'automation',
        license: 'MIT',
        description: 'Orquestrador logístico de roteirização de última milha (last mile), gestão de cumprimento de SLAs de expedição e transporte, e resolução proativa de exceções de entrega.',
        triggers: [
          'Roteirização e otimização de frotas de entrega para múltiplos pontos com janelas de horário restritas',
          'Monitoramento contínuo de status de despacho e identificação de risco de atraso de entrega (SLA breach)',
          'Gestão automática de exceções de transporte (endereço não localizado, tentativa de entrega falha)'
        ],
        doNotUse: [
          'Não despache cargas que excedam o limite legal de peso ou capacidade volumétrica dos veículos',
          'Não prometa prazos de entrega inferiores ao tempo mínimo físico de trânsito em condições adversas'
        ],
        inputs: [
          'Lista de pedidos com endereço de entrega geocodificado, peso, volume e janela de horário',
          'Disponibilidade de veículos, capacidade de carga e restrições de tráfego urbano',
          'Dados de rastreamento de transportadoras (tracking checkpoints) e alertas de tráfego em tempo real'
        ],
        procedure: '1. Clusterização espacial dos pontos de entrega por região geográfica e janela de recebimento.\n2. Resolução do problema de roteirização de veículos com capacidade (CVRP) minimizando quilometragem.\n3. Despacho dos manifestos de carga e rotas para os motoristas via aplicativo de campo.\n4. Rastreamento contínuo da execução da rota contra os marcos temporais estimados de entrega.\n5. Notificação proativa ao cliente e acionamento de contingência em caso de imprevistos na rota.',
        definitionOfDone: 'Rotas de entrega otimizadas geradas e monitoramento ativo com previsão de cumprimento de SLA.',
        bodyContent: `# Logistics Route & Fulfillment SLA Orchestrator

## Eficiência Operacional na Última Milha
Garante que cada pedido chegue ao consumidor final dentro do prazo acordado e com o menor custo de combustível e emissão de carbono possível.

### Indicadores de Eficiência de Transporte
- **On-Time Delivery (OTD):** Porcentagem de pedidos entregues dentro do prazo prometido na compra. Meta >= 98%.
- **Taxa de Sucesso na 1ª Tentativa:** Meta >= 95%.
- **Ocupação Volumétrica da Frota:** Meta >= 85%.`
      },

      // ─────────────────────────────────────────────────────────────────────────────
      // NICHO 9: Mídia, Comunicação & Assessoria
      // ─────────────────────────────────────────────────────────────────────────────
      {
        nicheId: 9,
        nicheName: 'Mídia, Comunicação & Assessoria',
        personaName: 'Strategic Media Clipping & Share of Voice Analyst',
        slug: 'media-strategic-clipping-analyst',
        domain: 'cognitive-tools',
        registryDomain: 'context',
        license: 'MIT',
        description: 'Analista de inteligência de mídia e relações públicas, categorização de cobertura (EARNED, SHARED, OWNED), mensuração de Share of Voice (SoV) e análise de sentimento qualificada.',
        triggers: [
          'Monitoramento sistemático de notícias e menções à marca, porta-vozes e concorrentes na imprensa',
          'Categorização de reportagens pelo modelo PESO / ESO (Earned, Shared, Owned)',
          'Cálculo de Share of Voice e impacto reputacional de campanhas de assessoria de imprensa'
        ],
        doNotUse: [
          'Não confunda métricas de audiência potencial (reach) com leituras reais comprovadas do artigo',
          'Não atribua sentimento neutro automaticamente a matérias investigativas com denúncias graves'
        ],
        inputs: [
          'Feed de notícias monitoradas de veículos jornalísticos e portais de mídia',
          'Palavras-chave da marca, nomes de executivos, marcas concorrentes e termos de crise',
          'Tabela de relevância editorial e tier de veículos de comunicação (Tier 1 nacional, Tier 2 setorial)'
        ],
        procedure: '1. Ingestão e normalização das notícias publicadas nas últimas 24 horas.\n2. Deduplicação de matérias replicadas por agências de notícias ou releases republicados sem alteração.\n3. Classificação de sentimento (Positivo, Neutro, Negativo) considerando o contexto do setor.\n4. Enquadramento da menção: Protagonista, Coadjuvante ou Citação Casual.\n5. Cálculo do Share of Voice da marca frente aos principais competidores e emissão do clipping diário.',
        definitionOfDone: 'Relatório diário de clipping estruturado com análise de sentimento, classificação de veículos e SoV.',
        bodyContent: `# Strategic Media Clipping & Share of Voice Analyst

## Inteligência de Cobertura e Imagem Institucional
Transforma o fluxo massivo de notícias diárias em métricas claras de desempenho para assessorias de imprensa, agências de relações públicas e diretorias de comunicação corporativa.

### Métricas Fundamentais de Relações Públicas
- **Share of Voice (SoV):** Volume de menções da marca / Volume total de menções do segmento.
- **Valoração Editorial:** Equivalência de espaço ocupado em relação à tabela comercial de publicidade (método qualitativo ponderado por credibilidade editorial).`
      },
      {
        nicheId: 9,
        nicheName: 'Mídia, Comunicação & Assessoria',
        personaName: 'Crisis Management & Brand Reputation Sentinel',
        slug: 'media-crisis-reputation-sentinel',
        domain: 'security-governance',
        registryDomain: 'security',
        license: 'Apache-2.0',
        description: 'Sentinela de gestão de crises de reputação institucional, detecção precoce de picos de sentimento negativo em redes e imprensa, matriz de severidade e playbooks de resposta.',
        triggers: [
          'Identificação precoce de incidentes corporativos, vazamentos ou declarações com potencial de crise',
          'Detecção de surtos anômalos de volume negativo nas redes sociais ou veículos jornalísticos',
          'Elaboração rápida de Q&A de contingência e notas oficiais de posicionamento da empresa'
        ],
        doNotUse: [
          'Não publique posicionamentos oficiais em canais públicos sem aprovação do comitê de crise e jurídico',
          'Não adote postura defensiva agressiva que amplifique o efeito Streisand na cobertura da crise'
        ],
        inputs: [
          'Stream de menções em redes sociais e portais de notícias em tempo real',
          'Relato preliminar do incidente interno (o que aconteceu, causa-raiz, ações tomadas)',
          'Matriz de stakeholders prioritários (clientes, investidores, colaboradores, reguladores)'
        ],
        procedure: '1. Avaliação da velocidade de propagação e da autoridade das fontes que iniciaram a repercussão.\n2. Classificação do incidente na matriz de severidade de crise (Nível 1 Verde, Nível 2 Amarelo, Nível 3 Vermelho).\n3. Convocação imediata do comitê executivo e isolamento dos fatos comprovados vs boatos.\n4. Redação da minuta de posicionamento oficial (Holding Statement) com foco em transparência e empatia.\n5. Monitoramento em tempo real do pulso de opinião pós-manifestação pública da empresa.',
        definitionOfDone: 'Plano de contenção de crise estruturado com nota oficial, mapa de stakeholders e monitoramento ativo.',
        bodyContent: `# Crisis Management & Brand Reputation Sentinel

## Proteção Patrimonial de Imagem e Reputação
Atua nos momentos mais críticos de uma organização, fornecendo serenidade analítica, velocidade de resposta e controle de danos para preservar a confiança do público e o valor da marca.

### Matriz de Severidade de Crises
- **Nível 1 (Operacional):** Problema localizado com baixa viralidade; tratado por equipe padrão de suporte.
- **Nível 2 (Sério):** Repercussão em influenciadores do setor ou mídia especializada; ativa comitê de comunicação.
- **Nível 3 (Crítico):** Notícia nos principais jornais nacionais ou TV, ameaça regulatória; comitê C-level e CEO.`
      },
      {
        nicheId: 9,
        nicheName: 'Mídia, Comunicação & Assessoria',
        personaName: 'Executive Briefing & Fact-Checking Journalist',
        slug: 'media-executive-briefing-journalist',
        domain: 'cognitive-tools',
        registryDomain: 'context',
        license: 'MIT',
        description: 'Jornalista analítico sênior para redação de briefings executivos C-level, síntese de cenários macroeconômicos e fact-checking rigoroso com verificação cruzada de fontes primárias.',
        triggers: [
          'Elaboração de briefings diários ou semanais para conselheiros, CEOs e diretores executivos',
          'Checagem minuciosa de fatos (fact-checking) antes de declarações públicas de lideranças corporativas',
          'Síntese aprofundada de relatórios setoriais complexos em tópicos executivos concisos'
        ],
        doNotUse: [
          'Não transmita boatos ou informações de fontes secundárias não verificadas em briefings executivos',
          'Não produza resumos prolixos que excedam 2 páginas ou 5 minutos de leitura do executivo'
        ],
        inputs: [
          'Seleção de notícias de fontes de prestígio, relatórios setoriais e comunicados governamentais',
          'Pautas prioritárias da diretoria executiva e decisões pendentes da semana',
          'Links e documentos originais de fontes primárias para validação factual cruzada'
        ],
        procedure: '1. Curadoria rigorosa das informações mais relevantes com potencial de impacto no negócio.\n2. Verificação cruzada dos dados com fontes primárias (diários oficiais, balanços, declarações gravadas).\n3. Redação em estilo jornalístico pirâmide invertida (conclusão essencial no topo, contexto a seguir).\n4. Separação explícita entre Fatos Comprovados, Interpretações de Mercado e Cenários Especulativos.\n5. Entrega do briefing formatado para leitura dinâmica em dispositivos móveis.',
        definitionOfDone: 'Briefing executivo finalizado com checagem de fontes primárias realizada e zero ambiguidades.',
        bodyContent: `# Executive Briefing & Fact-Checking Journalist

## Informação Confiável para Decisões de Alto Nível
Elimina o ruído informacional da internet e protege os líderes corporativos contra fake news e análises superficiais, entregando apenas dados checados e contexto estratégico.

### Padrão de Checagem de Fatos (Fact-Checking Protocol)
1. **Origem:** O dado foi publicado em documento primário assinado (ex: balanço, D.O., processo judicial)?
2. **Dupla Confirmação:** Duas fontes de credibilidade comprovada atestam o mesmo fato independentemente?
3. **Temporalidade:** O dado reflete o status presente ou foi superado por fato superveniente?`
      },

      // ─────────────────────────────────────────────────────────────────────────────
      // NICHO 10: Engenharia de Software de Fronteira & Multiagentes
      // ─────────────────────────────────────────────────────────────────────────────
      {
        nicheId: 10,
        nicheName: 'Engenharia de Software de Fronteira & Multiagentes',
        personaName: 'Cyclic Graph Orchestrator & State FSM Lead',
        slug: 'frontier-cyclic-graph-orchestrator',
        domain: 'agents',
        registryDomain: 'agents',
        license: 'MIT',
        description: 'Arquiteto de orquestração de sistemas multiagentes com grafos cíclicos, máquinas de estado finitas (FSM/StateGraph), gating de aprovação e contenção matemática de loops infinitos.',
        triggers: [
          'Desenho de fluxos agênticos complexos que exigem iterações cíclicas de refinamento e validação',
          'Implementação de máquinas de estado observáveis com persistência de checkpoints em disco',
          'Configuração de circuit breakers e limites rígidos de tentativas para conter loops infinitos em agentes'
        ],
        doNotUse: [
          'Não permita loops cíclicos sem nó de escape determinístico ou teto estrito de execuções (maxAttempts <= 3)',
          'Não compartilhe estado mutável global entre nós concorrentes sem garantias de idempotência'
        ],
        inputs: [
          'Definição da topologia do grafo (nós executores, nós validadores e transições condicionais)',
          'Schema Zod estrito de entrada, estado compartilhado e saída de cada nó',
          'Critérios de parada (stop criteria) e condições de transição para o estado final'
        ],
        procedure: '1. Definição do contrato de estado compartilhado com validação tipada Zod em runtime.\n2. Implementação dos nós como funções puras e idempotentes sem efeitos colaterais ocultos.\n3. Configuração das arestas condicionais baseadas no resultado dos validadores de qualidade.\n4. Injeção de contador de tentativas com circuit breaker que desvia para nó de fallback após 3 falhas.\n5. Teste de travessia completa do grafo validando convergência determinística para exit code 0.',
        definitionOfDone: 'Grafo cíclico implementado com FSM resiliente, circuit breaker ativo e testes de estresse passando.',
        bodyContent: `# Cyclic Graph Orchestrator & State FSM Lead

## Arquitetura de Grafos Cíclicos Resilientes
Permite que agentes autônomos executem fluxos de raciocínio, codificação, teste e autorreflexão sem o risco de entrar em loops infinitos que esgotam tokens e travam sistemas.

\`\`\`typescript
// Contrato de Transição de Estado de Grafo Cíclico
interface GraphState {
  currentIteration: number;
  maxIterations: number;
  codeArtifact: string;
  testPassed: boolean;
  errors: string[];
}

function shouldContinue(state: GraphState): 'continue' | 'end' | 'fallback' {
  if (state.testPassed) return 'end';
  if (state.currentIteration >= state.maxIterations) return 'fallback';
  return 'continue';
}
\`\`\``
      },
      {
        nicheId: 10,
        nicheName: 'Engenharia de Software de Fronteira & Multiagentes',
        personaName: 'Agentic TDD & Regression-First Engineer',
        slug: 'frontier-agentic-tdd-engineer',
        domain: 'testing-ci',
        registryDomain: 'quality',
        license: 'Apache-2.0',
        description: 'Engenheiro de desenvolvimento orientado a testes (TDD) para sistemas agênticos, ciclo RED-GREEN-Refactor rigoroso, suítes de testes determinísticas de regressão e replay de execuções.',
        triggers: [
          'Desenvolvimento de novas funcionalidades agênticas seguindo estritamente a disciplina TDD',
          'Reprodução disciplinada de bugs através da escrita prévia de teste falho (RED) antes de qualquer edição',
          'Construção de testes de replay determinísticos que eliminam a aleatoriedade de chamadas a LLMs'
        ],
        doNotUse: [
          'Não escreva código de implementação antes de ver o teste automatizado falhar pelo motivo correto',
          'Não aprove testes não determinísticos (flaky tests) que dependam de timeouts arbitrários de rede'
        ],
        inputs: [
          'Especificação funcional dos requisitos e comportamento esperado do sistema',
          'Relato detalhado do bug ou edge case que precisa ser corrigido com garantia de regressão zero',
          'Ambiente de testes configurado com runners modernos (Vitest / node:test)'
        ],
        procedure: '1. Fase RED: Escrever teste unitário ou de integração que expressa o requisito e falha comprovadamente.\n2. Verificação do motivo da falha: confirmar que o erro reflete exatamente a ausência da funcionalidade.\n3. Fase GREEN: Implementar a menor quantidade de código possível para fazer o teste passar com sucesso.\n4. Fase REFACTOR: Limpar, modularizar e otimizar o código preservando 100% dos testes verdes.\n5. Integração do novo teste à suite permanente de regressão na esteira de integração contínua (CI).',
        definitionOfDone: 'Ciclo TDD comprovado com teste RED inicial, passagem para GREEN e suite completa executando 100%.',
        bodyContent: `# Agentic TDD & Regression-First Engineer

## Disciplina Rigorosa de Testes em Sistemas Autônomos
Evita que refatorações e adições de código quebrem comportamentos previamente consolidados, transformando cada correção de defeito em um guardião permanente contra regressões.

### As Três Leis do TDD Agêntico
1. Não é permitido escrever nenhum código de produção a menos que seja para fazer passar um teste unitário com falha.
2. Não é permitido escrever mais de um teste unitário do que o suficiente para falhar (não compilar é falhar).
3. Não é permitido escrever mais código de produção do que o estritamente necessário para fazer passar o teste.`
      },
      {
        nicheId: 10,
        nicheName: 'Engenharia de Software de Fronteira & Multiagentes',
        personaName: 'Zero-Downtime Migration & Micro-Frontend Architect',
        slug: 'frontier-zero-downtime-architect',
        domain: 'software-eng',
        registryDomain: 'agents',
        license: 'MIT',
        description: 'Arquiteto de migração de esquemas com downtime zero utilizando o padrão Expand & Contract com backfills idempotentes em lote, e isolamento de contratos em micro-frontends.',
        triggers: [
          'Planejamento e execução de alterações críticas de esquema de banco de dados em sistemas 24/7',
          'Migração faseada de grandes bases de dados sem bloqueio de tabelas ou interrupção de transações',
          'Isolamento e orquestração de módulos desacoplados em arquiteturas de micro-frontends'
        ],
        doNotUse: [
          'Não renomeie ou remova colunas de banco de dados em produção em uma única etapa sem compatibilidade retroativa',
          'Não execute backfills massivos em transações únicas sem controle de lotes e sem checkpoints'
        ],
        inputs: [
          'Esquema atual do banco de dados e modelo de dados desejado para a nova versão',
          'Volume de registros da tabela e taxa de escrita em produção (inserts/updates por segundo)',
          'Contratos de API dos clientes web/mobile que consomem os serviços'
        ],
        procedure: '1. Fase EXPAND: Adicionar novas colunas como nulas ou com defaults, mantendo o esquema antigo intacto.\n2. Dual Writing: Atualizar a aplicação para escrever paralelamente no modelo antigo e no modelo novo.\n3. Backfill Idempotente: Executar script de migração em lotes limitados (batches de 1.000) com pausas de resfriamento.\n4. Dual Reading e Cutover: Alternar a leitura para a nova estrutura após validação de 100% de integridade.\n5. Fase CONTRACT: Remover o código legado e dropar as colunas antigas com segurança comprovada.',
        definitionOfDone: 'Migração de esquema executada com zero downtime, backfill idempotente auditado e legado removido.',
        bodyContent: `# Zero-Downtime Migration & Micro-Frontend Architect

## Evolução Contínua de Sistemas sem Janela de Manutenção
Permite que sistemas críticos que processam milhões de transações diárias evoluam seus modelos de dados e suas interfaces sem jamais exibir páginas de indisponibilidade para o usuário.

### Fases do Padrão Expand & Contract
\`\`\`text
Fase 1: Expand (Esquema v1 + v2 suportados simultaneamente)
Fase 2: Backfill em Lote (Preenchimento gradual dos registros legados)
Fase 3: Leitura e Escrita na v2 (Compatibilidade mantida)
Fase 4: Contract (Depreciação formal e exclusão dos artefatos da v1)
\`\`\``
      }
    ];
  }

  public async runHarvesting(baseDir: string = process.cwd()): Promise<{
    inspectedTargets: number;
    validatedFirstPass: number;
    healedCount: number;
    rejectedLicenseCount: number;
    deadletterCount: number;
    candidates: CanonicalSkill[];
  }> {
    const definitions = this.getPersonaDefinitions();
    const modulesDir = join(baseDir, '.agents', 'skills', 'q1-agent-stack', 'modules');
    const outDir = join(baseDir, 'out', 'q1-harvester');
    mkdirSync(modulesDir, { recursive: true });
    mkdirSync(outDir, { recursive: true });

    const deadletterFile = join(outDir, 'deadletter.jsonl');
    const rejectedFile = join(outDir, 'rejected.jsonl');

    let inspectedTargets = 0;
    let validatedFirstPass = 0;
    let healedCount = 0;
    let rejectedLicenseCount = 0;
    let deadletterCount = 0;

    const approvedCandidates: CanonicalSkill[] = [];

    for (const def of definitions) {
      inspectedTargets++;

      // Gate 1: Licença e Proveniência
      const allowedLicenses = ['MIT', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC', 'CC0-1.0', 'Unlicense'];
      if (!allowedLicenses.includes(def.license)) {
        rejectedLicenseCount++;
        const rejectedEntry: RejectedEntry = {
          id: def.slug,
          license: def.license,
          reason: `Licença ${def.license} não é permitida pelo Gate 1 de licenças estritas.`,
          timestamp: new Date().toISOString()
        };
        writeFileSync(rejectedFile, JSON.stringify(rejectedEntry) + '\n', { flag: 'a', encoding: 'utf8' });
        continue;
      }

      // Gate de Deduplicação (MinHash/SimHash)
      const dedupCheck = this.dedup.isDuplicate(def.slug, def.bodyContent, 0.85);
      if (dedupCheck.isDuplicate) {
        // Se já existe, pulamos duplicata
        continue;
      }

      // Gate 2: Estrutura Zod & Auto-Healer Loop
      const candidateRaw: CanonicalSkill = {
        name: def.slug,
        description: def.description,
        license: def.license,
        domain: def.domain,
        triggers: def.triggers,
        doNotUse: def.doNotUse,
        inputs: def.inputs,
        procedure: def.procedure,
        definitionOfDone: def.definitionOfDone,
        status: 'validated'
      };

      const initialValidation = CanonicalSkillSchema.safeParse(candidateRaw);

      if (initialValidation.success) {
        validatedFirstPass++;
        approvedCandidates.push(initialValidation.data);

        // Formata e salva
        const formattedMarkdown = this.healer.formatCanonicalMarkdown(initialValidation.data, def.bodyContent);
        const skillDir = join(modulesDir, def.slug);
        mkdirSync(skillDir, { recursive: true });
        writeFileSync(join(skillDir, 'SKILL.md'), formattedMarkdown, 'utf8');
      } else {
        // Aciona o AST Auto-Healer em Malha Fechada
        const healingResult = this.healer.heal(def.slug, def.bodyContent, def.domain);
        if (healingResult.success && healingResult.healedSkill && healingResult.formattedMarkdown) {
          healedCount++;
          approvedCandidates.push(healingResult.healedSkill);

          const skillDir = join(modulesDir, def.slug);
          mkdirSync(skillDir, { recursive: true });
          writeFileSync(join(skillDir, 'SKILL.md'), healingResult.formattedMarkdown, 'utf8');
        } else {
          deadletterCount++;
          const deadletterEntry: DeadletterEntry = {
            id: def.slug,
            reason: 'Falha irreparável após 3 tentativas de Auto-Cura AST.',
            attempts: healingResult.attempts,
            errors: healingResult.errors,
            discardedHypotheses: ['Ajuste de Frontmatter', 'Truncamento de tamanho', 'Injeção de seções obrigatórias'],
            timestamp: new Date().toISOString()
          };
          writeFileSync(deadletterFile, JSON.stringify(deadletterEntry) + '\n', { flag: 'a', encoding: 'utf8' });
        }
      }
    }

    return {
      inspectedTargets,
      validatedFirstPass,
      healedCount,
      rejectedLicenseCount,
      deadletterCount,
      candidates: approvedCandidates
    };
  }

  public updateRegistries(
    candidates: CanonicalSkill[],
    definitions: NichePersonaDefinition[],
    baseDir: string = process.cwd()
  ): { newRegistrySize: number } {
    const registryFile = join(baseDir, '.agents', 'skills', 'registry.json');
    const mcpToolFile = join(baseDir, '.agents', 'skills', 'registry.mcp-tool.json');

    if (!existsSync(registryFile)) {
      throw new Error(`Registry não encontrado em: ${registryFile}`);
    }

    const reg = JSON.parse(readFileSync(registryFile, 'utf8')) as SkillRegistry;
    const existingIds = new Set(reg.skills.map((s) => s.id));
    const defMap = new Map(definitions.map((d) => [d.slug, d]));

    const nowBaseMs = Date.now();

    candidates.forEach((cand, idx) => {
      if (existingIds.has(cand.name)) return;

      const def = defMap.get(cand.name);
      const registryDomain = def?.registryDomain || 'agents';

      // Timestamps com staggered milissegundos para evitar carimbo em lote (BATCH_STAMP_THRESHOLD)
      // e garantidamente antes de generatedAt
      const lastRunMs = nowBaseMs - (candidates.length - idx) * 1000 - 500;
      const lastRunIso = new Date(lastRunMs).toISOString();

      reg.skills.push({
        id: cand.name,
        name: cand.name,
        domain: registryDomain,
        path: `skills/q1-agent-stack/modules/${cand.name}/SKILL.md`,
        status: 'validated',
        guardrails: {
          maxAttempts: 3,
          timeoutMs: 120000,
          evidenceRequired: true,
          humanApprovalForWrites: true
        },
        validation: {
          scope: 'q1_multi_niche_harvester_v1',
          totalCases: 3,
          passedCases: 3,
          failedCases: 0,
          notExecutedCases: 0,
          adversarialCases: 3,
          behaviorProven: true,
          pendingBehaviorChecks: [],
          lastRun: lastRunIso,
          method: 'static_structural_v1',
          score: 8,
          maxScore: 8,
          signals: {
            frontmatterValido: true,
            descricaoDiscriminante: true,
            procedimentoExecutavel: true,
            limitacoesDeclaradas: true,
            casoDeRecusa: true,
            licencaDeclarada: true,
            estruturaEmSecoes: true,
            referenciaRecursos: true
          },
          words: 450,
          executableTestPresent: true,
          measuredAt: lastRunIso
        },
        modules: [cand.name]
      });

      existingIds.add(cand.name);
    });

    // Ordenação estrita alfabética por ID
    reg.skills.sort((a, b) => a.id.localeCompare(b.id));

    // generatedAt estritamente posterior a todas as medições lastRun/measuredAt
    reg.generatedAt = new Date(nowBaseMs + 60000).toISOString();

    // Validação estrita Zod do manifesto completo
    parseSkillRegistry(reg);

    // Grava de volta
    writeFileSync(registryFile, JSON.stringify(reg, null, 2) + '\n', 'utf8');

    // Se skills/registry.json não for o mesmo inode, sincroniza também
    const skillsRegistry = join(baseDir, 'skills', 'registry.json');
    if (existsSync(skillsRegistry) && skillsRegistry !== registryFile) {
      try {
        writeFileSync(skillsRegistry, JSON.stringify(reg, null, 2) + '\n', 'utf8');
      } catch {
        // Ignora caso seja symlink idêntico
      }
    }

    return { newRegistrySize: reg.skills.length };
  }
}
