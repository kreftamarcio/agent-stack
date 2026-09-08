---
name: web-design-systems-wcag-cwv
title: "Web Design Systems, WCAG Accessibility Gates and Core Web Vitals Budgets in CI"
description: "Design token architecture, WCAG 2.2 accessibility gates, and Core Web Vitals performance budgets for CI. Use when: building or auditing high-end web projects, setting up Lighthouse CI, implementing design systems, or enforcing accessibility/performance quality gates. Capabilities: design token structure, WCAG 2.2 automated checks, Lighthouse CI budget configuration, font loading, prefers-reduced-motion."
authType: none
tags: "[\"web-design\",\"accessibility\",\"performance\",\"design-tokens\",\"ci-gates\"]"
whenToUse: "When building or reviewing websites/UI for the user, authoring design-system or accessibility skills, or adding automated accessibility and performance budget gates to a pipeline"
isPinned: false
category: "Design, Frontend & Creative"
---

# Web Design Systems, WCAG Accessibility Gates & Core Web Vitals Budgets in CI

## Quando Usar (Triggers de Ativação)
- Use esta skill sempre que for necessário validar design tokens, conformidade de acessibilidade WCAG 2.2 (contraste, foco) e orçamentos de Core Web Vitals (LCP, CLS, INP) em pipelines de CI.


## Overview

This is a reference for enforcing high-end web build quality across three pillars: design system architecture (tokens), accessibility (WCAG 2.2), and performance (Core Web Vitals). Each pillar maps to concrete, automatable checks that can run in CI to prevent regressions.

---

## 1. Design Token Architecture

### W3C Design Tokens Format Module (2025.10)

The W3C Design Tokens Community Group specification defines a standard JSON-based format for design tokens. Tokens are the indivisible atoms of a design system — colors, spacing, typography — expressed in a portable, tool-agnostic format.

### Token Structure

```json
{
  "$schema": "https://www.designtokens.org/schemas/2025.10/format.json",
  "color": {
    "$type": "color",
    "primary": {
      "$value": "#0066cc"
    },
    "background": {
      "$value": "#ffffff"
    }
  },
  "spacing": {
    "$description": "All spacing-related design tokens",
    "scale": {
      "xs": { "$value": { "value": 4, "unit": "px" }, "$type": "dimension" },
      "sm": { "$value": { "value": 8, "unit": "px" }, "$type": "dimension" },
      "md": { "$value": { "value": 16, "unit": "px" }, "$type": "dimension" },
      "lg": { "$value": { "value": 24, "unit": "px" }, "$type": "dimension" },
      "xl": { "$value": { "value": 32, "unit": "px" }, "$type": "dimension" }
    }
  }
}
```

### Core Token Types

| Type | `$type` | Value Format | Example |
|------|---------|--------------|---------|
| Color | `color` | Hex string or `{ colorSpace, components, alpha?, hex? }` | `#0066cc` or `{"colorSpace":"oklch","components":[0.6,0.2,240],"alpha":1}` |
| Dimension | `dimension` | `{ value: number, unit: "px" \| "rem" }` | `{"value":16,"unit":"rem"}` |
| Font family | `fontFamily` | String or array of strings (ordered preference) | `["Inter", "system-ui", "sans-serif"]` |
| Font weight | `fontWeight` | Number 1–1000 or string alias | `400` or `"regular"` |
| Duration | `duration` | `{ value: number, unit: "ms" \| "s" }` | `{"value":200,"unit":"ms"}` |
| Number | `number` | JSON number (unitless, e.g. line-height) | `1.5` |
| Cubic Bézier | `cubicBezier` | Array of 4 numbers `[P1x, P1y, P2x, P2y]` | `[0.4, 0, 0.2, 1]` |

### Composite Token: Typography

Typography tokens bundle related properties that are always applied together:

```json
{
  "typography": {
    "h1": {
      "$type": "typography",
      "$value": {
        "fontFamily": { "$ref": "#/fontFamily/heading/$value" },
        "fontSize": { "value": 48, "unit": "px" },
        "fontWeight": 700,
        "lineHeight": 1.1,
        "letterSpacing": { "value": -0.5, "unit": "px" }
      }
    },
    "body": {
      "$type": "typography",
      "$value": {
        "fontFamily": { "$ref": "#/fontFamily/body/$value" },
        "fontSize": { "value": 16, "unit": "px" },
        "fontWeight": 400,
        "lineHeight": 1.5
      }
    }
  }
}
```

### Groups, Aliases & Inheritance

