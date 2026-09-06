# Módulo de Apuração Factual & Coleta Segura (TACOCLIP)

## 1. Visão Geral & Escopo
O módulo de Apuração executa o pipeline de ingestão, sanitização de rede, verificação de fontes primárias e decomposição de alegações atômicas em dados verificáveis. Ele atua como o gatekeeper de segurança contra SSRF e alucinações factuais.

## 2. Protocolo de Segurança de Rede (assertSafeFetchTarget)
Antes de qualquer requisição externa:
1. **Bloqueio de Esquemas Inseguros:** Somente `http:` e `https:` são autorizados. Rejeição de `file:`, `ftp:`, `gopher:`.
2. **Bloqueio de Metadados de Cloud:** Rejeição do IP de metadados AWS/GCP/Azure (`169.254.169.254`).
3. **Bloqueio de RFC1918 & Localhost:** Rejeição estrita de:
   - `127.0.0.0/8` e `localhost`.
   - `10.0.0.0/8`.
   - `172.16.0.0/12`.
   - `192.168.0.0/16`.
   - Domínios locais (`.internal`, `.local`, `.corp`, `.lan`).

## 3. Deduplicação Semântica de URLs (normalizeUrlForDedup)
Para evitar que a mesma matéria republicada com diferentes parâmetros de marketing infle as métricas do cliente:
- Remoção estrita de parâmetros de rastreamento: `utm_*`, `fbclid`, `gclid`, `ref`, `source`.
- Normalização de portas padrão (80 para HTTP, 443 para HTTPS).
- Remoção de barras finais (`trailing slash`) e fragmentos de âncora (`#...`).

## 4. Decomposição de Alegações Atômicas (AtomicClaimSchema)
- Cada menção relevante é decomposta em alegações atômicas:
  - `FACT`: Alegação factual estrita. EXIGE obrigatoriamente `evidence_ref` apontando para uma evidência registrada.
  - `OPINION`: Juízo de valor de articulista ou analista. `evidence_ref` opcional.
  - `STATISTIC`: Dados numéricos ou métricas de pesquisa. Exige menção à fonte.
  - `PREDICTION`: Previsões de mercado ou estimativas futuras.
- Toda evidência requer hash SHA-256 (`content_hash`) de 64 caracteres hexadecimais e assinatura `identity_proof`.
