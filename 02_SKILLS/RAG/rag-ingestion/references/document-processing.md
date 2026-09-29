# document-processing — method reference for `rag-ingestion`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.5.0 (deep audit: RAG family)). Kept verbatim except for boilerplate now stated once in `rag-ingestion/SKILL.md`. Load this file only when `rag-ingestion` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Normalize ingested content into structurally faithful, clean, traceable documents ready for chunking.

## 2. When to Use
After ingestion and before chunking.

## 3. When NOT to Use
Do not destroy headings, tables, lists, page/section locators, or semantic boundaries for convenience.

## 4. Required Inputs
Accepted source records and extracted content.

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

## 12. Output Contract
Normalized structured documents + locator map + processing QA report.

## 13. Quality Checklist
Hierarchy retained; locators reversible; anomalies flagged; no silent content loss.

## 14. Quality / Fatal Gates
FATAL if processing would expose prohibited data; QUALITY for reversible normalization choices.

## 17. Next-Skill Routing
chunking-strategy; metadata-design.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary AI Engineer (specialization: document processing); reviewer Security Reviewer (specialization: privacy and records).
- **Mandatory schema:** input `SOURCE-MANIFEST + raw source`; output `NORMALIZED-DOCUMENT-SET` envelope with `document_id`, canonical text, extraction/OCR method+version, language, source-to-text locator map, PII result, and inherited access/license.
- **Execution loop:** validate → scan → extract/OCR → normalize without semantic rewrite → preserve locator map → detect PII → assign immutable revision → sample source fidelity. Stop for corruption, unresolved PII, or missing locators; pass with complete lineage and approved handling.
- **Metrics:** extraction coverage; locator coverage **100% for admitted text**; OCR confidence; PII-review completion; sampled fidelity.
- **Failure modes:** lost table/reading order → structure-aware retry; OCR uncertainty → quarantine/page review; dropped pages → reject revision; PII leak → redact/restrict and re-review.
- **Example:** normalize a 12-page PDF, retain page/section anchors, flag a phone number, and issue `doc_<source>_r1`.
- **Gates:** `F-PROC-01` access/PII unresolved; `F-PROC-02` corrupt or orphan text; `Q-PROC-01` extraction threshold; `Q-PROC-02` reviewer sample accepted.
- **Route:** pass → `chunking-strategy`; source defect → `document-ingestion`; policy ambiguity → `human-review`.
