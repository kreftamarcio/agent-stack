---
name: agent-skills-authoring-rules
title: "Agent Skills SKILL.md Specification and Authoring Rules"
description: "Author and validate Agent Skills SKILL.md files. Use when creating, editing, or reviewing SKILL.md files, designing skill packages, or checking skill frontmatter against the specification. Covers YAML frontmatter fields, description-driven semantic routing, progressive disclosure, and validation criteria."
authType: none
tags: "[\"skills\",\"skill-md\",\"agent-skills\",\"frontmatter\",\"progressive-disclosure\"]"
whenToUse: "When authoring, auditing or refactoring SKILL.md files and skill registries for agent skill catalogs"
isPinned: false
category: "AI Agents & LLM Engineering"
---

# Agent Skills SKILL.md Specification and Authoring Rules

## Overview

A Skill is a directory containing a `SKILL.md` file with YAML frontmatter (metadata) and a Markdown body (instructions). Skills extend agent capabilities by packaging procedural knowledge, context, and optional resources (scripts, templates, reference files) that load on demand via progressive disclosure.

## Skill Directory Structure

```
skill-name/
├── SKILL.md          # Required: metadata + instructions
├── scripts/          # Optional: executable code
├── references/       # Optional: documentation
├── assets/           # Optional: templates, resources
└── ...               # Any additional files or directories
```

## YAML Frontmatter Specification

### Required Fields

#### `name`

| Constraint | Rule |
|---|---|
| Length | 1–64 characters |
| Allowed characters | Lowercase letters (`a-z`), digits (`0-9`), hyphens (`-`) only |
| No leading/trailing hyphen | Must not start or end with `-` |
| No consecutive hyphens | Must not contain `--` |
| Must match parent directory | The `name` value must equal the directory name containing SKILL.md |
| No XML tags | Must not contain XML/HTML tags |
| No reserved words | Must not contain "anthropic" or "claude" |

**Naming conventions:**
- Preferred: gerund form (`processing-pdfs`, `analyzing-spreadsheets`)
- Acceptable: noun phrases (`pdf-processing`) or action verbs (`process-pdfs`)
- Avoid: vague names (`helper`, `utils`, `tools`)

#### `description`

| Constraint | Rule |
|---|---|
| Length | 1–1024 characters |
| Non-empty | Must contain actual content |
| No XML tags | Must not contain XML/HTML tags |
| Point of view | Always third person (injected into system prompt) |
| Content | Must describe both **what** the Skill does and **when** to use it |

**Third person requirement:** The description is injected into the system prompt for semantic routing. Inconsistent point-of-view causes discovery problems.
- ✓ "Processes Excel files and generates reports"
- ✗ "I can help you process Excel files"
- ✗ "You can use this to process Excel files"

**Include key terms** that match user requests. Claude selects from potentially 100+ skills using this field alone.

**Effective examples:**
```yaml
description: Extract text and tables from PDF files, fill forms, merge documents. Use when working with PDF files or when the user mentions PDFs, forms, or document extraction.
```
```yaml
description: Analyze Excel spreadsheets, create pivot tables, generate charts. Use when analyzing Excel files, spreadsheets, tabular data, or .xlsx files.
```

### Optional Fields

| Field | Required | Constraints |
|---|---|---|
| `license` | No | License name or reference to a bundled license file. Keep short. |
| `compatibility` | No | 1–500 characters. Indicates environment requirements (product, system packages, network access). |
| `metadata` | No | Map of string keys to string values. Use unique key names to avoid conflicts. |
| `allowed-tools` | No | Space-separated string of pre-approved tools. Experimental — support varies by implementation. |

## Progressive Disclosure

Skills load in three stages, minimizing context cost:

| Stage | When loaded | Token cost | Content |
|---|---|---|---|
| **1. Metadata** | Always (startup) | ~100 tokens per skill | `name` and `description` from frontmatter |
| **2. Instructions** | When skill is triggered | < 5000 tokens recommended | SKILL.md body |
| **3. Resources** | As needed | None until accessed | Reference files, scripts, assets |

**How it works:** At startup, only frontmatter is loaded. When a user request matches a skill's `description`, the agent reads SKILL.md via bash. Referenced files (FORMS.md, reference/guide.md) are read only when the task needs them. Scripts are executed through bash — only their output enters context, never their source code.

## Body Content Guidelines

### Conciseness

The context window is a shared resource. Assume Claude is already capable — only add context it doesn't already have.

Challenge each section: "Does Claude really need this explanation? Does this paragraph justify its token cost?"

### Length

Keep SKILL.md body under 500 lines. Split into separate reference files when approaching this limit.

### Degrees of Freedom

Match specificity to task fragility:

