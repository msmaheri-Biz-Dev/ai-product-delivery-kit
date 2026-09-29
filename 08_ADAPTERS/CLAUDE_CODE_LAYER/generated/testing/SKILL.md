---
name: testing
description: "AIPDK VERIFY skill. Design and execute risk-based verification that product behavior, integrations, NFRs, and regressions meet acceptance criteria. Use when: Before release and throughout implementation."
---

# testing

This is a Claude Code wrapper (kit in the same workspace). The canonical protocol is the source of truth:

`02_SKILLS/VERIFY/testing/SKILL.md`

## Adapter protocol
1. Read the canonical `SKILL.md` above before executing this skill.
2. Treat all of its sections, gates and routing as authoritative.
3. Read `05_RULES/COMMON-PROTOCOL.md` once per session. Load `00_CORE/ORCHESTRATOR.md` and the active project's `CONTEXT.md`, `DECISIONS.md` and `HANDOFF.md` when applicable.
4. Preserve all FATAL/QUALITY human-gate behavior. Do not weaken or reclassify gates here.
5. Use only tools/MCP servers actually configured in the current environment.
6. Generated file — edit the canonical skill and run `node 09_TOOLS/build.mjs`.
