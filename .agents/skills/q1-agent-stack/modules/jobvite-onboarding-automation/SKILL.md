---
name: jobvite-onboarding-automation
description: >-
  Pre-boarding workflows, document collection, orientation scheduling, and first-day experience integrated with Jobvite (Employ) (enterprise).
  Used by **Logitech**, **Premise Health**, **Shutterfly**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - jobvite
tags:
  - ats
  - jobvite
  - onboarding-automation
  - recruiting
  - talent-acquisition
---

# Jobvite (Employ): Onboarding Automation

> Pre-boarding workflows, document collection, orientation scheduling, and first-day experience

## Overview

This skill provides enterprise-grade onboarding automation capabilities for **Jobvite (Employ)**, a enterprise-tier ATS platform used by **Logitech**, **Premise Health**, **Shutterfly**.

## Platform Features

- `intelligent-messaging`
- `branded-career-sites`
- `internal-mobility`
- `employee-referrals`
- `dei-analytics`

## API Reference

- Documentation: [Jobvite (Employ) API](https://api.jobvite.com/)

## When to Use

- Automating onboarding automation workflows on Jobvite (Employ)
- Building custom integrations with the Jobvite (Employ) API
- Optimizing recruiter productivity for onboarding automation tasks
- Creating reporting dashboards for onboarding automation metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Jobvite (Employ) (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Pre Boarding Workflows

Implement pre boarding workflows workflows optimized for Jobvite (Employ). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Jobvite (Employ) pre-boarding-workflows integration
curl -X GET "https://api.jobvite.com/" \
  -H "Authorization: Bearer $JOBVITE_API_KEY" \
  -H "Content-Type: application/json"
```

### Document Collection

Implement document collection workflows optimized for Jobvite (Employ). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Jobvite (Employ) document-collection integration
curl -X GET "https://api.jobvite.com/" \
  -H "Authorization: Bearer $JOBVITE_API_KEY" \
  -H "Content-Type: application/json"
```

### E Signatures

Implement e signatures workflows optimized for Jobvite (Employ). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Jobvite (Employ) e-signatures integration
curl -X GET "https://api.jobvite.com/" \
  -H "Authorization: Bearer $JOBVITE_API_KEY" \
  -H "Content-Type: application/json"
```

### Equipment Provisioning

Implement equipment provisioning workflows optimized for Jobvite (Employ). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Jobvite (Employ) equipment-provisioning integration
curl -X GET "https://api.jobvite.com/" \
  -H "Authorization: Bearer $JOBVITE_API_KEY" \
  -H "Content-Type: application/json"
```

### Buddy Assignment

Implement buddy assignment workflows optimized for Jobvite (Employ). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Jobvite (Employ) buddy-assignment integration
curl -X GET "https://api.jobvite.com/" \
  -H "Authorization: Bearer $JOBVITE_API_KEY" \
  -H "Content-Type: application/json"
```

### Orientation Scheduling

Implement orientation scheduling workflows optimized for Jobvite (Employ). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Jobvite (Employ) orientation-scheduling integration
curl -X GET "https://api.jobvite.com/" \
  -H "Authorization: Bearer $JOBVITE_API_KEY" \
  -H "Content-Type: application/json"
```

### New Hire Surveys

Implement new hire surveys workflows optimized for Jobvite (Employ). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Jobvite (Employ) new-hire-surveys integration
curl -X GET "https://api.jobvite.com/" \
  -H "Authorization: Bearer $JOBVITE_API_KEY" \
  -H "Content-Type: application/json"
```

### 90 Day Check Ins

Implement 90 day check ins workflows optimized for Jobvite (Employ). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Jobvite (Employ) 90-day-check-ins integration
curl -X GET "https://api.jobvite.com/" \
  -H "Authorization: Bearer $JOBVITE_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Jobvite (Employ) API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Jobvite (Employ) API credentials
- Rate limits apply per platform tier
- Some features require enterprise-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