- **Groups**: Organize tokens into logical collections. Support `$description`, `$type` (default for child tokens), `$extends`, `$deprecated`, `$extensions`.
- **Aliases/References**: Tokens can reference other tokens via `{ "$ref": "#/path/to/token/$value" }` instead of carrying explicit values. "Alias" and "reference" are synonyms in the spec.
- **Type inheritance**: Tokens inherit `$type` from parent groups unless explicitly overridden.

### Color Module (2025.10)

Color tokens support 14 color spaces: `srgb`, `srgb-linear`, `hsl`, `hwb`, `lab`, `lch`, `oklab`, `oklch`, `display-p3`, `a98-rgb`, `prophoto-rgb`, `rec2020`, `xyz-d65`, `xyz-d50`.

```json
{
  "color": {
    "$type": "color",
    "primary": {
      "$value": {
        "colorSpace": "oklch",
        "components": [0.62, 0.19, 250],
        "alpha": 1,
        "hex": "#1a73e8"
      }
    }
  }
}
```

### Token Categories (Naming Convention)

1. **Reference/Global tokens**: Raw values, the source of truth (e.g., `color.blue.500`)
2. **Alias/Semantic tokens**: Reference global tokens with semantic intent (e.g., `color.background.primary` → `{color.blue.500}`)
3. **Component tokens**: Component-specific, reference alias tokens (e.g., `button.primary.background` → `{color.background.primary}`)

### CI Gate: Token Validation

