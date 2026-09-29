---
name: rag-ingestion
description: "AIPDK RAG skill. Turn approved sources into governed, traceable, retrievable units: acquire sources with rights and provenance, normalize them without losing structure, chunk them for the retrieval tasks, and attach the metadata that filtering, access control and citation depend on. Use when: A new or updated corpus must enter a RAG system."
---

# rag-ingestion

This is a Claude Code wrapper (kit in the same workspace). The canonical protocol is the source of truth:

`02_SKILLS/RAG/rag-ingestion/SKILL.md`

## Adapter protocol
1. Read the canonical `SKILL.md` above before executing this skill.
2. Treat all of its sections, gates and routing as authoritative.
3. Read `05_RULES/COMMON-PROTOCOL.md` once per session. Load `00_CORE/ORCHESTRATOR.md` and the active project's `CONTEXT.md`, `DECISIONS.md` and `HANDOFF.md` when applicable.
4. Preserve all FATAL/QUALITY human-gate behavior. Do not weaken or reclassify gates here.
5. Use only tools/MCP servers actually configured in the current environment.
6. Generated file — edit the canonical skill and run `node 09_TOOLS/build.mjs`.