- **High freedom** (text instructions): Multiple valid approaches, context-dependent decisions. Example: code review guidance.
- **Medium freedom** (pseudocode/parameterized scripts): Preferred pattern exists, some variation acceptable. Example: report generation templates.
- **Low freedom** (exact scripts, no parameters): Fragile operations, consistency critical, exact sequence required. Example: database migrations.

### File References

- Use forward slashes (`reference/guide.md`), never backslashes
- Keep references **one level deep** from SKILL.md — all reference files should link directly from SKILL.md
- Avoid nested reference chains (SKILL.md → advanced.md → details.md) — Claude may partially read deeply nested files
- Name files descriptively: `form_validation_rules.md`, not `doc2.md`
- For reference files longer than 100 lines, include a table of contents at the top

### Progressive Disclosure Patterns

**Pattern 1: High-level guide with references**
```markdown
## Advanced features
**Form filling**: See [FORMS.md](FORMS.md) for complete guide
**API reference**: See [REFERENCE.md](REFERENCE.md) for all methods
```

**Pattern 2: Domain-specific organization**
```
skill/
├── SKILL.md          (overview + navigation)
├── reference/
│   ├── finance.md
│   ├── sales.md
│   └── product.md
```

**Pattern 3: Conditional details**
```markdown
## Editing documents
For simple edits, modify the XML directly.
**For tracked changes**: See [REDLINING.md](REDLINING.md)
```

## Script Authoring Rules (When Scripts Are Included)

### Solve, Don't Defer

Handle error conditions in scripts rather than failing and deferring to Claude:

```python
# Good: handle errors explicitly
try:
    with open(path) as f:
        return f.read()
except FileNotFoundError:
    print(f"File {path} not found, creating default")
    with open(path, "w") as f:
        f.write("")
    return ""
```

### No Voodoo Constants

Document and justify all configuration values:

```python
# Good: self-documenting
# HTTP requests typically complete within 30 seconds
REQUEST_TIMEOUT = 30
# Three retries balances reliability vs speed
MAX_RETRIES = 3
```

### Make Execution Intent Clear

In SKILL.md instructions, distinguish between:
- **Execute:** "Run `analyze_form.py` to extract fields"
- **Read as reference:** "See `analyze_form.py` for the extraction algorithm"

### Verifiable Intermediate Outputs

For complex operations, use the plan-validate-execute pattern: analyze → create plan file → validate plan → execute → verify. Make validation scripts verbose with specific error messages.

### Dependencies

List required packages in SKILL.md. Note platform constraints:
- **claude.ai:** Can install from npm/PyPI/GitHub
- **Claude API:** No network access, no runtime package installation
- **Claude Code:** Full network access, install packages locally only

## Content Quality Rules

### Avoid Time-Sensitive Information

Don't include information that becomes outdated. Use an "old patterns" section for deprecated approaches.

### Consistent Terminology

Pick one term and use it throughout. Don't mix "API endpoint" / "URL" / "path" or "extract" / "pull" / "get" / "retrieve".

### Concrete Examples

Provide input/output pairs for skills where output quality depends on seeing examples.

### MCP Tool References

Use fully qualified tool names: `ServerName:tool_name` (e.g., `BigQuery:bigquery_schema`).

### Don't Assume Tools Are Installed

Explicitly list install commands: `pip install pypdf`

## Validation Checklist

### Core Quality
- [ ] `name`: 1–64 chars, lowercase/numbers/hyphens only, no leading/trailing/consecutive hyphens
- [ ] `name`: matches parent directory name
- [ ] `name`: no reserved words ("anthropic", "claude")
- [ ] `name`: no XML tags
- [ ] `description`: 1–1024 chars, non-empty, no XML tags
- [ ] `description`: written in third person
- [ ] `description`: includes both what the skill does and when to use it
- [ ] `description`: includes specific keywords for semantic routing
- [ ] SKILL.md body under 500 lines
- [ ] Additional details in separate files (if needed)
- [ ] No time-sensitive information (or in "old patterns" section)
- [ ] Consistent terminology throughout
- [ ] File references one level deep
- [ ] Forward slashes in all paths (no backslashes)

### Code and Scripts
- [ ] Scripts handle errors explicitly (not deferred to Claude)
- [ ] No voodoo constants (all values justified/documented)
- [ ] Required packages listed in instructions
- [ ] Execution intent clear (run vs. read as reference)
- [ ] Validation/verification steps for critical operations

## Validation Script

Run the bundled validation script to check a SKILL.md file against the specification:

```bash
python scripts/validate_skill.py path/to/SKILL.md
```

The script checks frontmatter field constraints, naming rules, description length and content, and body length. Output is JSON to stdout.
