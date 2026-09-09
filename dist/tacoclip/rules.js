import { URL } from "node:url";
/**
 * 📰 TACOCLIP DETERMINISTIC RULES (PHASE B SPEC)
 * =============================================
 * Funções puras, determinísticas e sem efeitos colaterais.
 */
const BLOCKED_HOSTNAMES = new Set([
    "localhost",
    "127.0.0.1",
    "0.0.0.0",
    "::1",
    "169.254.169.254", // AWS/GCP/Azure instance metadata
    "metadata.google.internal",
    "instance-data",
]);
const BLOCKED_EXTENSIONS = new Set([".local", ".internal", ".corp", ".lan"]);
/**
 * 1. assertSafeFetchTarget — Política de Segurança de URL (Anti-SSRF)
 * Rejeita explicitamente IPs privados, metadados de cloud e protocolos não seguros.
 */
export function assertSafeFetchTarget(inputUrl) {
    let parsed;
    try {
        parsed = new URL(inputUrl);
    }
    catch {
        throw new Error(`URL inválida ou malformada: '${inputUrl}'`);
    }
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        throw new Error(`Protocolo inseguro rejeitado ('${parsed.protocol}'). Apenas HTTP e HTTPS são permitidos.`);
    }
    const hostname = parsed.hostname.toLowerCase();
    if (BLOCKED_HOSTNAMES.has(hostname)) {
        throw new Error(`Alvo de rede restrito ou endereço de loopback/metadados rejeitado: '${hostname}'`);
    }
    for (const ext of BLOCKED_EXTENSIONS) {
        if (hostname.endsWith(ext)) {
            throw new Error(`Domínio de rede interna não roteável publicamente rejeitado: '${hostname}'`);
        }
    }
    // Checagem de faixas privadas RFC1918 e Link-Local
    const parts = hostname.split(".").map(Number);
    if (parts.length === 4 && parts.every((p) => !isNaN(p) && p >= 0 && p <= 255)) {
        const [p0, p1] = parts;
        if (p0 === 10) {
            throw new Error(`Faixa de IP privado RFC1918 (10.0.0.0/8) rejeitada: '${hostname}'`);
        }
        if (p0 === 172 && p1 >= 16 && p1 <= 31) {
            throw new Error(`Faixa de IP privado RFC1918 (172.16.0.0/12) rejeitada: '${hostname}'`);
        }
        if (p0 === 192 && p1 === 168) {
            throw new Error(`Faixa de IP privado RFC1918 (192.168.0.0/16) rejeitada: '${hostname}'`);
        }
        if (p0 === 169 && p1 === 254) {
            throw new Error(`Faixa de IP link-local / cloud metadata (169.254.0.0/16) rejeitada: '${hostname}'`);
        }
    }
    return true;
}
/**
 * 2. normalizeUrlForDedup — Normalização Canônica de URL
 * Remove parâmetros de rastreamento de campanha (UTMs, gclid, fbclid) e barra final.
 */
export function normalizeUrlForDedup(inputUrl) {
    try {
        const parsed = new URL(inputUrl);
        const trackingParams = [
            "utm_source",
            "utm_medium",
            "utm_campaign",
            "utm_term",
            "utm_content",
            "fbclid",
            "gclid",
            "ref",
            "source",
        ];
        for (const param of trackingParams) {
            parsed.searchParams.delete(param);
        }
        const portSegment = parsed.port ? `:${parsed.port}` : "";
        let normalized = `${parsed.protocol}//${parsed.hostname.toLowerCase()}${portSegment}${parsed.pathname}`;
        if (normalized.endsWith("/") && parsed.pathname !== "/") {
            normalized = normalized.slice(0, -1);
        }
        const query = parsed.searchParams.toString();
        return query ? `${normalized}?${query}` : normalized;
    }
    catch {
        return inputUrl.trim().toLowerCase();
    }
}
/**
 * 3. resolveTemporalInclusion — Resolução de Janela Temporal com Precisão
 */