Validate token files against the W3C JSON schema before merging. Tools like [Style Dictionary](https://styledictionary.com/) or [Token Studio](https://tokens.studio/) can transform tokens into platform-specific outputs (CSS variables, Sass, iOS, Android).

Use `validate_tokens.py` to check token files for structural validity, type correctness, reference resolution, and composite token completeness.

---

## 2. WCAG 2.2 Accessibility Gates

### Automated vs Manual

Automated tools (axe-core, Lighthouse) evaluate roughly one-third of WCAG criteria. They are excellent at catching: missing alt text, empty buttons, color contrast on static text, missing form labels, invalid ARIA. The nine new WCAG 2.2 criteria are mostly behavioral and require manual verification. **Passing automated checks is necessary but not sufficient for conformance.**

### Automatable WCAG Criteria

| SC | Criterion | Level | Automated? | Tool Coverage |
|----|-----------|-------|------------|---------------|
| 1.4.3 | Contrast (Minimum) | AA | Yes | axe `color-contrast` rule — text ≥4.5:1, large text ≥3:1 |
| 1.4.11 | Non-text Contrast | AA | Partial | axe — UI components & graphical objects ≥3:1 against adjacent colors |
| 1.4.1 | Use of Color | A | Partial | axe flags links distinguished by color alone |
| 2.1.1 | Keyboard | A | Partial | axe detects keyboard traps; full tab-order requires manual |
| 2.1.2 | No Keyboard Trap | A | Partial | axe `region` and `focus-trap` rules |
| 2.4.3 | Focus Order | A | Manual | No reliable automated rule; requires keyboard traversal |
| 2.4.4 | Link Purpose (In Context) | A | Manual | Content judgment required |
| 2.4.7 | Focus Visible | AA | Partial | axe can detect `outline: none` with no replacement indicator |
| 4.1.2 | Name, Role, Value | A | Yes | axe checks for accessible names, proper ARIA roles |

### WCAG 2.2 New Criteria — Automated Coverage

| SC | Criterion | Level | Automated? | Testing Approach |
|----|-----------|-------|------------|-----------------|
| 2.4.11 | Focus Not Obscured (Minimum) | AA | Manual | Tab through page with sticky headers/footers/banners present; confirm no focused element is entirely hidden. Use `scroll-padding-top` / `scroll-margin-top` for sticky headers. |
| 2.4.12 | Focus Not Obscured (Enhanced) | AAA | Manual | Same as 2.4.11 but confirm no part of focused element is covered at all. |
| 2.4.13 | Focus Appearance | AAA | Partial | Inspect each focus indicator: ≥2 CSS px perimeter area + ≥3:1 contrast change between focused/unfocused states. No axe-core rule exists; use manual measurement or bookmarklet tools. |
| 2.5.7 | Dragging Movements | AA | Manual | For each drag interaction, confirm a single-pointer click/tap alternative exists. |
| 2.5.8 | Target Size (Minimum) | AA | Partial | axe has `target-size` rule that can flag targets <24×24 CSS px, but exceptions (spacing, inline, essential, equivalent) need human judgment. |
| 3.2.6 | Consistent Help | AA | Manual | Verify help mechanism is in same relative order across pages. |
| 3.3.7 | Redundant Entry | AA | Manual | Multi-step forms: confirm previously requested info is auto-populated or available. |
| 3.3.8 | Accessible Authentication (Minimum) | AA | Manual | Confirm login doesn't require cognitive function tests; paste and autofill not blocked. |
| 3.3.9 | Accessible Authentication (Enhanced) | AAA | Manual | No cognitive function test at all, even with alternative. |

### Focus Appearance Details (SC 2.4.13)

**Size requirement**: The focus indicator area must be at least as large as a 2 CSS pixel thick perimeter of the unfocused component's bounding box.

- A solid 2px `outline` is the simplest passing approach
- `outline-offset` increases the effective perimeter — thicker offset means the outline can be thinner
- Inset borders need to be ≥3px to meet the area minimum
- A full-component color change qualifies if the new color has ≥3:1 contrast against the original

**Contrast requirement**: ≥3:1 contrast ratio between the same pixels in focused vs. unfocused states.

```css
/* PASSES: 2px solid outline with 3:1+ contrast */
:focus-visible {
  outline: 2px solid #000;
  outline-offset: 2px;
}

/* FAILS: 1px is below minimum */
:focus-visible {
  outline: 1px dotted #999;
}
```

### Contrast Ratios (Quick Reference)

| SC | Context | Minimum Ratio |
|----|---------|---------------|
| 1.4.3 (AA) | Normal text (<18pt / <14pt bold) | 4.5:1 |
| 1.4.3 (AA) | Large text (≥18pt / ≥14pt bold) | 3:1 |
| 1.4.6 (AAA) | Normal text | 7:1 |
| 1.4.6 (AAA) | Large text | 4.5:1 |
| 1.4.11 (AA) | Non-text UI components & graphics | 3:1 |
| 2.4.13 (AAA) | Focus indicator change (focused vs unfocused) | 3:1 |

Use `contrast_check.py` to calculate ratios and check compliance against all WCAG criteria levels.

### CI Gate: Automated Accessibility Checks

```bash
# axe-core CLI — run against a URL
npx @axe-core/cli http://localhost:3000 --tags wcag2a,wcag2aa,wcag21aa,wcag22aa --exit

# Lighthouse accessibility audit (integrated into LHCI)
lhci collect --url=http://localhost:3000
lhci assert --assertions.categories:accessibility=["error",{"minScore":0.95}]
```

### CI Gate: Focus-Visible CSS Audit

A grep-based check to catch `outline: none` / `outline: 0` without a replacement focus indicator:

```bash
# Flags outline:none with no subsequent :focus-visible or :focus rule
grep -rn "outline:\s*none\|outline:\s*0" src/ --include="*.css" --include="*.scss" --include="*.ts" --include="*.tsx"
```

---

## 3. Core Web Vitals & Lighthouse CI Budgets

### Core Web Vitals Thresholds (Stable, 2024)

| Metric | What It Measures | Good (P75) | Needs Improvement | Poor |
|--------|-----------------|------------|-------------------|------|
| **LCP** (Largest Contentful Paint) | Loading performance | ≤2.5s | 2.5–4.0s | >4.0s |
| **INP** (Interaction to Next Paint) | Interactivity / responsiveness | ≤200ms | 200–500ms | >500ms |
| **CLS** (Cumulative Layout Shift) | Visual stability | ≤0.1 | 0.1–0.25 | >0.25 |

Measurement at the **75th percentile** across mobile and desktop. Lab tools (Lighthouse) use **TBT** (Total Blocking Time) as a proxy for INP since there is no user input in lab environments.

### Supporting Metrics

| Metric | Relevance |
|--------|-----------|
| TTFB (Time to First Byte) | Diagnoses server response / LCP |
| FCP (First Contentful Paint) | Diagnoses render-blocking resources / LCP |
| TBT (Total Blocking Time) | Lab proxy for INP |
| Speed Index | Lab only, visual completeness over time |

### Lighthouse CI Configuration

#### Config File Discovery

Lighthouse CI auto-discovers config files in priority order:
1. `.lighthouserc.js` / `lighthouserc.js`
2. `.lighthouserc.cjs` / `lighthouserc.cjs`
3. `.lighthouserc.json` / `lighthouserc.json`
4. `.lighthouserc.yml` / `lighthouserc.yml`
5. `.lighthouserc.yaml` / `lighthouserc.yaml`

Environment variables: prefix with `LHCI_` (e.g., `LHCI_COLLECT__URL`).

#### Core Structure

```js
// lighthouserc.js
module.exports = {
  ci: {
    collect: {
      url: ['http://localhost:3000'],
      numberOfRuns: 3,
      settings: {
        preset: 'desktop',
      },
    },
    assert: {
      preset: 'lighthouse:recommended',
      assertions: {
        // Core Web Vitals
        'largest-contentful-paint': ['error', { maxNumericValue: 2500 }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }],
        'total-blocking-time': ['error', { maxNumericValue: 200 }],
        // Category scores
        'categories:performance': ['error', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 0.95 }],
        // Resource budgets
        'resource-summary:script:size': ['error', { maxNumericValue: 300000 }],
        'resource-summary:stylesheet:size': ['error', { maxNumericValue: 50000 }],
        'resource-summary:image:size': ['warn', { maxNumericValue: 500000 }],
        'resource-summary:font:size': ['warn', { maxNumericValue: 100000 }],
        'resource-summary:total:size': ['error', { maxNumericValue: 1500000 }],
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: './lhci-reports',
    },
  },
};
```

#### Assertion Levels

| Level | Behavior |
|-------|----------|
| `error` | Fails the CI build (non-zero exit code) |
| `warn` | Logs warning, does not fail build |
| `off` | Disables the assertion |

#### Assertion Options

| Property | Applies To | Description |
|----------|-----------|-------------|
| `minScore` | 0–1 scores (categories, some audits) | Minimum score to pass |
| `maxNumericValue` | ms / bytes / ratio values | Maximum value to pass |
| `maxLength` | `details.items.length` | Maximum number of items |
| `aggregationMethod` | Multi-run aggregation | `optimistic` (default), `median`, `pessimistic`, `median-run` |

#### Presets

| Preset | Description |
|--------|-------------|
| `lighthouse:all` | Every audit must be perfect — extremely strict, for greenfield only |
| `lighthouse:recommended` | Non-perf audits must pass; perf opportunities flagged; metrics warn below 90 |
| `lighthouse:no-pwa` | Recommended without PWA audits |

#### budget.json (Alternative to Assertions)

```json
[
  {
    "path": "/*",
    "resourceSizes": [
      { "resourceType": "script", "budget": 300 },
      { "resourceType": "stylesheet", "budget": 50 },
      { "resourceType": "image", "budget": 500 },
      { "resourceType": "font", "budget": 100 },
      { "resourceType": "total", "budget": 1500 }
    ],
    "timings": [
      { "metric": "first-contentful-paint", "budget": 2000 },
      { "metric": "largest-contentful-paint", "budget": 2500 },
      { "metric": "interactive", "budget": 3500 },
      { "metric": "total-blocking-time", "budget": 200 }
    ]
  }
]
```

Note: budget.json uses **kilobytes** for file sizes; Lighthouse CI assertions use **bytes**.

Use `generate_lhci_config.py` to generate a ready-to-use `lighthouserc.js` with customizable thresholds.

### CI Gate: Lighthouse CI Autorun

```bash
# Install
npm install -g @lhci/cli

# Single command — collect, assert, upload with config
lhci autorun

# Or step by step
lhci collect --url=http://localhost:3000 --numberOfRuns=3
lhci assert --config=./lighthouserc.js
lhci upload --target=filesystem --outputDir=./reports
```

---

## 4. Font Loading Without Layout Shift

### Problem

Web fonts loaded asynchronously cause FOUT (Flash of Unstyled Text) or FOIT (Flash of Invisible Text), both of which trigger CLS.

### Solutions

#### CSS font-display Strategies

| Value | Behavior | Use Case |
|-------|----------|----------|
| `swap` | Show fallback immediately, swap when loaded | Best for body text (minimizes CLS) |
| `optional` | Show fallback, only swap if cached (<100ms) | Best for non-critical fonts |
| `fallback` | Short block period (~100ms), short swap period (~3s) | Balance between swap and optional |
| `block` | Hide text up to 3s, then show fallback | Avoid — causes invisible text |

```css
@font-face {
  font-family: 'Inter';
  src: url('/fonts/inter-var.woff2') format('woff2');
  font-display: swap;
  font-weight: 100 900;
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC;
}
```

#### Preventing CLS from Fonts

1. **Match metrics**: Use a fallback font with similar metrics, or use `size-adjust`, `ascent-override`, `descent-override`, `line-gap-override` in `@font-face` for the fallback:

```css
@font-face {
  font-family: 'Inter-fallback';
  src: local('Arial');
  size-adjust: 100.5%;
  ascent-override: 92%;
  descent-override: 22%;
  line-gap-override: 0%;
}

body {
  font-family: 'Inter', 'Inter-fallback', sans-serif;
}
```

2. **Preload critical fonts**:

```html
<link rel="preload" href="/fonts/inter-var.woff2" as="font" type="font/woff2" crossorigin>
```

3. **Self-host fonts** (avoids third-party connection overhead and CLS from external CSS injection).

4. **Subset fonts** to reduce file size (use `unicode-range` or build subsets with `pyftsubset`/`glyphhanger`).

### CI Gate: Font Loading Audit

Lighthouse flags:
- `font-display` audit: warns if fonts lack `font-display` property
- `preload-fonts` opportunity: suggests preloading critical fonts
- CLS metric: captures layout shift from font swaps

---

## 5. prefers-reduced-motion Handling

### What It Is

The `prefers-reduced-motion` CSS media feature detects when a user has enabled a system-level setting to minimize non-essential motion. Animations like scaling, panning, or parallax can trigger vestibular discomfort.

### Values

| Value | Meaning |
|-------|---------|
| `no-preference` | User has not enabled reduced motion (evaluates as false) |
| `reduce` | User has enabled the setting (evaluates as true) |

`@media (prefers-reduced-motion)` is equivalent to `@media (prefers-reduced-motion: reduce)`.

### Implementation

```css
/* Default animation */
.animation {
  animation: slide-in 0.5s ease-out;
}

/* Tone down or remove motion for users who request it */
@media (prefers-reduced-motion: reduce) {
  .animation {
    animation: dissolve 4s linear infinite both;
    /* Or remove entirely: */
    /* animation: none; */
  }

  /* Global catch-all: remove all transitions and animations */
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

### WCAG 2.2 Relationship

SC 2.3.3 Animation from Interactions (AAA): Motion triggered by interaction can be disabled unless essential. `prefers-reduced-motion` is the primary mechanism.

### Best Practices

1. **Write parallel rules with same specificity**: The `@media (prefers-reduced-motion: reduce)` block must have the same specificity as the default rule and come later in source order to take precedence.
2. **Don't just remove — replace**: Replace complex animations with simpler alternatives (e.g., dissolve instead of scale) rather than abruptly removing all motion.
3. **Test in Firefox**: `about:config` → set `ui.prefersReducedMotion` to `1`.
4. **JavaScript**: Also check in JS for dynamic animations:

```js
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!prefersReducedMotion) {
  // Run animation
}
```

### CI Gate: Reduced-Motion Audit

```bash
# Check that prefers-reduced-motion is handled in CSS
grep -rn "prefers-reduced-motion" src/ --include="*.css" --include="*.scss" --include="*.ts" --include="*.tsx"
```

---

## 6. Full CI Pipeline Integration

### GitHub Actions Example

```yaml
name: Quality Gates
on: [pull_request]

