---
name: breezy-hr-offer-management
description: >-
  Offer letter generation, comp analysis, approval workflows, and candidate negotiation integrated with Breezy HR (smb).
  Used by **Small-mid enterprises worldwide**.
domain: automation
license: MIT
tier: smb
platforms:
  - breezy-hr
tags:
  - ats
  - breezy-hr
  - offer-management
  - recruiting
  - talent-acquisition
---

# Breezy HR: Offer Management & Negotiation

> Offer letter generation, comp analysis, approval workflows, and candidate negotiation

## Overview

This skill provides enterprise-grade offer management & negotiation capabilities for **Breezy HR**, a smb-tier ATS platform used by **Small-mid enterprises worldwide**.

## Platform Features

- `drag-drop-pipeline`
- `automated-scheduling`
- `job-board-distribution`
- `team-collaboration`
- `gdpr-tools`

## API Reference

- Documentation: [Breezy HR API](https://developer.breezy.hr/)

## When to Use

- Automating offer management & negotiation workflows on Breezy HR
- Building custom integrations with the Breezy HR API
- Optimizing recruiter productivity for offer management tasks
- Creating reporting dashboards for offer management & negotiation metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Breezy HR (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Offer Letter Generation

Implement offer letter generation workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR offer-letter-generation integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Compensation Benchmarking

Implement compensation benchmarking workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR compensation-benchmarking integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Approval Workflows

Implement approval workflows workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR approval-workflows integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Counter Offer Handling

Implement counter offer handling workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR counter-offer-handling integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Signing Bonus Calculation

Implement signing bonus calculation workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR signing-bonus-calculation integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Equity Package Modeling

Implement equity package modeling workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR equity-package-modeling integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Offer Acceptance Tracking

Implement offer acceptance tracking workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR offer-acceptance-tracking integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Competitive Analysis

Implement competitive analysis workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR competitive-analysis integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Breezy HR API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Breezy HR API credentials
- Rate limits apply per platform tier
- Some features require smb-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
