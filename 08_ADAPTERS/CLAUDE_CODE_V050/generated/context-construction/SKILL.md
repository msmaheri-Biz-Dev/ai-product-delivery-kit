---
name: context-construction
description: Claude Code adapter for the canonical AI Product Delivery Kit skill `context-construction`. Use when the task requires the context construction capability or a selected Kit workflow depends on it.
---

# context-construction

This is a Claude Code adapter. The canonical protocol is the source of truth:

`02_SKILLS/RAG/context-construction/SKILL.md`

## Adapter protocol
1. Read the canonical `SKILL.md` above before executing this skill.
2. Treat its Purpose, Trigger, Inputs, Preconditions, Process, Outputs, Quality Gate, and Dependencies as authoritative.
3. Load `00_CORE/ORCHESTRATOR.md` and the active project's `CONTEXT.md`, `DECISIONS.md`, and `HANDOFF.md` when applicable.
4. Preserve all FATAL/QUALITY human-gate behavior defined by the Kit. Do not weaken or reclassify gates in this adapter.
5. Use Claude Code tools/MCP servers that are actually configured in the current environment; tool names in canonical files describe capabilities, not guaranteed connector names.
6. Do not duplicate or rewrite the canonical skill here. If behavior changes, update the canonical skill first, then regenerate adapters.

## Invocation
In Claude Code, invoke this project skill as `/context-construction` when it is installed under `.claude/skills/context-construction/SKILL.md`, or ask Claude explicitly to use the `context-construction` skill.

## AIPDK v0.5.0 RAG layer protocol
Before execution, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md`. Validate the incoming artifact envelope, stable IDs, provenance/locators, access/license metadata, exact version tuple, gate evidence, and declared route. Reject or remediate an invalid handoff; never silently advance it.