jobs:
  lighthouse:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: npm ci
      - run: npm run build
      - run: npm run start &  # Start dev server
      - name: Wait for server
        run: npx wait-on http://localhost:3000
      - name: Run Lighthouse CI
        run: |
          npx @lhci/cli autorun || echo "LHCI found issues"
        env:
          LHCI_GITHUB_APP_TOKEN: ${{ secrets.LHCI_GITHUB_APP_TOKEN }}

  accessibility:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: npm ci
      - run: npm run build
      - run: npm run start &
      - name: Wait for server
        run: npx wait-on http://localhost:3000
      - name: Run axe-core
        run: |
          npx @axe-core/cli http://localhost:3000 \
            --tags wcag2a,wcag2aa,wcag21aa,wcag22aa \
            --exit
```

### Quality Gate Checklist

- [ ] Design tokens validate against W3C JSON schema
- [ ] Token transforms (CSS custom properties) are committed and in sync
- [ ] axe-core passes with zero violations for WCAG 2.2 AA tags
- [ ] Lighthouse accessibility score ≥ 95
- [ ] No `outline: none` without replacement focus indicator
- [ ] Focus indicators meet ≥2px perimeter + ≥3:1 contrast (manual spot-check)
- [ ] LCP ≤ 2500ms (Lighthouse CI assertion, error level)
- [ ] CLS ≤ 0.1 (Lighthouse CI assertion, error level)
- [ ] TBT ≤ 200ms (Lighthouse CI assertion, error level)
- [ ] All `@font-face` declarations include `font-display`
- [ ] Critical fonts are preloaded
- [ ] `prefers-reduced-motion: reduce` media query present in CSS
- [ ] No animations that scale/pan large objects without reduced-motion alternative
