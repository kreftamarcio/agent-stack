## What

- `npm audit --omit=dev --audit-level=high` (or `pnpm audit --audit-level=high --prod` for pnpm repos) added as a required CI step with no masking — no `|| echo`, no `continue-on-error`. The step fails the build when high-severity production vulnerabilities are present.
- All GitHub Actions pinned to immutable full-length commit SHAs (`actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683`, `actions/setup-node@39370e3970a6d050c480ffad4ff0ed4d3fdee5af`).
- `permissions: contents: read` added at job level — least-privilege; no write access granted to the workflow.
- Gitleaks CLI v8.24.3 pinned and downloaded directly rather than via a third-party GitHub Action — avoids mutable action tags and GITHUB_TOKEN exposure from third-party actions.

## Why

Supply-chain hygiene best practices: mutable action tags can be redirected after pinning; missing `permissions` defaults to broad write access; an unmasked dependency audit step is the only reliable way to detect and block high-severity production vulnerabilities in CI.

## Verification

- `npm audit --omit=dev --audit-level=high` exits non-zero when a high-severity production advisory is present, causing the CI job to fail. When no high-severity production advisories exist, it exits 0.
- SHA pins verified against published release tags for each action.
- Gitleaks version output confirms the pinned version is installed.
