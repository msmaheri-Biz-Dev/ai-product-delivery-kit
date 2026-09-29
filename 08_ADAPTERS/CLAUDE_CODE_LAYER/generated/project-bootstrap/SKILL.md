---
name: project-bootstrap
description: "AIPDK INITIATE skill. Initialize a project so subsequent skills operate from one explicit context, decision log, ownership model, and workflow. Use when: At the start of a project or when adopting the Kit into an existing project."
---

# project-bootstrap

This is a Claude Code wrapper (kit in the same workspace). The canonical protocol is the source of truth:

`02_SKILLS/INITIATE/project-bootstrap/SKILL.md`

## Adapter protocol
1. Read the canonical `SKILL.md` above before executing this skill.
2. Treat all of its sections, gates and routing as authoritative.
3. Read `05_RULES/COMMON-PROTOCOL.md` once per session. Load `00_CORE/ORCHESTRATOR.md` and the active project's `CONTEXT.md`, `DECISIONS.md` and `HANDOFF.md` when applicable.
4. Preserve all FATAL/QUALITY human-gate behavior. Do not weaken or reclassify gates here.
5. Use only tools/MCP servers actually configured in the current environment.
6. Generated file — edit the canonical skill and run `node 09_TOOLS/build.mjs`.
