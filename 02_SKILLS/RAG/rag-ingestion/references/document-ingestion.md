# document-ingestion — method reference for `rag-ingestion`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.5.0 (deep audit: RAG family)). Kept verbatim except for boilerplate now stated once in `rag-ingestion/SKILL.md`. Load this file only when `rag-ingestion` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Admit source material into the knowledge pipeline with provenance, rights, integrity, version, and access metadata.

## 2. When to Use
Whenever adding/updating knowledge sources.

## 3. When NOT to Use
Do not ingest merely because a file is technically accessible.

## 4. Required Inputs
Source files/URLs/connectors, source owner, license/permission status, access classification, update policy.

## 9. Step-by-Step Execution Protocol
1. Create source manifest with stable source_id, title, creator/publisher, edition/version/date, acquisition path, checksum where possible.
2. Validate licensing/copyright/permission for intended ingestion and downstream use. Mark unresolved status explicitly.
3. Classify sensitivity/access/tenant scope and prohibited downstream uses.
4. Detect duplicates/versions and choose canonical source relationship.
5. Extract content using the least-lossy method; preserve page/section/locator information. Use OCR only when necessary and record OCR uncertainty.
6. Validate extraction completeness on sampled beginning/middle/end and structured elements.
7. Store raw immutable source plus processed derivative linkage where policy permits.
8. Emit ingestion status: accepted/quarantined/rejected with reason.

## 10. Decision Rules
Unresolved licensing is quarantine, not acceptance. Access permissions propagate downstream.

## 12. Output Contract
SOURCE-MANIFEST + raw/derived source records + ingestion report.

## 13. Quality Checklist
Provenance/version/access/license recorded; extraction sampled; duplicates handled; locators preserved.

## 14. Quality / Fatal Gates
FATAL: unresolved licensing/copyright, prohibited sensitive-data use, or unauthorized access.

## 17. Next-Skill Routing
document-processing.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary AI Engineer (specialization: ingestion); reviewer Data Steward (source rights and licensing).
- **Mandatory schema:** input `{source_uri, owner, license, classification, permitted_uses, update_policy}`; output `SOURCE-MANIFEST` in the Cross-Skill envelope with `source_id`, raw checksum, immutable locator, acquisition time, and `accepted|quarantined|rejected`.
- **Execution loop:** discover → authorize → fetch idempotently → hash/deduplicate → preserve raw source → sample integrity → emit manifest. Stop on unsafe payload, checksum drift, denied use, or unknown rights. Pass only when identity, ownership, license, access, and locator are resolved.
- **Metrics:** authorized-source rate; checksum match **100%**; duplicate rate; quarantine rate; sampled extraction coverage.
- **Failure modes:** partial fetch → retry/quarantine; mutable URI → snapshot/version; unknown license → human rights review; duplicate → canonical relationship.
- **Example:** ingest `policy.pdf`, issue `src_policy_<hash>`, preserve URI/license/checksum, and route the accepted manifest.
- **Gates:** `F-ING-01` rights/access unresolved; `F-ING-02` integrity mismatch; `Q-ING-01` locator and owner complete; `Q-ING-02` sampling accepted.
- **Route:** pass → `document-processing`; fail → `human-review` or retry ingestion.
