---
name: breezy-hr-high-volume-hiring
description: >-
  Mass hiring automation, campus recruiting events, seasonal workforce, and RPO management integrated with Breezy HR (smb).
  Used by **Small-mid enterprises worldwide**.
domain: automation
license: MIT
tier: smb
platforms:
  - breezy-hr
tags:
  - ats
  - breezy-hr
  - high-volume-hiring
  - recruiting
  - talent-acquisition
---

# Breezy HR: High-Volume & Campus Recruiting

> Mass hiring automation, campus recruiting events, seasonal workforce, and RPO management

## Overview

This skill provides enterprise-grade high-volume & campus recruiting capabilities for **Breezy HR**, a smb-tier ATS platform used by **Small-mid enterprises worldwide**.

## Platform Features

- `drag-drop-pipeline`
- `automated-scheduling`
- `job-board-distribution`
- `team-collaboration`
- `gdpr-tools`

## API Reference

- Documentation: [Breezy HR API](https://developer.breezy.hr/)

## When to Use

- Automating high-volume & campus recruiting workflows on Breezy HR
- Building custom integrations with the Breezy HR API
- Optimizing recruiter productivity for high volume hiring tasks
- Creating reporting dashboards for high-volume & campus recruiting metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Breezy HR (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Mass Hiring Automation

Implement mass hiring automation workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR mass-hiring-automation integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Campus Event Management

Implement campus event management workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR campus-event-management integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Career Fair Logistics

Implement career fair logistics workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR career-fair-logistics integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Seasonal Workforce

Implement seasonal workforce workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR seasonal-workforce integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Rpo Management

Implement rpo management workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR rpo-management integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Contractor Management

Implement contractor management workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR contractor-management integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Temp To Perm Tracking

Implement temp to perm tracking workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR temp-to-perm-tracking integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Bulk Communication

Implement bulk communication workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR bulk-communication integration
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
