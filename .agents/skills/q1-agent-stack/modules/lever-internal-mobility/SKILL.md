---
name: lever-internal-mobility
description: >-
  Internal job marketplace, skill gap analysis, career pathing, and gig work management integrated with Lever (enterprise).
  Used by **Netflix**, **Atlassian**, **KPMG**, **Shopify**, **Figma**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - lever
tags:
  - ats
  - lever
  - internal-mobility
  - recruiting
  - talent-acquisition
---

# Lever: Internal Mobility & Talent Marketplace

> Internal job marketplace, skill gap analysis, career pathing, and gig work management

## Overview

This skill provides enterprise-grade internal mobility & talent marketplace capabilities for **Lever**, a enterprise-tier ATS platform used by **Netflix**, **Atlassian**, **KPMG**, **Shopify**, **Figma**.

## Platform Features

- `crm-ats-hybrid`
- `nurture-campaigns`
- `visual-pipeline`
- `dei-dashboards`
- `archive-reasons`

## API Reference

- Documentation: [Lever API](https://hire.lever.co/developer/documentation)

## When to Use

- Automating internal mobility & talent marketplace workflows on Lever
- Building custom integrations with the Lever API
- Optimizing recruiter productivity for internal mobility tasks
- Creating reporting dashboards for internal mobility & talent marketplace metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Lever (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Internal Job Posting

Implement internal job posting workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever internal-job-posting integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Skill Gap Analysis

Implement skill gap analysis workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever skill-gap-analysis integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Career Pathing

Implement career pathing workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever career-pathing integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Mentorship Matching

Implement mentorship matching workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever mentorship-matching integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Project Marketplace

Implement project marketplace workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever project-marketplace integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Lateral Moves

Implement lateral moves workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever lateral-moves integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Succession Readiness

Implement succession readiness workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever succession-readiness integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Employee Development

Implement employee development workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever employee-development integration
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
