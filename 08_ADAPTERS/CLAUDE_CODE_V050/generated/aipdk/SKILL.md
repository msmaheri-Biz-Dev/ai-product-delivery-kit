---
name: aipdk
description: Run and manage an entire project with AI Product Delivery Kit v0.5.0. Use to start, assess, continue, or advance a project without selecting individual skills.
---

# AIPDK Project Orchestrator

This is the single Claude Code entry point. Read the canonical protocol:

`02_SKILLS/CORE/aipdk/SKILL.md`

Then load `00_CORE/ORCHESTRATOR.md`, project state under `.aipdk/`, and the selected workflow. Choose and execute internal skills automatically, persist artifacts/state, and continue until a human gate, genuine blocker, authorization boundary, validation failure, or completed scope.

Do not ask the user to select `$product-discovery`, `$coding`, `$testing`, or another internal skill unless they explicitly request a focused override.

## Invocation

Invoke `/aipdk` and describe the desired outcome, for example: `/aipdk take this project to the next gate`.
