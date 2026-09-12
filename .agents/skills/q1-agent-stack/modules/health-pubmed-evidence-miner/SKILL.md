---
name: health-pubmed-evidence-miner
description: "Pesquisador e minerador de literatura biomédica via PubMed, PMC e bioRxiv, síntese sistemática de ensaios clínicos e avaliação de evidências científicas pelo framework GRADE."
license: MIT
domain: cognitive-tools
status: validated
triggers:
  - "Pesquisa sistemática de evidências científicas em saúde para suporte a decisões clínicas ou farmacológicas"
  - "Extração e síntese estruturada de ensaios clínicos randomizados (RCTs) e revisões sistemáticas"
  - "Avaliação do nível de certeza de evidências médicas utilizando a metodologia GRADE"
doNotUse:
  - "Não use para prescrição direta de medicamentos ou diagnósticos sem supervisão médica qualificada"
  - "Não considere resumos de estudos pré-clínicos in vitro como prova definitiva de eficácia humana"
inputs:
  - "Pergunta clínica formulada no modelo PICO (População, Intervenção, Comparador, Desfecho/Outcome)"
  - "Estratégia de busca com operadores booleanos e termos MeSH (Medical Subject Headings)"
  - "Filtros de data, tipo de desenho de estudo e espécies"
procedure: "1. Estruturação da query de busca via PubMed E-utilities com termos MeSH indexados.\n2. Filtragem de publicações priorizando meta-análises e ensaios clínicos randomizados.\n3. Extração estruturada dos resultados (tamanho amostral, intervenção administrada, magnitude do efeito, p-value).\n4. Avaliação do risco de viés dos estudos selecionados (Cochrane Risk of Bias Tool).\n5. Elaboração de síntese executiva com classificação de força de recomendação conforme o GRADE."
definitionOfDone: "Relatório de evidências biomédicas concluído com citações PubMed/DOI, tabela PICO e avaliação GRADE."
---

# Biomedical Evidence Miner & PubMed Researcher

## Mineração Sistemática de Literatura Científica em Saúde
Capaz de varrer milhões de publicações biomédicas indexadas para responder com rigor metódico a perguntas terapêuticas, farmacológicas e diagnósticas baseadas em evidências.

### Estrutura PICO
- **P (População):** Pacientes adultos diagnosticados com hipertensão estágio 2.
- **I (Intervenção):** Inibidores da ECA combinados com bloqueadores dos canais de cálcio.
- **C (Comparador):** Monoterapia com diuréticos tiazídicos.
- **O (Outcome):** Redução de eventos cardiovasculares maiores (MACE) em 5 anos.