export function resolveTemporalInclusion(publishedAt, temporalRange) {
    if (!publishedAt.source || publishedAt.source.trim().length === 0) {
        return {
            included: false,
            precisionVerified: false,
            reason: "Inclusão temporal rejeitada: 'published_at.source' não informado.",
        };
    }
    const pubDate = new Date(publishedAt.iso).getTime();
    const startDate = new Date(temporalRange.startDate).getTime();
    const endDate = new Date(temporalRange.endDate).getTime();
    if (isNaN(pubDate) || isNaN(startDate) || isNaN(endDate)) {
        return {
            included: false,
            precisionVerified: false,
            reason: "Timestamp temporal inválido.",
        };
    }
    const included = pubDate >= startDate && pubDate <= endDate;
    const precisionVerified = publishedAt.precision === "exact" || publishedAt.precision === "day";
    return {
        included,
        precisionVerified,
        reason: included
            ? precisionVerified
                ? "Data verificada dentro da janela temporal com precisão comprovada."
                : "Data dentro da janela porém com precisão mensal aproximada."
            : "Publicação fora da janela temporal delimitada no briefing.",
    };
}
/**
 * 4. assertClientIsolation — Garantia de Isolamento Multi-Inquilino
 */
export function assertClientIsolation(evidence, clientId) {
    if (evidence.client_id !== clientId) {
        throw new Error(`Violação crítica de isolamento de inquilino: Evidence.client_id ('${evidence.client_id}') != Briefing.client_id ('${clientId}')`);
    }
}
/**
 * 5. decideMatch — Motor Determinístico de Decisão Editorial
 * Avalia entidades-alvo, homônimos, palavras negativas e janela temporal.
 */
export function decideMatch(candidate, briefing) {
    if (candidate.client_id !== briefing.client_id) {
        throw new Error(`Violação de isolamento: candidate.client_id ('${candidate.client_id}') != briefing.client_id ('${briefing.client_id}')`);
    }
    const titleLower = candidate.title.toLowerCase();
    const matchedEntities = briefing.targetEntities.filter((e) => titleLower.includes(e.toLowerCase()));
    // 1. Checagem de palavras de exclusão / homônimos
    for (const neg of briefing.exclusionKeywords) {
        if (titleLower.includes(neg.toLowerCase())) {
            return {
                decision: "REJECT",
                reason: `Rejeitado por correspondência de palavra de exclusão ou contexto de homônimo: '${neg}'`,
                matchedEntities,
                confidence: "comprovado",
                isHomonym: true,
                client_id: briefing.client_id,
            };
        }
    }
    // 2. Resolução temporal
    const temp = resolveTemporalInclusion(candidate.published_at, {
        startDate: briefing.scope.startDate,
        endDate: briefing.scope.endDate,
    });
    if (!temp.included) {
        return {
            decision: "REJECT",
            reason: temp.reason,
            matchedEntities,
            confidence: "comprovado",
            isHomonym: false,
            client_id: briefing.client_id,
        };
    }
    // 3. Critérios de aceitação positiva
    if (matchedEntities.length > 0) {
        if (temp.precisionVerified && candidate.status === "validated") {
            return {
                decision: "ACCEPT",
                reason: "Correspondência exata da entidade-alvo com evidência validada e data precisa.",
                matchedEntities,
                confidence: "comprovado",
                isHomonym: false,
                client_id: briefing.client_id,
            };
        }
        return {
            decision: "REVIEW",
            reason: "Entidade identificada com pendência de validação de prova ou precisão temporal aproximada.",
            matchedEntities,
            confidence: "forte-evidência",
            isHomonym: false,
            client_id: briefing.client_id,
        };
    }
    return {
        decision: "REJECT",
        reason: "Nenhuma entidade-alvo declarada no briefing encontrada no título da matéria.",
        matchedEntities: [],
        confidence: "comprovado",
        isHomonym: false,
        client_id: briefing.client_id,
    };
}
/**
 * 6. reconcileCounts — Verificação Matemática de Reconciliação do Relatório
 */
export function reconcileCounts(report) {
    const sum = report.acceptedCount + report.reviewCount + report.rejectedCount;
    return sum === report.totalItems && report.decisions.length === report.totalItems;
}
