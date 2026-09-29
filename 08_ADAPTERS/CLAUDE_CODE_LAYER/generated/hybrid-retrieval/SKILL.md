---
name: hybrid-retrieval
description: "AIPDK RAG skill. Combine lexical and semantic retrieval when exact terms and semantic similarity provide complementary recall. Use when: When baseline evaluation shows semantic-only or lexical-only misses."
---

# hybrid-retrieval

This is a Claude Code wrapper (kit in the same workspace). The canonical protocol is the source of truth:

`02_SKILLS/RAG/hybrid-retrieval/SKILL.md`

## Adapter protocol
1. Read the canonical `SKILL.md` above before executing this skill.
2. Treat all of its sections, gates and routing as authoritative.
3. Load `00_CORE/ORCHESTRATOR.md` and the active project's `CONTEXT.md`, `DECISIONS.md` and `HANDOFF.md` when applicable.
4. Preserve all FATAL/QUALITY human-gate behavior. Do not weaken or reclassify gates here.
5. Use only tools/MCP servers actually configured in the current environment.
6. Generated file — edit the canonical skill and run `node 09_TOOLS/build.mjs`.
