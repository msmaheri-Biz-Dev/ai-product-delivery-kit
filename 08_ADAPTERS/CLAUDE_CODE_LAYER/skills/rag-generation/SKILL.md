---
name: rag-generation
description: "AIPDK RAG skill. Produce answers that are supported by the retrieved evidence: construct a bounded, deduplicated, provenance-rich context, generate within an explicit uncertainty and abstention policy, and map every material claim to a real, resolvable citation. Use when: Retrieval results must become user-facing answers."
---

## Claude Layer Runtime
AIPDK v0.12.11. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

# Skill: rag-generation

**Family:** RAG
**Status:** Agent-Executable v0.7.0 (consolidated from audited skills)
**Source of truth:** `02_SKILLS/RAG/rag-generation/SKILL.md`

## 1. Purpose
Produce answers that are supported by the retrieved evidence: construct a bounded, deduplicated, provenance-rich context, generate within an explicit uncertainty and abstention policy, and map every material claim to a real, resolvable citation.

## 2. When to Use
- Retrieval results must become user-facing answers.
- Evaluation shows unsupported claims, wrong citations, hidden conflicts or context overflow.

## 3. When NOT to Use
- Retrieved candidates lack provenance or access metadata — fix upstream.
- Answer contract (tone, abstention, citation format) is not defined in `rag-architecture`.

## 4. Required Inputs
Reranked results from `rag-retrieval`; answer contract; token budget; safety and disclosure policy.

## 5. Missing-Input Protocol
Common protocol §1 applies.

## 6. Preconditions
Common protocol §2 applies, plus:

- Read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` and the approved `rag-architecture` output.
- Reject any incoming envelope that fails the contract (schema, lineage, access, gates).

## 7. Roles / Persona
Common protocol §3 applies, plus:

- **Primary:** AI Engineer (specialization per stage, as written in each stage reference)
- **Reviewer:** Domain Expert (completeness, legal/editorial authority); QA Engineer (domain correctness and safety).

## 8. Tools / Capabilities
Common protocol §4 applies, plus:

Use only tools required by the stage. Never claim a model, index, dataset or metric run that did not happen.

## 9. Step-by-Step Execution Protocol
Stages, in contract order:

| # | Stage | Method reference |
|---|---|---|
| 1 | `context-construction` | `references/context-construction.md` |
| 2 | `grounded-generation` | `references/grounded-generation.md` |
| 3 | `citation-grounding` | `references/citation-grounding.md` |

For each stage that applies:
1. Load its reference; confirm its inputs are valid contract envelopes from the previous stage.
2. Run the stage's execution loop and measure its metrics against the declared thresholds.
3. Emit a contract envelope (`producer.skill: rag-generation`, `producer.stage: <stage>`), with lineage, version tuple and strictest inherited access.
4. Evaluate the stage's gates (below). `fail` routes to the remediation named in the stage reference — never silently advance.

## 10. Decision Rules
Common protocol §5 applies, plus:

- Measured improvement over the baseline decides; popularity and novelty do not.
- The strictest access classification and permitted-use intersection always propagate.
- Any change that the contract lists as a rebuild trigger invalidates downstream artifacts.

## 11. Evidence & Assumption Rules
Common protocol §6 applies.

## 12. Output Contract
Common protocol §7 applies, plus:

Cited answer envelopes: context package (excerpts, conflicts, budget), answer with support status per claim, and citations resolving to chunk → document → source with locators.

## 13. Quality Checklist
Common protocol §8 applies, plus:

- [ ] Every emitted artifact is a valid contract envelope with lineage and version tuple.
- [ ] Every applicable stage gate is evaluated with evidence.
- [ ] Optional stages are justified by a measured baseline failure.

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

Stage gates (F = FATAL, Q = QUALITY), from the stage references:
- `context-construction`: `F-CTX-01` uncitable/unauthorized excerpt; `F-CTX-02` critical conflict hidden; `Q-CTX-01` evidence diversity; `Q-CTX-02` token budget.
- `grounded-generation`: `F-GEN-01` unsupported material claim; `F-GEN-02` safety/policy violation; `Q-GEN-01` support threshold; `Q-GEN-02` domain sample accepted.
- `citation-grounding`: `F-CITE-01` false/unsupported citation; `F-CITE-02` restricted disclosure; `Q-CITE-01` locator resolution; `Q-CITE-02` precision sample.

## 15. Failure & Escalation Rules
Common protocol §10 applies.

## 16. Dependencies
Common protocol §11 applies, plus:

Contract: `05_RULES/RAG-CROSS-SKILL-CONTRACT.md`. Architecture: `rag-architecture`. Stage references: `references/context-construction.md`, `references/grounded-generation.md`, `references/citation-grounding.md`.

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

`rag-evaluation`. A stage failure routes to the remediation named in its reference.

## 18. Minimal Execution Example
Question about parental leave: context keeps 5 excerpts from 2 policy versions and surfaces their conflict instead of dropping one; the answer states the current policy, notes the older one, and abstains on an edge case not covered; each claim cites page-level locators; a claim without support is removed (F-GEN-01), not softened.

## 19. Deep Audit Addendum — v0.7.0
Consolidates the v0.5.0 deep-audited stage skills `context-construction`, `grounded-generation`, `citation-grounding`. Each stage's personas, mandatory schema, execution loop, metrics, failure modes, example, gates and route are preserved verbatim in its reference file; the stage names remain the canonical route of `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` §7.

### Exit Criteria
Every applicable stage emitted a passing (or waived, with owner and expiry) envelope; no FATAL stage gate is failing.

### Anti-patterns
Skipping the baseline; mixing version tuples; losing lineage between stages; broadening access through filters or routing.
