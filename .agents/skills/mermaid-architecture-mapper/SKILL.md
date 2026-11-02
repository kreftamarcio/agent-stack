---
name: mermaid-architecture-mapper
description: Automated generation of verified, syntactically flawless Mermaid diagrams for GitHub repository documentation.
---

# Mermaid Architecture Mapper

## Objective
Produce crystal-clear, standard-compliant Mermaid sequence diagrams, state machines, and flowcharts directly inside markdown artifacts.

## Syntax Guidelines
1. Quote labels containing parentheses or special characters: `node["Label (Extra)"]`.
2. Avoid raw HTML tags inside node declarations.
3. Restrict diagrams to supported GitHub types: `flowchart TD`, `sequenceDiagram`, `stateDiagram-v2`.
