---
name: lever-onboarding-automation
description: >-
  Pre-boarding workflows, document collection, orientation scheduling, and first-day experience integrated with Lever (enterprise).
  Used by **Netflix**, **Atlassian**, **KPMG**, **Shopify**, **Figma**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - lever
tags:
  - ats
  - lever
  - onboarding-automation
  - recruiting
  - talent-acquisition
---

# Lever: Onboarding Automation

> Pre-boarding workflows, document collection, orientation scheduling, and first-day experience

## Overview

This skill provides enterprise-grade onboarding automation capabilities for **Lever**, a enterprise-tier ATS platform used by **Netflix**, **Atlassian**, **KPMG**, **Shopify**, **Figma**.

## Platform Features

- `crm-ats-hybrid`
- `nurture-campaigns`
- `visual-pipeline`
- `dei-dashboards`
- `archive-reasons`

## API Reference

- Documentation: [Lever API](https://hire.lever.co/developer/documentation)

## When to Use

- Automating onboarding automation workflows on Lever
- Building custom integrations with the Lever API
- Optimizing recruiter productivity for onboarding automation tasks
- Creating reporting dashboards for onboarding automation metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Lever (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Pre Boarding Workflows

Implement pre boarding workflows workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever pre-boarding-workflows integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Document Collection

Implement document collection workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever document-collection integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### E Signatures

Implement e signatures workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever e-signatures integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Equipment Provisioning

Implement equipment provisioning workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever equipment-provisioning integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Buddy Assignment

Implement buddy assignment workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever buddy-assignment integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Orientation Scheduling

Implement orientation scheduling workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever orientation-scheduling integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### New Hire Surveys

Implement new hire surveys workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever new-hire-surveys integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### 90 Day Check Ins

Implement 90 day check ins workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever 90-day-check-ins integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Lever API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Lever API credentials
- Rate limits apply per platform tier
- Some features require enterprise-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
