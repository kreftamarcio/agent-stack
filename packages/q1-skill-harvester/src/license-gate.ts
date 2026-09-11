import { LicenseVerdict } from './contracts.js';

const ALLOWED_SPDX = new Set([
  'MIT',
  'Apache-2.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'ISC',
  'CC0-1.0',
  'Unlicense',
  '0BSD',
]);

const REVIEW_SPDX = new Set([
  'GPL-2.0-only',
  'GPL-2.0-or-later',
  'GPL-3.0-only',
  'GPL-3.0-or-later',
  'AGPL-3.0-only',
  'AGPL-3.0-or-later',
  'LGPL-2.1-only',
  'LGPL-2.1-or-later',
  'LGPL-3.0-only',
  'LGPL-3.0-or-later',
  'CC-BY-4.0',
  'CC-BY-SA-4.0',
  'MPL-2.0',
]);

const BLOCKED_SPDX_PATTERNS = [
  'CC-BY-NC',
  'CC-BY-ND',
  'BSL',
  'SSPL',
  'NON-COMMERCIAL',
  'COMMERCIAL',
  'NO-DERIVATIVES',
];

export interface LicenseGateResult {
  spdx: string;
  verdict: LicenseVerdict;
  reason: string;
  attribution: string;
}

export function evaluateLicense(rawSpdx: string | null | undefined, licenseBody?: string): LicenseGateResult {
  if (!rawSpdx || rawSpdx.trim() === '' || rawSpdx.toUpperCase() === 'NOASSERTION' || rawSpdx.toUpperCase() === 'NONE') {
    return {
      spdx: 'NONE',
      verdict: 'review',
      reason: 'Sem LICENSE detectável na API. Encaminhado para revisão humana obrigatória.',
      attribution: 'Atribuição pendente de identificação de licença pelo revisor.',
    };
  }

  const normalized = rawSpdx.trim();

  // 1. Check blocked patterns
  const upper = normalized.toUpperCase();
  for (const pat of BLOCKED_SPDX_PATTERNS) {
    if (upper.includes(pat)) {
      return {
        spdx: normalized,
        verdict: 'block',
        reason: `Licença restritiva detectada (${pat}). Proibida redistribuição comercial ou modificação.`,
        attribution: 'Uso comercial não autorizado pelos termos da licença.',
      };
    }
  }

  if (licenseBody) {
    const lowerBody = licenseBody.toLowerCase();
    if (
      lowerBody.includes('non-commercial') ||
      lowerBody.includes('noncommercial') ||
      lowerBody.includes('no derivatives') ||
      lowerBody.includes('all rights reserved')
    ) {
      return {
        spdx: normalized,
        verdict: 'block',
        reason: 'Cláusula restritiva encontrada no corpo da licença (non-commercial ou no-derivatives).',
        attribution: 'Uso comercial não autorizado pelos termos da licença.',
      };
    }
  }

  // 2. Check allow list
  if (ALLOWED_SPDX.has(normalized)) {
    let attribution = 'Exige inclusão do aviso de copyright e permissão original.';
    if (normalized === 'CC0-1.0' || normalized === 'Unlicense' || normalized === '0BSD') {
      attribution = 'Domínio público / Dedicação livre sem exigência de atribuição formal.';
    }
    return {
      spdx: normalized,
      verdict: 'allow',
      reason: 'Licença permissiva compatível com ecossistema corporativo Q1.',
      attribution,
    };
  }

  // 3. Check review list
  if (REVIEW_SPDX.has(normalized)) {
    return {
      spdx: normalized,
      verdict: 'review',
      reason: 'Licença copyleft ou com atribuição estrita (requer análise de conformidade).',
      attribution: 'Exige disponibilização de fontes derivadas ou atribuição destacada ao autor original.',
    };
  }

  // 4. Fallback: unknown custom license -> review
  return {
    spdx: normalized,
    verdict: 'review',
    reason: `Licença customizada (${normalized}) não mapeada no catálogo canônico.`,
    attribution: 'Revisar termos específicos do arquivo de licença do repositório.',
  };
}
