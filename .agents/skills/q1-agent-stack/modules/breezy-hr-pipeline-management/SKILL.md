---
name: breezy-hr-pipeline-management
description: >-
  Candidate pipeline optimization, stage automation, workflow rules, and hiring velocity tracking integrated with Breezy HR (smb).
  Used by **Small-mid enterprises worldwide**.
domain: automation
license: MIT
tier: smb
platforms:
  - breezy-hr
tags:
  - ats
  - breezy-hr
  - pipeline-management
  - recruiting
  - talent-acquisition
---

# Breezy HR: Pipeline Management & Workflow Automation

> Candidate pipeline optimization, stage automation, workflow rules, and hiring velocity tracking

## Overview

This skill provides enterprise-grade pipeline management & workflow automation capabilities for **Breezy HR**, a smb-tier ATS platform used by **Small-mid enterprises worldwide**.

## Platform Features

- `drag-drop-pipeline`
- `automated-scheduling`
- `job-board-distribution`
- `team-collaboration`
- `gdpr-tools`

## API Reference

- Documentation: [Breezy HR API](https://developer.breezy.hr/)

## When to Use

- Automating pipeline management & workflow automation workflows on Breezy HR
- Building custom integrations with the Breezy HR API
- Optimizing recruiter productivity for pipeline management tasks
- Creating reporting dashboards for pipeline management & workflow automation metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Breezy HR (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Pipeline Stages

Implement pipeline stages workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR pipeline-stages integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Automated Stage Progression

Implement automated stage progression workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR automated-stage-progression integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Rejection Automation

Implement rejection automation workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR rejection-automation integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Notification Workflows

Implement notification workflows workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR notification-workflows integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Approval Chains

Implement approval chains workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR approval-chains integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Sla Tracking

Implement sla tracking workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR sla-tracking integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Bottleneck Detection

Implement bottleneck detection workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR bottleneck-detection integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Velocity Metrics

Implement velocity metrics workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR velocity-metrics integration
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
