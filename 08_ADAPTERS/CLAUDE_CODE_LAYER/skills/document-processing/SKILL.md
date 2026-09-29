---
name: document-processing
description: "AIPDK RAG skill. Normalize ingested content into structurally faithful, clean, traceable documents ready for chunking. Use when: After ingestion and before chunking."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: document-processing

**Family:** RAG  
**Status:** Agent-Executable v0.5.0 (deep audit: RAG family)  
**Source of truth:** `02_SKILLS/RAG/document-processing/SKILL.md`

## 1. Purpose
Normalize ingested content into structurally faithful, clean, traceable documents ready for chunking.

## 2. When to Use
After ingestion and before chunking.

## 3. When NOT to Use
Do not destroy headings, tables, lists, page/section locators, or semantic boundaries for convenience.

## 4. Required Inputs
Accepted source records and extracted content.

## 5. Missing-Input Protocol
Before execution, classify missing information as:
- **BLOCKING:** execution would be unsafe, invalid, or would cross a Fatal Gate. Stop and ask the human owner.
- **MATERIAL:** it can change scope, architecture, evaluation, or output quality. Ask if it cannot be resolved from authoritative project evidence.
- **NON-BLOCKING:** proceed with an explicitly labeled assumption and record it in the output.

Never silently convert missing information into fact.

## 6. Preconditions
- Load the active project `CONTEXT.md`, applicable `DECISIONS.md`, and current `HANDOFF.md`.
- Create/update task tracking before executing the skill.
- Read upstream artifacts referenced by this skill.
- Check for unresolved Fatal Gates relevant to the work.
- Preserve existing approved decisions unless new evidence requires an explicit decision change.

## 7. Roles / Persona
Primary persona is selected from `01_PERSONAS` according to the family and task. Add specialist personas only when they materially change the analysis. Persona controls perspective; this Skill controls method.

## 8. Tools / Capabilities
Use only tools required to obtain authoritative evidence or perform the declared work. Tool availability is environment-specific. Never claim a connector, repository, source, test, or deployment was accessed unless it actually was.

## 9. Step-by-Step Execution Protocol
1. Normalize encoding, whitespace, headers/footers, hyphenation, repeated boilerplate while preserving meaningful formatting.
2. Identify document hierarchy: title, chapters, sections, headings, paragraphs, tables, captions, footnotes, appendices.
3. Preserve source locator mapping from normalized spans back to page/section/source.
4. Handle tables/code/figures with explicit representation strategy; flag content that cannot be faithfully represented.
5. Detect extraction anomalies, OCR noise, missing pages, duplicate blocks, language/script issues.
6. Attach document-level metadata and processing version.
7. Run sampled fidelity comparison against source and quarantine low-confidence sections.

## 10. Decision Rules
Structural fidelity and traceability take priority over aggressive cleanup.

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
Normalized structured documents + locator map + processing QA report.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Hierarchy retained; locators reversible; anomalies flagged; no silent content loss.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
FATAL if processing would expose prohibited data; QUALITY for reversible normalization choices.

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
Dependencies are defined by the owning workflow and `SKILL-MAP.md`. Upstream approved artifacts remain authoritative unless explicitly superseded.

## 17. Next-Skill Routing
chunking-strategy; metadata-design.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary `document processing engineer`; reviewer `privacy/records specialist`.
- **Mandatory schema:** input `SOURCE-MANIFEST + raw source`; output `NORMALIZED-DOCUMENT-SET` envelope with `document_id`, canonical text, extraction/OCR method+version, language, source-to-text locator map, PII result, and inherited access/license.
- **Execution loop:** validate → scan → extract/OCR → normalize without semantic rewrite → preserve locator map → detect PII → assign immutable revision → sample source fidelity. Stop for corruption, unresolved PII, or missing locators; pass with complete lineage and approved handling.
- **Metrics:** extraction coverage; locator coverage **100% for admitted text**; OCR confidence; PII-review completion; sampled fidelity.
- **Failure modes:** lost table/reading order → structure-aware retry; OCR uncertainty → quarantine/page review; dropped pages → reject revision; PII leak → redact/restrict and re-review.
- **Example:** normalize a 12-page PDF, retain page/section anchors, flag a phone number, and issue `doc_<source>_r1`.
- **Gates:** `F-PROC-01` access/PII unresolved; `F-PROC-02` corrupt or orphan text; `Q-PROC-01` extraction threshold; `Q-PROC-02` reviewer sample accepted.
- **Route:** pass → `chunking-strategy`; source defect → `document-ingestion`; policy ambiguity → `human-review`.
