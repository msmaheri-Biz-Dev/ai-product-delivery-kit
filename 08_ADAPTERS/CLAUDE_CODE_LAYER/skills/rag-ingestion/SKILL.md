---
name: rag-ingestion
description: "AIPDK RAG skill. Turn approved sources into governed, traceable, retrievable units: acquire sources with rights and provenance, normalize them without losing structure, chunk them for the retrieval tasks, and attach the metadata that filtering, access control and citation depend on. Use when: A new or updated corpus must enter a RAG system."
---

## Claude Layer Runtime
AIPDK v0.7.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: rag-ingestion

**Family:** RAG
**Status:** Agent-Executable v0.7.0 (consolidated from audited skills)
**Source of truth:** `02_SKILLS/RAG/rag-ingestion/SKILL.md`

## 1. Purpose
Turn approved sources into governed, traceable, retrievable units: acquire sources with rights and provenance, normalize them without losing structure, chunk them for the retrieval tasks, and attach the metadata that filtering, access control and citation depend on.

## 2. When to Use
- A new or updated corpus must enter a RAG system.
- Retrieval quality problems trace back to extraction, chunk boundaries or missing metadata.

## 3. When NOT to Use
- Sources whose licence, ownership or access rules are unknown — resolve with the Data Steward first.
- Architecture is not approved — run `rag-architecture` first.

## 4. Required Inputs
Approved `rag-architecture`; source list with owners, licences and access rules; retrieval tasks and query examples; parsing constraints (formats, languages, scripts).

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
- **Reviewer:** Data Steward (source rights and licensing); Security Reviewer (privacy, records, access filters); Domain Expert (structure and meaning of sources).

## 8. Tools / Capabilities
Use only tools required by the stage. Never claim a model, index, dataset or metric run that did not happen.

## 9. Step-by-Step Execution Protocol
Stages, in contract order:

| # | Stage | Method reference |
|---|---|---|
| 1 | `document-ingestion` | `references/document-ingestion.md` |
| 2 | `document-processing` | `references/document-processing.md` |
| 3 | `chunking-strategy` | `references/chunking-strategy.md` |
| 4 | `metadata-design` | `references/metadata-design.md` |

For each stage that applies:
1. Load its reference; confirm its inputs are valid contract envelopes from the previous stage.
2. Run the stage's execution loop and measure its metrics against the declared thresholds.
3. Emit a contract envelope (`producer.skill: rag-ingestion`, `producer.stage: <stage>`), with lineage, version tuple and strictest inherited access.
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
Versioned corpus release `cor_<slug>_<semver>`: source, document and chunk records with stable IDs, locators, access metadata and a metadata registry — each stage handing off a contract envelope.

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
- `document-ingestion`: `F-ING-01` rights/access unresolved; `F-ING-02` integrity mismatch; `Q-ING-01` locator and owner complete; `Q-ING-02` sampling accepted.
- `document-processing`: `F-PROC-01` access/PII unresolved; `F-PROC-02` corrupt or orphan text; `Q-PROC-01` extraction threshold; `Q-PROC-02` reviewer sample accepted.
- `chunking-strategy`: `F-CHUNK-01` orphan/unlocatable chunk; `F-CHUNK-02` nondeterministic ID; `Q-CHUNK-01` length distribution; `Q-CHUNK-02` boundary sample accepted.
- `metadata-design`: `F-META-01` ACL/license/lineage missing; `F-META-02` filter broadens access; `Q-META-01` registry approval; `Q-META-02` contract tests pass.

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
Contract: `05_RULES/RAG-CROSS-SKILL-CONTRACT.md`. Architecture: `rag-architecture`. Stage references: `references/document-ingestion.md`, `references/document-processing.md`, `references/chunking-strategy.md`, `references/metadata-design.md`.

## 17. Next-Skill Routing
`rag-indexing`. A stage failure routes to the remediation named in its reference.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
An HR policy corpus of 120 PDFs: ingestion records source IDs, owners and licences (2 files with NOASSERTION licence stop at F-ING-01 until the Data Steward confirms); processing keeps headings and tables and flags 3 scanned pages for OCR review; chunking uses section-aware boundaries with page locators; metadata adds department, effective date and ACL group. Corpus `cor_hr_1.0.0` handed to `rag-indexing`.

## 19. Deep Audit Addendum — v0.7.0
Consolidates the v0.5.0 deep-audited stage skills `document-ingestion`, `document-processing`, `chunking-strategy`, `metadata-design`. Each stage's personas, mandatory schema, execution loop, metrics, failure modes, example, gates and route are preserved verbatim in its reference file; the stage names remain the canonical route of `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` §7.

### Exit Criteria
Every applicable stage emitted a passing (or waived, with owner and expiry) envelope; no FATAL stage gate is failing.

### Anti-patterns
Skipping the baseline; mixing version tuples; losing lineage between stages; broadening access through filters or routing.
