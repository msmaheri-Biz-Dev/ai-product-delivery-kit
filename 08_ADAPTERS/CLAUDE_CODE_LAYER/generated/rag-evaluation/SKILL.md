---
name: rag-evaluation
description: "AIPDK RAG skill. Prove, with versioned datasets and per-slice thresholds, whether the RAG system is good enough to release — evaluating retrieval, context and generation separately — and keep it observable in production so regressions are detected and traced to their stage. Use when: Before any RAG release, and after any change to corpus, index, config, model or prompt."
---

# rag-evaluation

This is a Claude Code wrapper (kit in the same workspace). The canonical protocol is the source of truth:

`02_SKILLS/RAG/rag-evaluation/SKILL.md`

## Adapter protocol
1. Read the canonical `SKILL.md` above before executing this skill.
2. Treat all of its sections, gates and routing as authoritative.
3. Read `05_RULES/COMMON-PROTOCOL.md` once per session. Load `00_CORE/ORCHESTRATOR.md` and the active project's `CONTEXT.md`, `DECISIONS.md` and `HANDOFF.md` when applicable.
4. Preserve all FATAL/QUALITY human-gate behavior. Do not weaken or reclassify gates here.
5. Use only tools/MCP servers actually configured in the current environment.
6. Generated file — edit the canonical skill and run `node 09_TOOLS/build.mjs`.
