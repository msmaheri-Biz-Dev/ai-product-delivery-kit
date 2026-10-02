---
name: coordinate
description: "AIPDK INITIATE skill. Be the one agent the owner talks to when a product is several apps or modules, each developed in its own worktree: split each request into work per member, order it by dependency, run one worker agent per change in parallel, bring every question and gate back to the owner in one queue, and keep the shared state visible with `aipdk board`. Use when: The project has an `aipdk-workspace.json` (several members, each with its own worktree and delivery root) and the owner wants to give requests in one place."
---

# coordinate

This is a Claude Code wrapper (kit in the same workspace). The canonical protocol is the source of truth:

`02_SKILLS/INITIATE/coordinate/SKILL.md`

## Adapter protocol
1. Read the canonical `SKILL.md` above before executing this skill.
2. Treat all of its sections, gates and routing as authoritative.
3. Read `05_RULES/COMMON-PROTOCOL.md` once per session. Load `00_CORE/ORCHESTRATOR.md` and the active project's `CONTEXT.md`, `DECISIONS.md` and `HANDOFF.md` when applicable.
4. Preserve all FATAL/QUALITY human-gate behavior. Do not weaken or reclassify gates here.
5. Use only tools/MCP servers actually configured in the current environment.
6. Generated file — edit the canonical skill and run `node 09_TOOLS/build.mjs`.
