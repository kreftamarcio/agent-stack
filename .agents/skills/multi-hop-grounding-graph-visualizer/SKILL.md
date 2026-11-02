---
name: multi-hop-grounding-graph-visualizer
description: Automated synthesis of Mermaid DAG diagrams visualizing multi-hop evidence deduction paths.
---

# Multi-Hop Grounding Graph Visualizer

## Objective
Render complex chain-of-thought grounding paths into clear, auditable Mermaid diagrams for executive reports and automated telemetry dashboards.

## Mermaid Topology
```mermaid
graph LR
    Doc1["Retrieved Passage 1"] --> DeduceA["Intermediate Finding A"]
    Doc2["Retrieved Passage 2"] --> DeduceA
    DeduceA --> Terminal["Grounded Final Answer"]
```
