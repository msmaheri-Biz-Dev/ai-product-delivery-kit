---
name: rag-ingestion
description: "AIPDK RAG skill. Turn approved sources into governed, traceable, retrievable units: acquire sources with rights and provenance, normalize them without losing structure, chunk them for the retrieval tasks, and attach the metadata that filtering, access control and citation depend on. Use when: A new or updated corpus must enter a RAG system."
---

## Claude Layer Runtime
AIPDK v0.12.12. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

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
Common protocol §1 applies.

## 6. Preconditions
Common protocol §2 applies, plus:

- Read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` and the approved `rag-architecture` output.
- Reject any incoming envelope that fails the contract (schema, lineage, access, gates).

## 7. Roles / Persona
Common protocol §3 applies, plus:

- **Primary:** AI Engineer (specialization per stage, as written in each stage reference)
- **Reviewer:** Data Steward (source rights and licensing); Security Reviewer (privacy, records, access filters); Domain Expert (structure and meaning of sources).

## 8. Tools / Capabilities
Common protocol §4 applies, plus:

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
Common protocol §5 applies, plus:

- Measured improvement over the baseline decides; popularity and novelty do not.
- The strictest access classification and permitted-use intersection always propagate.
- Any change that the contract lists as a rebuild trigger invalidates downstream artifacts.

## 11. Evidence & Assumption Rules
Common protocol §6 applies.

## 12. Output Contract
Common protocol §7 applies, plus:

Versioned corpus release `cor_<slug>_<semver>`: source, document and chunk records with stable IDs, locators, access metadata and a metadata registry — each stage handing off a contract envelope.

## 13. Quality Checklist
Common protocol §8 applies, plus:

- [ ] Every emitted artifact is a valid contract envelope with lineage and version tuple.
- [ ] Every applicable stage gate is evaluated with evidence.
- [ ] Optional stages are justified by a measured baseline failure.

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

Stage gates (F = FATAL, Q = QUALITY), from the stage references:
- `document-ingestion`: `F-ING-01` rights/access unresolved; `F-ING-02` integrity mismatch; `Q-ING-01` locator and owner complete; `Q-ING-02` sampling accepted.
- `document-processing`: `F-PROC-01` access/PII unresolved; `F-PROC-02` corrupt or orphan text; `Q-PROC-01` extraction threshold; `Q-PROC-02` reviewer sample accepted.
- `chunking-strategy`: `F-CHUNK-01` orphan/unlocatable chunk; `F-CHUNK-02` nondeterministic ID; `Q-CHUNK-01` length distribution; `Q-CHUNK-02` boundary sample accepted.
- `metadata-design`: `F-META-01` ACL/license/lineage missing; `F-META-02` filter broadens access; `Q-META-01` registry approval; `Q-META-02` contract tests pass.

## 15. Failure & Escalation Rules
Common protocol §10 applies.

## 16. Dependencies
Common protocol §11 applies, plus:

Contract: `05_RULES/RAG-CROSS-SKILL-CONTRACT.md`. Architecture: `rag-architecture`. Stage references: `references/document-ingestion.md`, `references/document-processing.md`, `references/chunking-strategy.md`, `references/metadata-design.md`.

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

`rag-indexing`. A stage failure routes to the remediation named in its reference.

## 18. Minimal Execution Example
An HR policy corpus of 120 PDFs: ingestion records source IDs, owners and licences (2 files with NOASSERTION licence stop at F-ING-01 until the Data Steward confirms); processing keeps headings and tables and flags 3 scanned pages for OCR review; chunking uses section-aware boundaries with page locators; metadata adds department, effective date and ACL group. Corpus `cor_hr_1.0.0` handed to `rag-indexing`.

## 19. Deep Audit Addendum — v0.7.0
Consolidates the v0.5.0 deep-audited stage skills `document-ingestion`, `document-processing`, `chunking-strategy`, `metadata-design`. Each stage's personas, mandatory schema, execution loop, metrics, failure modes, example, gates and route are preserved verbatim in its reference file; the stage names remain the canonical route of `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` §7.

### Exit Criteria
Every applicable stage emitted a passing (or waived, with owner and expiry) envelope; no FATAL stage gate is failing.

### Anti-patterns
Skipping the baseline; mixing version tuples; losing lineage between stages; broadening access through filters or routing.
