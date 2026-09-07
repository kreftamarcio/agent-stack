# Módulo de Território & Recorte Regional (TACOCLIP)

## 1. Visão Geral & Escopo
O módulo de Território é responsável pela delimitação geográfica e jurisdicional das coletas de mídia no ecossistema TACOCLIP. Ele garante que as menções analisadas pertençam à praça contratada pelo cliente, evitando ruídos de homônimos interestaduais ou cobertura de agências fora de contexto.

## 2. Contrato de Entrada (ScopeSchema)
Toda definição territorial deve satisfazer o `ScopeSchema` em `src/tacoclip/contracts.ts`:
- `territory`: String identificando a região (ex.: `"Curitiba Metropolitana"`, `"São Paulo - Capital"`, `"Nacional"`).
- `channels`: Array contendo pelo menos um canal canônico (`EARNED`, `SHARED`, `OWNED`, `AGENDA`, `BROADCAST`, `RELATED`, `UNMEASURED`).
- `startDate` & `endDate`: Strings no formato UTC ISO-8601 (`YYYY-MM-DDTHH:mm:ssZ`).
- `keywords`: Array de palavras-chave canônicas do briefing.
- `client_id`: Identificador estrito do inquilino para isolamento multi-tenant.

## 3. Diretrizes de Geocodificação Editorial
1. **Preservação de Jurisdição:** Veículos regionais de imprensa têm precedência na apuração local sobre agregadores nacionais.
2. **Proibição de Inferência Espúria:** Se o texto da matéria não mencionar a localidade ou a entidade regional explicitamente, a matéria NÃO pode ser classificada como pertencente ao território por presunção de IP ou autor.
3. **Exclusões Geográficas Ativas:** Menções ocorridas em municípios homônimos de outros estados (ex.: "Nova York do Maranhão" vs "New York") devem ser filtradas na fase de escopo.
4. **Território Ausente Permanece Desconhecido:** Quando a localidade não puder ser determinada com evidência, o item mantém território desconhecido com motivo registrado. É proibido preencher por padrão como "Nacional" ou global. Sede do veículo, local do evento, vínculo do cliente e audiência comprovada são dimensões distintas e não intercambiáveis.
