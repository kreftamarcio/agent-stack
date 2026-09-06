/**
 * TACOCLIP — MÓDULO DE TERRITÓRIO & ESCOPO REGIONAL
 * ===================================================
 * Delimitação de abrangência geográfica e filtros regionais.
 */

import { ScopeSchema, type Scope } from "./contracts.js";

export function validateScope(rawScope: unknown): Scope {
  return ScopeSchema.parse(rawScope);
}

export function matchesTerritory(
  sourceText: string,
  territoryName: string,
  excludedTerms: string[] = []
): boolean {
  if (!sourceText || !territoryName) return false;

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
