# Release Manifest — v0.8.0

## Lineage
- Current release: `v0.8.0`
- Direct parent: `v0.7.0` (commit `2f57948`)

## Scope — token efficiency
1. **Common protocol.** Rules shared by every skill (missing inputs, preconditions, personas, tools, decision and evidence rules, output fields, quality checks, gate protocol, failure/escalation, routing) now live once in `05_RULES/COMMON-PROTOCOL.md`. Skill sections point to it (`Common protocol §N applies`) and keep only skill-specific text. The runtime prelude tells the agent to read the protocol once per session. `validate.mjs` rejects any skill that restates protocol text.
2. **Code discovery (graphify).** Common protocol §12: ask the knowledge graph (`graphify query --budget`, `path`, `explain`) before opening files; targeted search and excerpts when no graph exists; never read whole directories. Wired into `spec-baseline`, `change-proposal`, `implementation-planning`, `coding`, `architecture-design`, `project-bootstrap` (recommends a graph with the owner's agreement) and `release` (incremental refresh after archive). The `context.md` template lists only files the implementer must open.
3. **Token budgets.** Common protocol §13 and `SPEC-CHANGE-CONTRACT.md` §10: `context.md` ≤ 1,500 tokens, `proposal.md` ≤ 1,200, `STATUS.md` log ≤ 12 lines, spec ≤ 25 requirements per capability, handoff entry ≤ 300, clarify round ≤ 5 questions, code-discovery answers ≤ 1,500. `aipdk validate` warns (fails under `--strict`); projects may override in `delivery/aipdk.json`.

## Measured effect (characters ÷ 4)
| | v0.7.0 | v0.8.0 |
|---|---|---|
| All 25 skill bodies | 53,629 | 37,261 (−31%) |
| Skills loaded for one full change cycle | 15,225 | 10,448 + 1,747 protocol once = 12,195 (−20%) |

The largest remaining saving is expected from §12 (reading less code), which depends on the project and is measured in the field test.

## Unchanged
Skill set (25), families, workflows, contracts' structure, RAG stages and gates. Frozen v0.4.2 adapter unchanged.

## Truthfulness boundary
Structural validation and CLI tests (10) pass. Token figures are character-based estimates, not tokenizer counts. No field measurement yet.
