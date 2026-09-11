/**
 * TACOCLIP — MÓDULO DE CURAÇÃO EDITORIAL & RECONCILIAÇÃO
 * ========================================================
 * Classificação de canais, decisões editoriais e relatórios reconciliados.
 */

import {
  ClippingReportSchema,
  type TacoClipChannel,
  type Candidate,
  type MatchDecision,
  type ClippingReport,
} from "./contracts.js";
import { decideMatch, reconcileCounts } from "./rules.js";

export { decideMatch, reconcileCounts };

export function classifyChannel(
  url: string,
  context: {
    isPressOutlet?: boolean;
    isClientDomain?: boolean;
    isSocial?: boolean;
    isOfficialGazette?: boolean;
    isBroadcastMedia?: boolean;
  } = {}
): TacoClipChannel {
  if (context.isClientDomain) return "OWNED";
  if (context.isOfficialGazette) return "AGENDA";
  if (context.isSocial) return "SHARED";
  if (context.isBroadcastMedia) return "BROADCAST";
  if (context.isPressOutlet) return "EARNED";

  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    if (host.includes("globo.com") || host.includes("folha") || host.includes("estadao") || host.includes("uol.com.br") || host.includes("gazeta")) {
      return "EARNED";
    }
    if (host.includes("twitter.com") || host.includes("x.com") || host.includes("linkedin.com") || host.includes("instagram.com")) {
      return "SHARED";
    }
    if (host.includes("gov.br") || host.includes("diariooficial") || host.includes("jusbrasil.com.br")) {
      return "AGENDA";
    }
  } catch {
    return "UNMEASURED";
  }

  return "RELATED";
}

export function buildClippingReport(params: {
  reportId: string;
  clientId: string;
  items: Candidate[];
  decisions: MatchDecision[];
  generatedAt?: string;
}): ClippingReport {
  let accepted = 0;
  let review = 0;
  let rejected = 0;

  for (const d of params.decisions) {
    if (d.decision === "ACCEPT") accepted++;
    else if (d.decision === "REVIEW") review++;
    else if (d.decision === "REJECT") rejected++;
  }

  return ClippingReportSchema.parse({
    reportId: params.reportId,
    client_id: params.clientId,
    totalItems: params.items.length,
    acceptedCount: accepted,
    reviewCount: review,
    rejectedCount: rejected,
    items: params.items,
    decisions: params.decisions,
    generatedAt: params.generatedAt || new Date().toISOString(),
  });
}
