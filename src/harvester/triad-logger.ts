/**
 * Logger da Tríade Factual Obrigatória do Q1 Agent Stack:
 * 1. [FATO COMPROVADO]: URL primária resolvida, SHA-256 do blob em raw/ e trecho literal inspecionado.
 * 2. [INFERÊNCIA FUNDAMENTADA]: Conclusão derivada matematicamente de fatos provados.
 * 3. [LACUNA DECLARADA]: O que não foi observado no runtime. Proibido preencher lacuna com estimativa sintética.
 */
export interface ProvenFact {
  primaryUrl: string;
  blobSha256: string;
  literalSnippet: string;
  inspectedAt?: string;
}

export interface GroundedInference {
  conclusion: string;
  derivedFromFacts: string[];
  mathematicalRationale: string;
}

export interface DeclaredGap {
  unobservedAspect: string;
  reason: string;
  impact: string;
}

export class TriadLogger {
  private facts: ProvenFact[] = [];
  private inferences: GroundedInference[] = [];
  private gaps: DeclaredGap[] = [];

  public logFact(fact: ProvenFact): string {
    const inspectedAt = fact.inspectedAt || new Date().toISOString();
    this.facts.push({ ...fact, inspectedAt });
    const formatted = `[FATO COMPROVADO] URL: ${fact.primaryUrl} | SHA256: ${fact.blobSha256} | Trecho: "${fact.literalSnippet.slice(0, 80)}..." [${inspectedAt}]`;
    return formatted;
  }

  public logInference(inference: GroundedInference): string {
    this.inferences.push(inference);
    const factsList = inference.derivedFromFacts.join(', ');
    const formatted = `[INFERÊNCIA FUNDAMENTADA] Conclusão: ${inference.conclusion} | Base: [${factsList}] | Racional: ${inference.mathematicalRationale}`;
    return formatted;
  }

  public logGap(gap: DeclaredGap): string {
    this.gaps.push(gap);
    const formatted = `[LACUNA DECLARADA] Não observado: ${gap.unobservedAspect} | Razão: ${gap.reason} | Impacto: ${gap.impact}`;
    return formatted;
  }

  public getFacts(): readonly ProvenFact[] {
    return this.facts;
  }

  public getInferences(): readonly GroundedInference[] {
    return this.inferences;
  }

  public getGaps(): readonly DeclaredGap[] {
    return this.gaps;
  }

  public renderReportSection(): string {
    const lines: string[] = ['### 🛡️ Tríade Factual Auditada', ''];

    if (this.facts.length > 0) {
      lines.push('#### [FATOS COMPROVADOS]');
      for (const f of this.facts.slice(0, 10)) {
        lines.push(`- **URL:** \`${f.primaryUrl}\` | **CAS:** \`${f.blobSha256.slice(0, 16)}...\``);
        lines.push(`  > "${f.literalSnippet.replace(/\n+/g, ' ').slice(0, 120)}..."`);
      }
      lines.push('');
    }

    if (this.inferences.length > 0) {
      lines.push('#### [INFERÊNCIAS FUNDAMENTADAS]');
      for (const inf of this.inferences) {
        lines.push(`- **Conclusão:** ${inf.conclusion} (Derivado de ${inf.derivedFromFacts.length} fatos primários)`);
      }
      lines.push('');
    }

    if (this.gaps.length > 0) {
      lines.push('#### [LACUNAS DECLARADAS]');
      for (const g of this.gaps) {
        lines.push(`- **Não observado no runtime:** ${g.unobservedAspect} (${g.reason})`);
      }
      lines.push('');
    }

    return lines.join('\n');
  }
}
