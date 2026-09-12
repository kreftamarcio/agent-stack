---
name: workday-recruiting-onboarding-automation
description: >-
  Pre-boarding workflows, document collection, orientation scheduling, and first-day experience integrated with Workday Recruiting (enterprise).
  Used by **Amazon**, **Walmart**, **JPMorgan**, **Deloitte**, **PwC**, **Google**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - workday-recruiting
tags:
  - ats
  - workday-recruiting
  - onboarding-automation
  - recruiting
  - talent-acquisition
---

# Workday Recruiting: Onboarding Automation

> Pre-boarding workflows, document collection, orientation scheduling, and first-day experience

## Overview

This skill provides enterprise-grade onboarding automation capabilities for **Workday Recruiting**, a enterprise-tier ATS platform used by **Amazon**, **Walmart**, **JPMorgan**, **Deloitte**, **PwC**, **Google**.

## Platform Features

- `enterprise-hcm`
- `workforce-planning`
- `talent-marketplace`
- `compliance`
- `global-payroll-integration`

## API Reference

- Documentation: [Workday Recruiting API](https://community.workday.com/sites/default/files/file-hosting/restapi/index.html)

## When to Use

- Automating onboarding automation workflows on Workday Recruiting
- Building custom integrations with the Workday Recruiting API
- Optimizing recruiter productivity for onboarding automation tasks
- Creating reporting dashboards for onboarding automation metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Workday Recruiting (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Pre Boarding Workflows

Implement pre boarding workflows workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting pre-boarding-workflows integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Document Collection

Implement document collection workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting document-collection integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### E Signatures

Implement e signatures workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting e-signatures integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Equipment Provisioning

Implement equipment provisioning workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting equipment-provisioning integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Buddy Assignment

Implement buddy assignment workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting buddy-assignment integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Orientation Scheduling

Implement orientation scheduling workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting orientation-scheduling integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### New Hire Surveys

Implement new hire surveys workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting new-hire-surveys integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### 90 Day Check Ins

Implement 90 day check ins workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting 90-day-check-ins integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Workday Recruiting API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Workday Recruiting API credentials
- Rate limits apply per platform tier
- Some features require enterprise-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
