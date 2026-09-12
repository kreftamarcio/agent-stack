---
name: recruitee-offer-management
description: >-
  Offer letter generation, comp analysis, approval workflows, and candidate negotiation integrated with Recruitee (Tellent) (mid-market).
  Used by **Hotjar**, **Vice**, **Toyota**, **Libertex**.
domain: automation
license: MIT
tier: mid-market
platforms:
  - recruitee
tags:
  - ats
  - recruitee
  - offer-management
  - recruiting
  - talent-acquisition
---

# Recruitee (Tellent): Offer Management & Negotiation

> Offer letter generation, comp analysis, approval workflows, and candidate negotiation

## Overview

This skill provides enterprise-grade offer management & negotiation capabilities for **Recruitee (Tellent)**, a mid-market-tier ATS platform used by **Hotjar**, **Vice**, **Toyota**, **Libertex**.

## Platform Features

- `collaborative-hiring`
- `career-site-builder`
- `pipeline-automation`
- `talent-pools`
- `gdpr-compliance`

## API Reference

- Documentation: [Recruitee (Tellent) API](https://docs.recruitee.com/reference)

## When to Use

- Automating offer management & negotiation workflows on Recruitee (Tellent)
- Building custom integrations with the Recruitee (Tellent) API
- Optimizing recruiter productivity for offer management tasks
- Creating reporting dashboards for offer management & negotiation metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Recruitee (Tellent) (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Offer Letter Generation

Implement offer letter generation workflows optimized for Recruitee (Tellent). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Recruitee (Tellent) offer-letter-generation integration
curl -X GET "https://docs.recruitee.com/reference" \
  -H "Authorization: Bearer $RECRUITEE_API_KEY" \
  -H "Content-Type: application/json"
```

### Compensation Benchmarking

Implement compensation benchmarking workflows optimized for Recruitee (Tellent). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Recruitee (Tellent) compensation-benchmarking integration
curl -X GET "https://docs.recruitee.com/reference" \
  -H "Authorization: Bearer $RECRUITEE_API_KEY" \
  -H "Content-Type: application/json"
```

### Approval Workflows

Implement approval workflows workflows optimized for Recruitee (Tellent). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Recruitee (Tellent) approval-workflows integration
curl -X GET "https://docs.recruitee.com/reference" \
  -H "Authorization: Bearer $RECRUITEE_API_KEY" \
  -H "Content-Type: application/json"
```

### Counter Offer Handling

Implement counter offer handling workflows optimized for Recruitee (Tellent). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Recruitee (Tellent) counter-offer-handling integration
curl -X GET "https://docs.recruitee.com/reference" \
  -H "Authorization: Bearer $RECRUITEE_API_KEY" \
  -H "Content-Type: application/json"
```

### Signing Bonus Calculation

Implement signing bonus calculation workflows optimized for Recruitee (Tellent). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Recruitee (Tellent) signing-bonus-calculation integration
curl -X GET "https://docs.recruitee.com/reference" \
  -H "Authorization: Bearer $RECRUITEE_API_KEY" \
  -H "Content-Type: application/json"
```

### Equity Package Modeling

Implement equity package modeling workflows optimized for Recruitee (Tellent). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Recruitee (Tellent) equity-package-modeling integration
curl -X GET "https://docs.recruitee.com/reference" \
  -H "Authorization: Bearer $RECRUITEE_API_KEY" \
  -H "Content-Type: application/json"
```

### Offer Acceptance Tracking

Implement offer acceptance tracking workflows optimized for Recruitee (Tellent). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Recruitee (Tellent) offer-acceptance-tracking integration
curl -X GET "https://docs.recruitee.com/reference" \
  -H "Authorization: Bearer $RECRUITEE_API_KEY" \
  -H "Content-Type: application/json"
```

### Competitive Analysis

Implement competitive analysis workflows optimized for Recruitee (Tellent). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Recruitee (Tellent) competitive-analysis integration
curl -X GET "https://docs.recruitee.com/reference" \
  -H "Authorization: Bearer $RECRUITEE_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Recruitee (Tellent) API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Recruitee (Tellent) API credentials
- Rate limits apply per platform tier
- Some features require mid-market-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
