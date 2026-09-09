/**
 * TACOCLIP — MÓDULO DE TERRITÓRIO & ESCOPO REGIONAL
 * ===================================================
 * Delimitação de abrangência geográfica e filtros regionais.
 */
import { ScopeSchema } from "./contracts.js";
export function validateScope(rawScope) {
    return ScopeSchema.parse(rawScope);
}
export function matchesTerritory(sourceText, territoryName, excludedTerms = []) {
    if (!sourceText || !territoryName)
        return false;
    const normalizedText = sourceText.toLowerCase();
    const normalizedTerritory = territoryName.toLowerCase();
    // Verifica termos de exclusão explícita
    for (const excluded of excludedTerms) {
        if (normalizedText.includes(excluded.toLowerCase())) {
            return false;
        }
    }
    // Verifica menção explícita ao território
    return normalizedText.includes(normalizedTerritory);
}
