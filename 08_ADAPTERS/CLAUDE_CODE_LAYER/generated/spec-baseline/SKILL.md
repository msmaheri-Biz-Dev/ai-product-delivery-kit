---
name: spec-baseline
description: "AIPDK SPECIFY skill. Capture the *current, observed* behavior of one capability of an existing system as a spec under `delivery/specs/<capability>/spec.md`, so later changes can be expressed as deltas against verified behavior instead of against memory. Use when: A change will touch a capability that has no spec yet (brownfield adoption)."
---

# spec-baseline

This is a Claude Code wrapper (kit in the same workspace). The canonical protocol is the source of truth:

`02_SKILLS/SPECIFY/spec-baseline/SKILL.md`

## Adapter protocol
1. Read the canonical `SKILL.md` above before executing this skill.
2. Treat all of its sections, gates and routing as authoritative.
3. Read `05_RULES/COMMON-PROTOCOL.md` once per session. Load `00_CORE/ORCHESTRATOR.md` and the active project's `CONTEXT.md`, `DECISIONS.md` and `HANDOFF.md` when applicable.
4. Preserve all FATAL/QUALITY human-gate behavior. Do not weaken or reclassify gates here.
5. Use only tools/MCP servers actually configured in the current environment.
6. Generated file — edit the canonical skill and run `node 09_TOOLS/build.mjs`.
