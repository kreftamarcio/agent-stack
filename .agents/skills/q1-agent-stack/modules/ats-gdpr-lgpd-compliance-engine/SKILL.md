---
name: ats-gdpr-lgpd-compliance-engine
description: >-
  Automated GDPR/LGPD compliance for recruiting: consent management, data retention, right-to-erasure, and audit trails
domain: automation
license: MIT
tier: expert
category: compliance
platform: cross-platform
tags:
  - ats
  - compliance
  - cross-platform
  - recruiting
  - talent-acquisition
---

# GDPR/LGPD Compliance Engine for Recruiting

> Automated GDPR/LGPD compliance for recruiting: consent management, data retention, right-to-erasure, and audit trails

## Overview

Ensure full regulatory compliance for candidate data across all jurisdictions.

## Compliance Checklist

```typescript
interface ComplianceCheck {
  regulation: "GDPR" | "LGPD" | "CCPA" | "EEOC" | "OFCCP";
  requirement: string;
  implemented: boolean;
  automatedCheck: boolean;
  lastAudit: string;
  nextAudit: string;
}

const GDPR_REQUIREMENTS: ComplianceCheck[] = [
  { regulation: "GDPR", requirement: "Explicit consent before processing", implemented: true, automatedCheck: true, lastAudit: "2026-01-01", nextAudit: "2026-04-01" },
  { regulation: "GDPR", requirement: "Right to access personal data", implemented: true, automatedCheck: true, lastAudit: "2026-01-01", nextAudit: "2026-04-01" },
  { regulation: "GDPR", requirement: "Right to erasure (forget)", implemented: true, automatedCheck: true, lastAudit: "2026-01-01", nextAudit: "2026-04-01" },
  { regulation: "GDPR", requirement: "Data portability", implemented: true, automatedCheck: false, lastAudit: "2026-01-01", nextAudit: "2026-04-01" },
  { regulation: "GDPR", requirement: "Data retention limits", implemented: true, automatedCheck: true, lastAudit: "2026-01-01", nextAudit: "2026-04-01" },
];
```

## Data Retention Automation

```bash
# Auto-purge candidates past retention period
# Greenhouse API - GDPR data deletion
curl -X DELETE "https://harvest.greenhouse.io/v1/candidates/{id}/gdpr" \
  -H "Authorization: Basic $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"reason": "retention_period_expired"}'
```

## Consent Management Flow

```mermaid
graph TD
  A[Candidate Applies] --> B{Consent Given?}
  B -->|Yes| C[Process Application]
  B -->|No| D[Request Consent]
  D --> E{Consent Given?}
  E -->|Yes| C
  E -->|No| F[Cannot Process]
  C --> G[Set Retention Timer]
  G --> H{Period Expired?}
  H -->|Yes| I[Notify & Delete]
  H -->|No| J[Continue Processing]
```

## Limitations

- Requires appropriate platform API credentials
- Subject to platform rate limits and API quotas
- Compliance requirements vary by jurisdiction
- Regular updates needed as platform APIs evolve
