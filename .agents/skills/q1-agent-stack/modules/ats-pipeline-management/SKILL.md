---
name: ats-pipeline-management
description: >-
  Candidate pipeline optimization, stage automation, workflow rules, and hiring velocity tracking. Cross-platform skill covering Greenhouse, Lever, Ashby,
  Workday, iCIMS, SmartRecruiters, and 10+ additional ATS platforms.
domain: automation
license: MIT
tier: expert
tags:
  - ats
  - pipeline-management
  - cross-platform
  - recruiting
  - talent-acquisition
  - fortune-500
---

# ATS Pipeline Management & Workflow Automation — Cross-Platform Expert Skill

> Candidate pipeline optimization, stage automation, workflow rules, and hiring velocity tracking

## Overview

This is a **cross-platform, expert-tier** skill for pipeline management & workflow automation that works across all major ATS platforms. Designed for Fortune 500 recruiters, talent acquisition leaders, and HR technology teams.

## Supported Platforms

| Platform | Tier | Used By | API |
|----------|------|---------|-----|
| Greenhouse | enterprise | Airbnb, Cisco, HubSpot | [API](https://developers.greenhouse.io/harvest.html) |
| Lever | enterprise | Netflix, Atlassian, KPMG | [API](https://hire.lever.co/developer/documentation) |
| Ashby | enterprise | Notion, Ramp, Deel | [API](https://developers.ashbyhq.com/) |
| Workday Recruiting | enterprise | Amazon, Walmart, JPMorgan | [API](https://community.workday.com/sites/default/files/file-hosting/restapi/index.html) |
| iCIMS Talent Cloud | enterprise | Microsoft, UnitedHealth, Target | [API](https://developer.icims.com/) |
| SmartRecruiters | enterprise | Visa, Bosch, LinkedIn | [API](https://developers.smartrecruiters.com/) |
| BambooHR | mid-market | Grammarly, Change.org, Postmates | [API](https://documentation.bamboohr.com/reference) |
| Workable | mid-market | Ryanair, Bose, Sephora | [API](https://workable.readme.io/reference) |
| Recruitee (Tellent) | mid-market | Hotjar, Vice, Toyota | [API](https://docs.recruitee.com/reference) |
| Personio | mid-market | N26, Pleo, Sennheiser | [API](https://developer.personio.de/reference) |
| Teamtailor | mid-market | Spotify, H&M, Volvo | [API](https://docs.teamtailor.com/) |
| Bullhorn | enterprise | Randstad, Adecco, ManpowerGroup | [API](https://bullhorn.github.io/rest-api-docs/) |
| Jobvite (Employ) | enterprise | Logitech, Premise Health, Shutterfly | [API](https://api.jobvite.com/) |
| Oracle Taleo | enterprise | Coca-Cola, FedEx, Procter & Gamble | [API](https://docs.oracle.com/en/cloud/saas/talent-management/otaaw/) |
| SAP SuccessFactors Recruiting | enterprise | Siemens, BMW, Nestlé | [API](https://api.sap.com/package/SuccessFactorsRecruiting/) |
| Breezy HR | smb | Small-mid enterprises worldwide | [API](https://developer.breezy.hr/) |

## When to Use

- Implementing pipeline management & workflow automation across multiple ATS platforms
- Standardizing recruiting workflows for enterprise organizations
- Building unified analytics across heterogeneous ATS environments
- Creating cross-platform automation rules and triggers

## When NOT to Use

- Single-platform implementations (use platform-specific skills)
- Tasks outside the pipeline management & workflow automation domain
- Non-recruiting HR operations (payroll, benefits, leave management)

## Implementation Guide

### Pipeline Stages

Implement pipeline stages as a platform-agnostic workflow. This covers:
- Configuration templates for all supported ATS platforms
- Unified data models for cross-platform compatibility
- Best practices from Fortune 500 recruiting teams
- Automation rules and trigger conditions

```typescript
// Cross-platform pipeline-stages implementation
interface PipelineStagesConfig {
  platform: "greenhouse" | "lever" | "ashby" | "workday" | "icims" | "smartrecruiters";
  enabled: boolean;
  automationRules: AutomationRule[];
  complianceChecks: ComplianceCheck[];
}
```

### Automated Stage Progression

Implement automated stage progression as a platform-agnostic workflow. This covers:
- Configuration templates for all supported ATS platforms
- Unified data models for cross-platform compatibility
- Best practices from Fortune 500 recruiting teams
- Automation rules and trigger conditions

```typescript
// Cross-platform automated-stage-progression implementation
interface AutomatedStageProgressionConfig {
  platform: "greenhouse" | "lever" | "ashby" | "workday" | "icims" | "smartrecruiters";
  enabled: boolean;
  automationRules: AutomationRule[];
  complianceChecks: ComplianceCheck[];
}
```

### Rejection Automation

Implement rejection automation as a platform-agnostic workflow. This covers:
- Configuration templates for all supported ATS platforms
- Unified data models for cross-platform compatibility
- Best practices from Fortune 500 recruiting teams
- Automation rules and trigger conditions

```typescript
// Cross-platform rejection-automation implementation
interface RejectionAutomationConfig {
  platform: "greenhouse" | "lever" | "ashby" | "workday" | "icims" | "smartrecruiters";
  enabled: boolean;
  automationRules: AutomationRule[];
  complianceChecks: ComplianceCheck[];
}
```

### Notification Workflows

Implement notification workflows as a platform-agnostic workflow. This covers:
- Configuration templates for all supported ATS platforms
- Unified data models for cross-platform compatibility
- Best practices from Fortune 500 recruiting teams
- Automation rules and trigger conditions

```typescript
// Cross-platform notification-workflows implementation
interface NotificationWorkflowsConfig {
  platform: "greenhouse" | "lever" | "ashby" | "workday" | "icims" | "smartrecruiters";
  enabled: boolean;
  automationRules: AutomationRule[];
  complianceChecks: ComplianceCheck[];
}
```

### Approval Chains

Implement approval chains as a platform-agnostic workflow. This covers:
- Configuration templates for all supported ATS platforms
- Unified data models for cross-platform compatibility
- Best practices from Fortune 500 recruiting teams
- Automation rules and trigger conditions

```typescript
// Cross-platform approval-chains implementation
interface ApprovalChainsConfig {
  platform: "greenhouse" | "lever" | "ashby" | "workday" | "icims" | "smartrecruiters";
  enabled: boolean;
  automationRules: AutomationRule[];
  complianceChecks: ComplianceCheck[];
}
```

### Sla Tracking

Implement sla tracking as a platform-agnostic workflow. This covers:
- Configuration templates for all supported ATS platforms
- Unified data models for cross-platform compatibility
- Best practices from Fortune 500 recruiting teams
- Automation rules and trigger conditions

```typescript
// Cross-platform sla-tracking implementation
interface SlaTrackingConfig {
  platform: "greenhouse" | "lever" | "ashby" | "workday" | "icims" | "smartrecruiters";
  enabled: boolean;
  automationRules: AutomationRule[];
  complianceChecks: ComplianceCheck[];
}
```

### Bottleneck Detection

Implement bottleneck detection as a platform-agnostic workflow. This covers:
- Configuration templates for all supported ATS platforms
- Unified data models for cross-platform compatibility
- Best practices from Fortune 500 recruiting teams
- Automation rules and trigger conditions

```typescript
// Cross-platform bottleneck-detection implementation
interface BottleneckDetectionConfig {
  platform: "greenhouse" | "lever" | "ashby" | "workday" | "icims" | "smartrecruiters";
  enabled: boolean;
  automationRules: AutomationRule[];
  complianceChecks: ComplianceCheck[];
}
```

### Velocity Metrics

Implement velocity metrics as a platform-agnostic workflow. This covers:
- Configuration templates for all supported ATS platforms
- Unified data models for cross-platform compatibility
- Best practices from Fortune 500 recruiting teams
- Automation rules and trigger conditions

```typescript
// Cross-platform velocity-metrics implementation
interface VelocityMetricsConfig {
  platform: "greenhouse" | "lever" | "ashby" | "workday" | "icims" | "smartrecruiters";
  enabled: boolean;
  automationRules: AutomationRule[];
  complianceChecks: ComplianceCheck[];
}
```

## Best Practices (Fortune 500)

1. **Standardize Data Models**: Use unified schemas across platforms
2. **Automate Compliance**: Build compliance checks into every workflow
3. **Measure Everything**: Track KPIs at each pipeline stage
4. **Candidate Experience First**: Never sacrifice UX for efficiency
5. **Audit Regularly**: Review automation rules quarterly

## Compliance Matrix

| Regulation | Requirement | Implementation |
|------------|-------------|----------------|
| EEOC | Equal opportunity tracking | Automated demographic collection |
| GDPR | Right to be forgotten | Data deletion workflows |
| LGPD | Candidate consent | Consent management system |
| OFCCP | Federal contractor reporting | Automated OFCCP reports |
| CCPA | California privacy rights | Privacy preference center |

## Limitations

- Cross-platform features limited by individual platform API capabilities
- Real-time sync requires webhook support on all platforms
- Some advanced analytics require data warehouse integration
- Platform-specific UI customizations not covered
