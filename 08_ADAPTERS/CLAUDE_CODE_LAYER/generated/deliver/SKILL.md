---
name: deliver
description: "AIPDK INITIATE skill. Be the single entrypoint to the Kit: take a request (or \"continue\"), find or create the change it belongs to, pick the workflow, and advance it stage by stage through the right skills — stopping at every human gate and persisting state in `STATUS.md` so any agent or session can resume. Use when: The owner asks for any delivery work without naming a skill (\"add X\", \"fix Y\", \"continue\", \"what's next?\")."
---

# deliver

This is a Claude Code wrapper (kit in the same workspace). The canonical protocol is the source of truth:

`02_SKILLS/INITIATE/deliver/SKILL.md`

## Adapter protocol
1. Read the canonical `SKILL.md` above before executing this skill.
2. Treat all of its sections, gates and routing as authoritative.
3. Read `05_RULES/COMMON-PROTOCOL.md` once per session. Load `00_CORE/ORCHESTRATOR.md` and the active project's `CONTEXT.md`, `DECISIONS.md` and `HANDOFF.md` when applicable.
4. Preserve all FATAL/QUALITY human-gate behavior. Do not weaken or reclassify gates here.
5. Use only tools/MCP servers actually configured in the current environment.
6. Generated file — edit the canonical skill and run `node 09_TOOLS/build.mjs`.
