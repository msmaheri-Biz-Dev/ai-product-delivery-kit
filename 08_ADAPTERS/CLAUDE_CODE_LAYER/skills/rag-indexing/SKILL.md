---
name: rag-indexing
description: "AIPDK RAG skill. Build a reproducible, access-controlled index for exactly one corpus/config tuple: choose the embedding approach by measured retrieval quality, design the vector store topology, and build and reconcile the index with rollback. Use when: A corpus release is ready to be made searchable."
---

## Claude Layer Runtime
AIPDK v0.7.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: rag-indexing

**Family:** RAG
**Status:** Agent-Executable v0.7.0 (consolidated from audited skills)
**Source of truth:** `02_SKILLS/RAG/rag-indexing/SKILL.md`

## 1. Purpose
Build a reproducible, access-controlled index for exactly one corpus/config tuple: choose the embedding approach by measured retrieval quality, design the vector store topology, and build and reconcile the index with rollback.

## 2. When to Use
- A corpus release is ready to be made searchable.
- The embedding model, chunking, metadata/ACL semantics or corpus version changed (rebuild triggers in the contract §5).

## 3. When NOT to Use
- Choosing an embedding model by popularity without a corpus/query evaluation set.
- Corpus has open ingestion Fatal Gates.

## 4. Required Inputs
Corpus release from `rag-ingestion`; representative queries with relevance judgments; latency, cost and data-egress constraints; tenancy and encryption requirements.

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
- **Reviewer:** Solution Architect (model governance, topology, cost and lock-in); Security Reviewer (tenancy, isolation, encryption); Software Engineer (release and reproducibility).

## 8. Tools / Capabilities
Use only tools required by the stage. Never claim a model, index, dataset or metric run that did not happen.

## 9. Step-by-Step Execution Protocol
Stages, in contract order:

| # | Stage | Method reference |
|---|---|---|
| 1 | `embedding-selection` | `references/embedding-selection.md` |
| 2 | `vector-store-design` | `references/vector-store-design.md` |
| 3 | `indexing` | `references/indexing.md` |

For each stage that applies:
1. Load its reference; confirm its inputs are valid contract envelopes from the previous stage.
2. Run the stage's execution loop and measure its metrics against the declared thresholds.
3. Emit a contract envelope (`producer.skill: rag-indexing`, `producer.stage: <stage>`), with lineage, version tuple and strictest inherited access.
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
Index `idx_<corpus-id>_<config-version>` with embedding decision record, store design, build log, reconciliation counts and a tested rollback — as contract envelopes.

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
- `embedding-selection`: `F-EMB-01` policy/egress violation; `F-EMB-02` unversioned model/eval; `Q-EMB-01` retrieval target; `Q-EMB-02` cost/latency budget.
- `vector-store-design`: `F-VS-01` dimension/metric mismatch; `F-VS-02` isolation/encryption failure; `Q-VS-01` SLO load test; `Q-VS-02` recovery drill.
- `indexing`: `F-IDX-01` version tuple mixed; `F-IDX-02` incomplete/non-idempotent build; `Q-IDX-01` reconciliation; `Q-IDX-02` rollback tested.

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
Contract: `05_RULES/RAG-CROSS-SKILL-CONTRACT.md`. Architecture: `rag-architecture`. Stage references: `references/embedding-selection.md`, `references/vector-store-design.md`, `references/indexing.md`.

## 17. Next-Skill Routing
`rag-retrieval`. A stage failure routes to the remediation named in its reference.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
For `cor_hr_1.0.0`: two embedding candidates evaluated on 150 labelled Persian/English queries — the multilingual model wins Recall@10 0.86 vs 0.71; the other is rejected for data egress (F-EMB-01). Vector store: one namespace per tenant, cosine metric matching the model. Index build is idempotent; reconciliation 9,812/9,812 chunks; rollback to the previous index rehearsed.

## 19. Deep Audit Addendum — v0.7.0
Consolidates the v0.5.0 deep-audited stage skills `embedding-selection`, `vector-store-design`, `indexing`. Each stage's personas, mandatory schema, execution loop, metrics, failure modes, example, gates and route are preserved verbatim in its reference file; the stage names remain the canonical route of `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` §7.

### Exit Criteria
Every applicable stage emitted a passing (or waived, with owner and expiry) envelope; no FATAL stage gate is failing.

### Anti-patterns
Skipping the baseline; mixing version tuples; losing lineage between stages; broadening access through filters or routing.
