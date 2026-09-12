---
name: ats-executive-search
description: >-
  C-suite recruiting, board searches, retained search, and leadership assessment. Cross-platform skill covering Greenhouse, Lever, Ashby,
  Workday, iCIMS, SmartRecruiters, and 10+ additional ATS platforms.
domain: automation
license: MIT
tier: expert
tags:
  - ats
  - executive-search
  - cross-platform
  - recruiting
  - talent-acquisition
  - fortune-500
---

# ATS Executive Search & Leadership Hiring — Cross-Platform Expert Skill

> C-suite recruiting, board searches, retained search, and leadership assessment

## Overview

This is a **cross-platform, expert-tier** skill for executive search & leadership hiring that works across all major ATS platforms. Designed for Fortune 500 recruiters, talent acquisition leaders, and HR technology teams.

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

- Implementing executive search & leadership hiring across multiple ATS platforms
- Standardizing recruiting workflows for enterprise organizations
- Building unified analytics across heterogeneous ATS environments
- Creating cross-platform automation rules and triggers

## When NOT to Use

- Single-platform implementations (use platform-specific skills)
- Tasks outside the executive search & leadership hiring domain
- Non-recruiting HR operations (payroll, benefits, leave management)

## Implementation Guide

### C Suite Sourcing

Implement c suite sourcing as a platform-agnostic workflow. This covers:
- Configuration templates for all supported ATS platforms
- Unified data models for cross-platform compatibility
- Best practices from Fortune 500 recruiting teams
- Automation rules and trigger conditions

```typescript
// Cross-platform c-suite-sourcing implementation
interface CSuiteSourcingConfig {
  platform: "greenhouse" | "lever" | "ashby" | "workday" | "icims" | "smartrecruiters";
  enabled: boolean;
  automationRules: AutomationRule[];
  complianceChecks: ComplianceCheck[];
}
```

### Board Member Search

Implement board member search as a platform-agnostic workflow. This covers:
- Configuration templates for all supported ATS platforms
- Unified data models for cross-platform compatibility
- Best practices from Fortune 500 recruiting teams
- Automation rules and trigger conditions

```typescript
// Cross-platform board-member-search implementation
interface BoardMemberSearchConfig {
  platform: "greenhouse" | "lever" | "ashby" | "workday" | "icims" | "smartrecruiters";
  enabled: boolean;
  automationRules: AutomationRule[];
  complianceChecks: ComplianceCheck[];
}
```

### Retained Search Methodology

Implement retained search methodology as a platform-agnostic workflow. This covers:
- Configuration templates for all supported ATS platforms
- Unified data models for cross-platform compatibility
- Best practices from Fortune 500 recruiting teams
- Automation rules and trigger conditions

```typescript
// Cross-platform retained-search-methodology implementation
interface RetainedSearchMethodologyConfig {
  platform: "greenhouse" | "lever" | "ashby" | "workday" | "icims" | "smartrecruiters";
  enabled: boolean;
  automationRules: AutomationRule[];
  complianceChecks: ComplianceCheck[];
}
```

### Leadership Assessment

Implement leadership assessment as a platform-agnostic workflow. This covers:
- Configuration templates for all supported ATS platforms
- Unified data models for cross-platform compatibility
- Best practices from Fortune 500 recruiting teams
- Automation rules and trigger conditions

```typescript
// Cross-platform leadership-assessment implementation
interface LeadershipAssessmentConfig {
  platform: "greenhouse" | "lever" | "ashby" | "workday" | "icims" | "smartrecruiters";
  enabled: boolean;
  automationRules: AutomationRule[];
  complianceChecks: ComplianceCheck[];
}
```

### Executive Compensation

Implement executive compensation as a platform-agnostic workflow. This covers:
- Configuration templates for all supported ATS platforms
- Unified data models for cross-platform compatibility
- Best practices from Fortune 500 recruiting teams
- Automation rules and trigger conditions

```typescript
// Cross-platform executive-compensation implementation
interface ExecutiveCompensationConfig {
  platform: "greenhouse" | "lever" | "ashby" | "workday" | "icims" | "smartrecruiters";
  enabled: boolean;
  automationRules: AutomationRule[];
  complianceChecks: ComplianceCheck[];
}
```

### Succession Planning

Implement succession planning as a platform-agnostic workflow. This covers:
- Configuration templates for all supported ATS platforms
- Unified data models for cross-platform compatibility
- Best practices from Fortune 500 recruiting teams
- Automation rules and trigger conditions

```typescript
// Cross-platform succession-planning implementation
interface SuccessionPlanningConfig {
  platform: "greenhouse" | "lever" | "ashby" | "workday" | "icims" | "smartrecruiters";
  enabled: boolean;
  automationRules: AutomationRule[];
  complianceChecks: ComplianceCheck[];
}
```

### Cultural Fit Evaluation

Implement cultural fit evaluation as a platform-agnostic workflow. This covers:
- Configuration templates for all supported ATS platforms
- Unified data models for cross-platform compatibility
- Best practices from Fortune 500 recruiting teams
- Automation rules and trigger conditions

```typescript
// Cross-platform cultural-fit-evaluation implementation
interface CulturalFitEvaluationConfig {
  platform: "greenhouse" | "lever" | "ashby" | "workday" | "icims" | "smartrecruiters";
  enabled: boolean;
  automationRules: AutomationRule[];
  complianceChecks: ComplianceCheck[];
}
```

### Stakeholder Management

Implement stakeholder management as a platform-agnostic workflow. This covers:
- Configuration templates for all supported ATS platforms
- Unified data models for cross-platform compatibility
- Best practices from Fortune 500 recruiting teams
- Automation rules and trigger conditions

```typescript
// Cross-platform stakeholder-management implementation
interface StakeholderManagementConfig {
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
