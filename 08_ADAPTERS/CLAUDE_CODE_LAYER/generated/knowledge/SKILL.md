---
name: knowledge
description: "AIPDK GOVERN skill. Keep a project's lasting knowledge correct and findable: write documentation that has one home per fact, and turn delivery experience into evidence-based lessons that change rules, templates or the Kit. Use when: **document mode:** a document is required, or shipped behavior or a decision changed what existing docs say."
---

# knowledge

This is a Claude Code wrapper (kit in the same workspace). The canonical protocol is the source of truth:

`02_SKILLS/GOVERN/knowledge/SKILL.md`

## Adapter protocol
1. Read the canonical `SKILL.md` above before executing this skill.
2. Treat all of its sections, gates and routing as authoritative.
3. Read `05_RULES/COMMON-PROTOCOL.md` once per session. Load `00_CORE/ORCHESTRATOR.md` and the active project's `CONTEXT.md`, `DECISIONS.md` and `HANDOFF.md` when applicable.
4. Preserve all FATAL/QUALITY human-gate behavior. Do not weaken or reclassify gates here.
5. Use only tools/MCP servers actually configured in the current environment.
6. Generated file — edit the canonical skill and run `node 09_TOOLS/build.mjs`.
