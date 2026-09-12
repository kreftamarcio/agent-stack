---
name: ats-offer-management
description: >-
  Offer letter generation, comp analysis, approval workflows, and candidate negotiation. Cross-platform skill covering Greenhouse, Lever, Ashby,
  Workday, iCIMS, SmartRecruiters, and 10+ additional ATS platforms.
domain: automation
license: MIT
tier: expert
tags:
  - ats
  - offer-management
  - cross-platform
  - recruiting
  - talent-acquisition
  - fortune-500
---

# ATS Offer Management & Negotiation — Cross-Platform Expert Skill

> Offer letter generation, comp analysis, approval workflows, and candidate negotiation

## Overview

This is a **cross-platform, expert-tier** skill for offer management & negotiation that works across all major ATS platforms. Designed for Fortune 500 recruiters, talent acquisition leaders, and HR technology teams.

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

- Implementing offer management & negotiation across multiple ATS platforms
- Standardizing recruiting workflows for enterprise organizations
- Building unified analytics across heterogeneous ATS environments
- Creating cross-platform automation rules and triggers

## When NOT to Use

- Single-platform implementations (use platform-specific skills)
- Tasks outside the offer management & negotiation domain
- Non-recruiting HR operations (payroll, benefits, leave management)

## Implementation Guide

### Offer Letter Generation

Implement offer letter generation as a platform-agnostic workflow. This covers:
- Configuration templates for all supported ATS platforms
- Unified data models for cross-platform compatibility
- Best practices from Fortune 500 recruiting teams
- Automation rules and trigger conditions

```typescript
// Cross-platform offer-letter-generation implementation
interface OfferLetterGenerationConfig {
  platform: "greenhouse" | "lever" | "ashby" | "workday" | "icims" | "smartrecruiters";
  enabled: boolean;
  automationRules: AutomationRule[];
  complianceChecks: ComplianceCheck[];
}
```

### Compensation Benchmarking

Implement compensation benchmarking as a platform-agnostic workflow. This covers:
- Configuration templates for all supported ATS platforms
- Unified data models for cross-platform compatibility
- Best practices from Fortune 500 recruiting teams
- Automation rules and trigger conditions

```typescript
// Cross-platform compensation-benchmarking implementation
interface CompensationBenchmarkingConfig {
  platform: "greenhouse" | "lever" | "ashby" | "workday" | "icims" | "smartrecruiters";
  enabled: boolean;
  automationRules: AutomationRule[];
  complianceChecks: ComplianceCheck[];
}
```

### Approval Workflows

Implement approval workflows as a platform-agnostic workflow. This covers:
- Configuration templates for all supported ATS platforms
- Unified data models for cross-platform compatibility
- Best practices from Fortune 500 recruiting teams
- Automation rules and trigger conditions

```typescript
// Cross-platform approval-workflows implementation
interface ApprovalWorkflowsConfig {
  platform: "greenhouse" | "lever" | "ashby" | "workday" | "icims" | "smartrecruiters";
  enabled: boolean;
  automationRules: AutomationRule[];
  complianceChecks: ComplianceCheck[];
}
```

### Counter Offer Handling

Implement counter offer handling as a platform-agnostic workflow. This covers:
- Configuration templates for all supported ATS platforms
- Unified data models for cross-platform compatibility
- Best practices from Fortune 500 recruiting teams
- Automation rules and trigger conditions

```typescript
// Cross-platform counter-offer-handling implementation
interface CounterOfferHandlingConfig {
  platform: "greenhouse" | "lever" | "ashby" | "workday" | "icims" | "smartrecruiters";
  enabled: boolean;
  automationRules: AutomationRule[];
  complianceChecks: ComplianceCheck[];
}
```

### Signing Bonus Calculation

Implement signing bonus calculation as a platform-agnostic workflow. This covers:
- Configuration templates for all supported ATS platforms
- Unified data models for cross-platform compatibility
- Best practices from Fortune 500 recruiting teams
- Automation rules and trigger conditions

```typescript
// Cross-platform signing-bonus-calculation implementation
interface SigningBonusCalculationConfig {
  platform: "greenhouse" | "lever" | "ashby" | "workday" | "icims" | "smartrecruiters";
  enabled: boolean;
  automationRules: AutomationRule[];
  complianceChecks: ComplianceCheck[];
}
```

### Equity Package Modeling

Implement equity package modeling as a platform-agnostic workflow. This covers:
- Configuration templates for all supported ATS platforms
- Unified data models for cross-platform compatibility
- Best practices from Fortune 500 recruiting teams
- Automation rules and trigger conditions

```typescript
// Cross-platform equity-package-modeling implementation
interface EquityPackageModelingConfig {
  platform: "greenhouse" | "lever" | "ashby" | "workday" | "icims" | "smartrecruiters";
  enabled: boolean;
  automationRules: AutomationRule[];
  complianceChecks: ComplianceCheck[];
}
```

### Offer Acceptance Tracking

Implement offer acceptance tracking as a platform-agnostic workflow. This covers:
- Configuration templates for all supported ATS platforms
- Unified data models for cross-platform compatibility
- Best practices from Fortune 500 recruiting teams
- Automation rules and trigger conditions

```typescript
// Cross-platform offer-acceptance-tracking implementation
interface OfferAcceptanceTrackingConfig {
  platform: "greenhouse" | "lever" | "ashby" | "workday" | "icims" | "smartrecruiters";
  enabled: boolean;
  automationRules: AutomationRule[];
  complianceChecks: ComplianceCheck[];
}
```

### Competitive Analysis

Implement competitive analysis as a platform-agnostic workflow. This covers:
- Configuration templates for all supported ATS platforms
- Unified data models for cross-platform compatibility
- Best practices from Fortune 500 recruiting teams
- Automation rules and trigger conditions

```typescript
// Cross-platform competitive-analysis implementation
interface CompetitiveAnalysisConfig {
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
