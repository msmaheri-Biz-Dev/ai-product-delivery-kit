---
name: change-proposal
description: "AIPDK SPECIFY skill. Turn a requested change into one on-disk work unit, `delivery/changes/<id>/`, that states why the change exists, exactly which behavior changes (as spec deltas), which risks it touches, and what state it is in — and clarify it with the owner until nothing an implementer would have to guess remains. Use when: Any feature, bug fix, behavior change, or behavior-preserving refactor in a codebase that uses a delivery root."
---

# change-proposal

This is a Claude Code wrapper (kit in the same workspace). The canonical protocol is the source of truth:

`02_SKILLS/SPECIFY/change-proposal/SKILL.md`

## Adapter protocol
1. Read the canonical `SKILL.md` above before executing this skill.
2. Treat all of its sections, gates and routing as authoritative.
3. Read `05_RULES/COMMON-PROTOCOL.md` once per session. Load `00_CORE/ORCHESTRATOR.md` and the active project's `CONTEXT.md`, `DECISIONS.md` and `HANDOFF.md` when applicable.
4. Preserve all FATAL/QUALITY human-gate behavior. Do not weaken or reclassify gates here.
5. Use only tools/MCP servers actually configured in the current environment.
6. Generated file — edit the canonical skill and run `node 09_TOOLS/build.mjs`.
