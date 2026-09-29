---
name: rag-generation
description: "AIPDK RAG skill. Produce answers that are supported by the retrieved evidence: construct a bounded, deduplicated, provenance-rich context, generate within an explicit uncertainty and abstention policy, and map every material claim to a real, resolvable citation. Use when: Retrieval results must become user-facing answers."
---

## Claude Layer Runtime
AIPDK v0.7.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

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
Before execution, classify missing information as:
- **BLOCKING:** execution would be unsafe, invalid, or would cross a Fatal Gate. Stop and ask the human owner.
- **MATERIAL:** it can change scope, architecture, evaluation, or output quality. Ask if it cannot be resolved from authoritative project evidence.
- **NON-BLOCKING:** proceed with an explicitly labeled assumption and record it in the output.

Never silently convert missing information into fact.

## 6. Preconditions
- Load the active project `CONTEXT.md`, applicable `DECISIONS.md`, and current `HANDOFF.md`.
- Create/update task tracking before executing the skill.
- Read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` and the approved `rag-architecture` output.
- Reject any incoming envelope that fails the contract (schema, lineage, access, gates).

## 7. Roles / Persona
- **Primary:** AI Engineer (specialization per stage, as written in each stage reference)
- **Reviewer:** Domain Expert (completeness, legal/editorial authority); QA Engineer (domain correctness and safety).

## 8. Tools / Capabilities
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
- Measured improvement over the baseline decides; popularity and novelty do not.
- The strictest access classification and permitted-use intersection always propagate.
- Any change that the contract lists as a rebuild trigger invalidates downstream artifacts.

Cross-cutting rules:
- Separate **FACT / EVIDENCE / ASSUMPTION / DECISION / UNKNOWN**.
- Prefer authoritative, current evidence over recollection or convention.
- Do not optimize a local metric by violating an approved constraint or Fatal Gate.
- When alternatives are materially different, make the trade-off explicit rather than hiding it in implementation.

## 11. Evidence & Assumption Rules
- Every consequential claim must be traceable to project evidence, source material, measurement, or an explicit assumption.
- Conflicting evidence remains visible until resolved.
- Inferred/generated metadata or conclusions must be labeled as inferred.
- If freshness matters, record source/version/date.
- Never fabricate test results, user research, metrics, approvals, citations, or tool execution.

## 12. Output Contract
Cited answer envelopes: context package (excerpts, conflicts, budget), answer with support status per claim, and citations resolving to chunk → document → source with locators.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Before completion, verify:
- [ ] Every emitted artifact is a valid contract envelope with lineage and version tuple.
- [ ] Every applicable stage gate is evaluated with evidence.
- [ ] Optional stages are justified by a measured baseline failure.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
Stage gates (F = FATAL, Q = QUALITY), from the stage references:
- `context-construction`: `F-CTX-01` uncitable/unauthorized excerpt; `F-CTX-02` critical conflict hidden; `Q-CTX-01` evidence diversity; `Q-CTX-02` token budget.
- `grounded-generation`: `F-GEN-01` unsupported material claim; `F-GEN-02` safety/policy violation; `Q-GEN-01` support threshold; `Q-GEN-02` domain sample accepted.
- `citation-grounding`: `F-CITE-01` false/unsupported citation; `F-CITE-02` restricted disclosure; `Q-CITE-01` locator resolution; `Q-CITE-02` precision sample.

**FATAL protocol:** stop; state the specific risk; require explicit second confirmation naming the accepted risk; record reason and decision-maker in `DECISIONS.md` before proceeding.
**QUALITY protocol:** state the trade-off; accept simple approval/revision/rejection; record one decision line.

A gate's severity cannot be downgraded without updating the owning ADR first.

## 15. Failure & Escalation Rules
Stop or escalate when:
- a required authoritative source is unavailable and guessing would materially affect the result;
- evidence contradicts an approved decision;
- the requested action would bypass a Fatal Gate;
- tool output is incomplete/unverifiable for a consequential claim;
- the skill discovers that an upstream artifact is invalid.

When failing, return: **what failed → evidence → impact → safest next action**.

## 16. Dependencies
Contract: `05_RULES/RAG-CROSS-SKILL-CONTRACT.md`. Architecture: `rag-architecture`. Stage references: `references/context-construction.md`, `references/grounded-generation.md`, `references/citation-grounding.md`.

## 17. Next-Skill Routing
`rag-evaluation`. A stage failure routes to the remediation named in its reference.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
Question about parental leave: context keeps 5 excerpts from 2 policy versions and surfaces their conflict instead of dropping one; the answer states the current policy, notes the older one, and abstains on an edge case not covered; each claim cites page-level locators; a claim without support is removed (F-GEN-01), not softened.

## 19. Deep Audit Addendum — v0.7.0
Consolidates the v0.5.0 deep-audited stage skills `context-construction`, `grounded-generation`, `citation-grounding`. Each stage's personas, mandatory schema, execution loop, metrics, failure modes, example, gates and route are preserved verbatim in its reference file; the stage names remain the canonical route of `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` §7.

### Exit Criteria
Every applicable stage emitted a passing (or waived, with owner and expiry) envelope; no FATAL stage gate is failing.

### Anti-patterns
Skipping the baseline; mixing version tuples; losing lineage between stages; broadening access through filters or routing.
