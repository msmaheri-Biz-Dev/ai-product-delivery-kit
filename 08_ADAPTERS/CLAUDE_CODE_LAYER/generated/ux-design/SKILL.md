---
name: ux-design
description: "AIPDK DEFINE skill. Design how a product works **and how it looks**: user flows, screen states, interaction, content and accessibility, plus a modern, restrained visual design that follows the product's agreed design direction and design system, proven by an approved prototype before code and by screenshots after code. Use when: **direction mode:** a product with a user interface has no agreed visual direction (`DESIGN-DIRECTION.md`), or the owner dislikes how the product looks."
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
