---
name: security-review
description: "AIPDK VERIFY skill. Identify and disposition security/privacy threats across data, identity, interfaces, dependencies, deployment, and operations. Use when: **change mode**, required when a change (fixed triggers, not judgment): touches authentication, sessions or permissions; reads, writes or shows personal data; adds a public page or API; adds or upgrades a dependency with network or file access; handles uploads or file paths; calls an external service; runs a migration on production data. Otherwise the security step of `code-review` plus the automated scans is enough."
---

# security-review

This is a Claude Code wrapper (kit in the same workspace). The canonical protocol is the source of truth:

`02_SKILLS/VERIFY/security-review/SKILL.md`

## Adapter protocol
1. Read the canonical `SKILL.md` above before executing this skill.
2. Treat all of its sections, gates and routing as authoritative.
3. Read `05_RULES/COMMON-PROTOCOL.md` once per session. Load `00_CORE/ORCHESTRATOR.md` and the active project's `CONTEXT.md`, `DECISIONS.md` and `HANDOFF.md` when applicable.
4. Preserve all FATAL/QUALITY human-gate behavior. Do not weaken or reclassify gates here.
5. Use only tools/MCP servers actually configured in the current environment.
6. Generated file — edit the canonical skill and run `node 09_TOOLS/build.mjs`.
