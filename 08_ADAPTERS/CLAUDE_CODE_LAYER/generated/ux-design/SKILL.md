---
name: ux-design
description: "AIPDK DEFINE skill. Turn approved requirements or stories into user flows, a screen/state inventory, interaction and content rules, and accessibility criteria that are concrete enough to implement and test — before code fixes the experience by accident. Use when: A feature or change adds or alters a user-facing flow, screen, form or message."
---

# ux-design

This is a Claude Code wrapper (kit in the same workspace). The canonical protocol is the source of truth:

`02_SKILLS/DEFINE/ux-design/SKILL.md`

## Adapter protocol
1. Read the canonical `SKILL.md` above before executing this skill.
2. Treat all of its sections, gates and routing as authoritative.
3. Read `05_RULES/COMMON-PROTOCOL.md` once per session. Load `00_CORE/ORCHESTRATOR.md` and the active project's `CONTEXT.md`, `DECISIONS.md` and `HANDOFF.md` when applicable.
4. Preserve all FATAL/QUALITY human-gate behavior. Do not weaken or reclassify gates here.
5. Use only tools/MCP servers actually configured in the current environment.
6. Generated file — edit the canonical skill and run `node 09_TOOLS/build.mjs`.
